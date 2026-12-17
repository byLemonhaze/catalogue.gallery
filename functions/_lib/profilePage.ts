import { isListedProfile } from '../../shared/profileVisibility';
import { publicPageData, renderPublicDocument } from './renderPublic';
import { profileMeta, profileBootstrapHtml } from '../../src/lib/seo';
import { profileFilter, profileProjection, queryPublic, validProfile, type PublicProfile } from './publicContent';
import { pageResponse, missingResponse, unavailableResponse, slashRedirect, type PageEnv } from './seoResponse';
export async function profilePage(request: Request, env: PageEnv, slug: string, type: 'artist' | 'gallery', world = false) {
    if (!isListedProfile({ id: slug, type })) return missingResponse(request, env);
    try {
        const rows = await queryPublic<PublicProfile[]>(`*[${profileFilter} && coalesce(slug.current, _id) == $slug] ${profileProjection}`, env, { slug });
        if (!Array.isArray(rows) || !rows.every(validProfile)) throw new Error('Invalid public profile');
        const profiles = rows.filter(isListedProfile);
        const profile = profiles.find(item => item.type === type);
        if (!profile) {
            if (profiles.length === 1) {
                const url = new URL(request.url); url.pathname = `/${profiles[0].type}/${encodeURIComponent(slug)}/`;
                return Response.redirect(url.href, 301);
            }
            return missingResponse(request, env);
        }
        const redirect = slashRedirect(request); if (redirect) return redirect;
        // Existing branded images remain usable; newly published profiles use their CMS thumbnail.
        let image = profile.thumbnailUrl;
        const imagePath = `/og/profiles/constellation/${profile.type}-${encodeURIComponent(profile.id)}.png`;
        const imageResponse = await env.ASSETS.fetch(new Request(new URL(imagePath, request.url), { method: 'HEAD' }));
        if (imageResponse.ok && imageResponse.headers.get('Content-Type')?.startsWith('image/')) image = imagePath;
        const meta = { ...profileMeta({ ...profile, image }), ...(world ? { noindex: true } : {}) };
        if (world) return pageResponse(request, env, meta, 200, html => profileBootstrapHtml(html, { ...profile, seoImageUrl: image }));
        const data = await publicPageData(env);
        return pageResponse(request, env, meta, 200, html => renderPublicDocument(profileBootstrapHtml(html, { ...profile, seoImageUrl: image }), meta.path, data));
    } catch { return unavailableResponse(request, env); }
}
