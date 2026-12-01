import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { DispatchMedia } from '../components/DispatchMedia';
import { Seo } from '../components/Seo';
import { SiteLink as Link } from '../components/SiteLink';
import { useArticles } from '../hooks/useArticles';
import type { ArticleRecord } from '../types/article';
import { useDispatches } from '../hooks/useDispatches';
import { dispatchLink, dispatchMeta, matchesDispatch, safeSourceUrl, type DispatchItem, type DispatchPost } from '../lib/dispatch';
import { dispatchIssueReady } from '../lib/dispatchOpening';
import { safeImageUrl } from '../lib/imageUrl';
import { missingMeta } from '../lib/seo';
import '../edition-reader.css';

function headline(text: string) {
    const prefix = /^New on (?:https?:\/\/)?(?:www\.)?catalogue\.gallery\s*:\s*/i;
    const cleaned = text.replace(prefix, '');
    return cleaned === text ? text : cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}
function dateLabel(post: DispatchPost, options: Intl.DateTimeFormatOptions) {
    const value = new Date((post.issueDate || post.slug) + 'T12:00:00Z');
    return Number.isNaN(value.getTime()) ? post.dateDisplay || post.title : value.toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });
}
const fullDate = (post: DispatchPost) => dateLabel(post, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const issuePath = (post: DispatchPost) => '/dispatch/' + post.slug + '/';

function EditionIndex({ posts, current }: { posts: DispatchPost[]; current: DispatchPost }) {
    const [query, setQuery] = useState('');
    const details = useRef<HTMLDetailsElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const needle = query.trim().toLowerCase();
    const filtered = posts.filter(p => matchesDispatch(p, query) || fullDate(p).toLowerCase().includes(needle));
    return <details className="edition-index" ref={details} onToggle={event => { if (event.currentTarget.open) input.current?.focus({ preventScroll: true }); }}>
        <summary><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 5h18v4H3zM5 9v11h14V9M9 13h6"/></svg><span className="index-label">Past editions</span><span className="index-return">Return to edition</span></summary>
        <div className="edition-index-inner">
            <div className="index-tools"><h2>Past editions</h2><label>Search the archive<input type="search" ref={input} placeholder="Artist, subject or date" value={query} onChange={e => setQuery(e.target.value)}/></label></div>
            <p className="resultcount" role="status">{filtered.length} {filtered.length === 1 ? 'edition' : 'editions'}</p>
            {filtered.map((post, i) => {
                const brief = needle ? post.items?.find(it => (it.headline + ' ' + it.body).toLowerCase().includes(needle)) : undefined;
                const month = (post.issueDate || post.slug || '').slice(0, 7);
                const prior = filtered[i - 1];
                return <div key={post.id}>{(!prior || (prior.issueDate || prior.slug || '').slice(0, 7) !== month) && <h3 className="index-month">{dateLabel(post, { month: 'long', year: 'numeric' })}</h3>}
                    <Link className="edition-row" to={issuePath(post) + (brief ? '#story-' + brief.number : '')} onClick={() => { if (details.current) details.current.open = false; }}>
                        <time dateTime={post.issueDate}>{dateLabel(post, { day:'2-digit', weekday:'short' })}</time><span>{headline(brief?.headline || post.summary || post.title)}</span>{post.id === current.id && <small>Open</small>}
                    </Link></div>;
            })}
            {!filtered.length && <p>No editions match this search. <button className="reader-link" onClick={() => { setQuery(''); input.current?.focus(); }}>Clear search</button></p>}
        </div>
    </details>;
}

function Sources({ item }: { item: DispatchItem }) {
    const related = (item.relatedPosts || []).filter(p => p?.id);
    const internal = new Set(related.map(p => '/stories/' + p.id));
    const sources = (item.sources || []).flatMap(s => {
        const href = safeSourceUrl(s?.url);
        if (!href) return [];
        const target = new URL(href);
        if (['catalogue.gallery', 'www.catalogue.gallery'].includes(target.hostname) && internal.has(target.pathname.replace(/\/$/, ''))) return [];
        return [{ href, label:s.label }];
    });
    return <div className="reader-sources">
        {related.map(p => <Link key={p.id} to={'/stories/' + p.id + '/'}>{related.length === 1 ? 'Read the full story' : p.title}</Link>)}
        {sources.map((s, i) => <a key={i} href={s.href} target="_blank" rel="noreferrer">{s.label}<span aria-hidden="true"> ↗</span></a>)}
        {item.artists?.filter(a => a?.id).map(a => <Link key={a.id} to={'/' + (a.type === 'gallery' ? 'gallery' : 'artist') + '/' + a.id + '/'}>{a.name}</Link>)}
    </div>;
}

function storyImage(item: DispatchItem, articles: ArticleRecord[]) {
    const image = item.relatedPosts?.find(p => p && safeImageUrl(p.thumbnailUrl));
    if (image) return image;
    const articleIds = new Set(item.relatedPosts?.map(p => p?.id));
    for (const source of item.sources || []) {
        const url = safeSourceUrl(source?.url);
        if (!url) continue;
        const { hostname, pathname } = new URL(url);
        const slug = /^\/(?:stories|blog)\/([^/]+)\/?$/.exec(pathname)?.[1];
        if (slug && ['catalogue.gallery', 'www.catalogue.gallery'].includes(hostname)) articleIds.add(slug);
    }
    const article = articles.find(p => articleIds.has(p.id) && p.thumbnailUrl !== '/logo.png' && safeImageUrl(p.thumbnailUrl));
    if (article) return { title: article.title, thumbnailUrl: article.thumbnailUrl, thumbnailAlt: undefined, thumbnailCredit: undefined };
}

function Story({ item, lead, count, articles }: { item: DispatchItem; lead: boolean; count: number; articles: ArticleRecord[] }) {
    const image = storyImage(item, articles);
    const source = safeImageUrl(image?.thumbnailUrl);
    const paragraph = item.body || '';
    // A complete first sentence can serve as a standfirst without repeating it below.
    const split = lead && source ? /^(.{65,260}?[.!?][”"’]?)\s+(?=[A-ZÀ-ÖØ-Þ0-9“"])/s.exec(paragraph) : null;
    const rest = split ? paragraph.slice(split[0].length) : paragraph;
    const plate = source && <figure className="reader-figure"><img data-relief="print" src={source} loading={lead ? 'eager' : 'lazy'} alt={image?.thumbnailAlt || image?.title || item.headline}/>{image?.thumbnailCredit && <figcaption>{image.thumbnailCredit}</figcaption>}</figure>;
    return <section id={'story-' + item.number} className={'reader-story ' + (lead ? 'reader-lead ' : '') + (source ? 'illustrated' : 'text-only')}>
        <div className="reader-intro"><span className="reader-folio">{String(item.number).padStart(2, '0')}{lead && <em> / {String(count).padStart(2, '0')}</em>}</span>
            <h2>{headline(item.headline)}</h2>{split && <p className="reader-deck">{split[1]}</p>}</div>
        {plate}
        <div className="reader-copy">{rest && <p>{rest}</p>}<Sources item={item}/></div>
    </section>;
}

function IssueReader({ posts, index }: { posts: DispatchPost[]; index: number }) {
    const { articles } = useArticles();
    const location = useLocation();
    useEffect(() => {
        if (!location.hash.startsWith('#story-')) return;
        const frame = requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
        return () => cancelAnimationFrame(frame);
    }, [location.key, location.hash]);
    const post = posts[index], items = post.items || [];
    const x = dispatchLink(post.xUrl);
    return <main id="main-content" className="edition-reader">
        <div className="reader-head"><h1>Dispatch</h1><div className="reader-date"><time className="dispatch-issue-date" dateTime={post.issueDate}>{fullDate(post)}</time>{items.length > 0 && <><i>/</i><span>{items.length} {items.length === 1 ? 'brief' : 'briefs'}</span></>}</div><EditionIndex posts={posts} current={post}/></div>
        <div className="edition-content">
            {items.map((item, i) => <Story articles={articles} key={item.number} item={item} lead={i === 0} count={items.length}/>)}
            {!items.length && <p className="reader-copy">{post.body}</p>}
            <footer className="reader-end">
                {(post.coverUrl || post.plates?.length || items.some(item => item.plateUrl)) ? <details className="reader-plates"><summary>Published plates</summary><DispatchMedia post={post}/></details> : null}
                {x && <a className="reader-link" href={x} target="_blank" rel="noreferrer">Original edition on X ↗</a>}
            </footer>
            <nav className="edition-neighbours" aria-label="Other editions">{posts[index+1] && <Link to={issuePath(posts[index+1])}><small>Previous edition</small>{posts[index+1].dateDisplay}</Link>}{posts[index-1] && <Link className="next-edition" to={issuePath(posts[index-1])}><small>Next edition</small>{posts[index-1].dateDisplay}</Link>}</nav>
        </div>
    </main>;
}

export function DispatchArchive() {
    const posts = useDispatches();
    return posts.length ? <IssueReader key={posts[0].id} posts={posts} index={0}/> : <main id="main-content" className="edition-reader"><h1>Dispatch</h1><p>No editions have been published yet.</p></main>;
}
export function DispatchIssue() {
    const {slug} = useParams(); const posts = useDispatches();
    useLayoutEffect(() => { dispatchIssueReady(slug); }, [slug]);
    const index = posts.findIndex(p => p.slug === slug);
    if (index < 0) return <main id="main-content" className="edition-reader"><Seo meta={missingMeta('/dispatch/'+slug+'/')}/><h1>Edition not found</h1><Link to="/dispatch/">Browse editions</Link></main>;
    return <><Seo meta={dispatchMeta(posts[index])}/><IssueReader key={posts[index].id} posts={posts} index={index}/></>;
}
