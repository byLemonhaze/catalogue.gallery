// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
vi.mock('../../functions/_lib/renderPublic', () => ({ publicPageData: async () => ({}), renderPublicDocument: async (html: string) => html }));
import { onRequestGet as article } from '../../functions/stories/[slug]';
import { onRequestGet as artist } from '../../functions/artist/[slug]';
import { onRequestGet as artistFeed } from '../../functions/api/artists';
import { onRequestGet as gallery } from '../../functions/gallery/[slug]';
import { onRequestGet as dispatch } from '../../functions/dispatch/[slug]';
import { onRequestGet as sitemap } from '../../functions/sitemap.xml';
const shell = '<html><head><title>Old</title></head><body><div id="root"></div></body></html>';
const assets = vi.fn(async (req: Request) => req.method === 'HEAD' ? new Response(null, { status: 404 }) : new Response(shell));
const env = { SANITY_PROJECT_ID: 'test-project', ASSETS: { fetch: assets } };
const profile = { id: 'new-artist', type: 'artist', name: 'New artist', subtitle: 'Generative art', websiteUrl: 'https://example.com', thumbnailUrl: 'https://images.example.com/art.jpg' };
const retired = { ...profile, id: 'fvckrender', name: 'FVCKRENDER' };
const post = { id: 'new-story', title: 'New story', excerpt: 'A newly published story.', updatedAt: '2026-10-10T12:00:00Z' };
const context = (path: string, slug: string) => ({ request: new Request(`https://catalogue.gallery${path}`), env, params: { slug } });
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
it.each(['/content-lab/', '/content-lab/admin', '/api/content-generate'])('blocks retired %s before assets, CMS or API handling', async path => {
    const { onRequest } = await import('../../functions/_middleware');
    const next = vi.fn(async () => new Response('old application'));
    const upstream = vi.fn(); vi.stubGlobal('fetch', upstream);
    const response = await onRequest({ request: new Request(`https://catalogue.gallery${path}`), env, next });
    expect(response.status).toBe(410);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(next).not.toHaveBeenCalled();
    expect(assets).not.toHaveBeenCalled();
    expect(upstream).not.toHaveBeenCalled();
});
it('serves newly published profiles with correct metadata and bootstrap without a build', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ result: [profile] })); vi.stubGlobal('fetch', fetchMock);
    const response = await artist(context('/artist/new-artist/', 'new-artist'));
    const html = await response.text();
    expect(response.status).toBe(200); expect(html).toContain('New artist | CATALOGUE');
    expect(html).toContain('https://catalogue.gallery/artist/new-artist/'); expect(html).toContain('id="catalogue-profile"');
    expect(html).toContain('https://images.example.com/art.jpg');
    const query = new URL(fetchMock.mock.calls[0][0]);
    expect(query.searchParams.get('$slug')).toBe('"new-artist"');
    expect(query.searchParams.get('perspective')).toBe('published');
    expect(query.searchParams.get('query')).toContain('drafts.**');
});
it('returns an actual noindex 404 when an article has been removed', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ result: null })));
    const response = await article(context('/stories/removed/', 'removed'));
    expect(response.status).toBe(404); expect(response.headers.get('X-Robots-Tag')).toContain('noindex');
    expect(await response.text()).toContain('<h1>Page Not Found');
});
it('returns an actual 404 for unknown artists', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ result: [] })));
    expect((await artist(context('/artist/missing/', 'missing'))).status).toBe(404);
});
it('serves noindex 404s for a retired profile and world even during a CMS outage', async () => {
    const { onRequestGet: world } = await import('../../functions/artist/[slug]/world');
    const fetch = vi.fn().mockRejectedValue(new Error('offline'));
    vi.stubGlobal('fetch', fetch);
    for (const response of [
        await artist(context('/artist/fvckrender/', retired.id)),
        await world(context('/artist/fvckrender/world/', retired.id)),
    ]) {
        expect(response.status).toBe(404);
        expect(response.headers.get('X-Robots-Tag')).toContain('noindex');
        expect(await response.text()).not.toContain('id="catalogue-profile"');
    }
    expect(fetch).not.toHaveBeenCalled();
});
it('filters the public API before its limit and counts only visible rows', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ result: [retired, profile] }));
    vi.stubGlobal('fetch', fetch);
    const response = await artistFeed(context('/api/artists?type=artist&limit=1', ''));
    const query = new URL(fetch.mock.calls[0][0]).searchParams.get('query');
    expect(query).toMatch(/fvckrender.*\[0\.\.\.1\]/);
    expect(await response.json()).toMatchObject({ count: 1, artists: [{ id: profile.id }] });
});
it('redirects wrong-type aliases to the correct profile while preserving tracking parameters', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ result: [profile] })));
    const response = await gallery(context('/gallery/new-artist/?utm_source=x', 'new-artist'));
    expect(response.status).toBe(301); expect(response.headers.get('Location')).toBe('https://catalogue.gallery/artist/new-artist/?utm_source=x');
});
it('distinguishes a CMS failure from a nonexistent article', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const response = await article(context('/stories/new-story/', 'new-story'));
    expect(response.status).toBe(503); expect(response.headers.get('Cache-Control')).toBe('no-store'); expect(response.headers.get('Retry-After')).toBe('60');
});
it('uses a published article and normalizes its slash URL', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ result: post })));
    const redirect = await article(context('/stories/new-story', 'new-story')); expect(redirect.status).toBe(301);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ result: post })));
    const response = await article(context('/stories/new-story/', 'new-story')); const html = await response.text();
    expect(response.status).toBe(200); expect(html).toContain('content="article"'); expect(html).toContain('New story | CATALOGUE');
});
it('does not canonicalize preview pages to the preview host', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ result: post })));
    const response = await article({ ...context('/stories/new-story/', 'new-story'), request: new Request('https://preview.pages.dev/stories/new-story/') });
    expect(response.headers.get('X-Robots-Tag')).toContain('noindex');
    expect(await response.text()).toContain('href="https://catalogue.gallery/stories/new-story/"');
});
it('refreshes sitemap inventory and excludes the editorial workspace', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json({ result: [retired, profile] })).mockResolvedValueOnce(Response.json({ result: [post] })).mockResolvedValueOnce(Response.json({ result: [] })));
    const response = await sitemap({ env }); const xml = await response.text();
    expect(xml).not.toContain(retired.id);
    expect(response.status).toBe(200); expect(response.headers.get('Content-Type')).toContain('application/xml');
    expect(xml).toContain('/artist/new-artist/'); expect(xml).toContain('/stories/new-story/'); expect(xml).not.toContain('content-lab'); expect(xml).toContain('/dispatch/2026-11-11/');
});
it('does not silently serve a truncated sitemap when the CMS is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect((await sitemap({ env })).status).toBe(503);
});
it('reuses public page cache across tracking parameters without caching missing pages or errors', async () => {
    const { cachedPublicResponse } = await import('../../functions/_lib/seoResponse');
    const store = new Map<string, Response>();
    const put = vi.fn(async (key: Request, value: Response) => { store.set(key.url, value); });
    vi.stubGlobal('caches', { default: { match: async (key: Request) => store.get(key.url)?.clone(), put } });
    let revision = 'v1';
    const cacheEnv = { ASSETS: { fetch: async () => new Response(null, { headers: { ETag: revision } }) } };
    const render = vi.fn(async () => new Response('page'));
    const first = await cachedPublicResponse(new Request('https://catalogue.gallery/artist/new/?utm_source=a'), render, cacheEnv);
    expect(await first.text()).toBe('page');
    const next = await cachedPublicResponse(new Request('https://catalogue.gallery/artist/new/?utm_source=b'), render, cacheEnv);
    expect(await next.text()).toBe('page'); expect(render).toHaveBeenCalledTimes(1);
    expect(next.headers.get('Cache-Control')).toContain('max-age=0');
    for (const status of [404, 503]) await cachedPublicResponse(new Request(`https://catalogue.gallery/${status}/`), async () => new Response('error', { status }), cacheEnv);
    expect(put).toHaveBeenCalledTimes(1);
    revision = 'v2';
    await cachedPublicResponse(new Request('https://catalogue.gallery/artist/new/'), render, cacheEnv);
    expect(render).toHaveBeenCalledTimes(2);
});
it('serves world deep links with a profile canonical, noindex, and the iframe bootstrap', async () => {
    const { onRequestGet: world } = await import('../../functions/artist/[slug]/world');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ result: [profile] })));
    const response = await world(context('/artist/new-artist/world/', 'new-artist'));
    const html = await response.text();
    expect(response.status).toBe(200);
    expect(html).toContain('https://catalogue.gallery/artist/new-artist/');
    expect(html).toContain('noindex, follow');
    expect(html).toContain('id="catalogue-profile"');
});

it('serves archived dispatch canonical and cover metadata, and returns real 404 for missing editions', async()=>{
    vi.stubGlobal('fetch',vi.fn().mockImplementation(async()=>Response.json({result:[]})));
    const response=await dispatch(context('/dispatch/2026-11-11/','2026-11-11'));
    expect(response.status).toBe(200);
    const html=await response.text(); expect(html).toContain('https://catalogue.gallery/dispatch/2026-11-11/'); expect(html).toContain('pbs.twimg.com/media/');
    expect((await dispatch(context('/dispatch/2026-11-08/','2026-11-08'))).status).toBe(404);
});
