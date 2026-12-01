import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import { SiteLink as Link } from './SiteLink';
import { previewImage } from '../lib/editorial';
import { publicationDate } from '../lib/publicationDate';
import type { ArticleRecord } from '../types/article';
import '../stories.css';

const pageSize = 8;
const featureCount = 5;
const monthFormatter = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayFormatter = new Intl.DateTimeFormat('en-GB', { month: 'short', day: '2-digit', timeZone: 'UTC' });
const fold = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
const dateOf = (story: ArticleRecord) => publicationDate(story.publishedAt, story.date)?.slice(0, 10) || '';
const periodOf = (date: string) => date.slice(0, 7) || 'undated';
const monthLabel = (period: string) => period === 'undated' ? 'Undated' : monthFormatter.format(new Date(period + '-01T12:00:00Z'));
const storyHref = (id: string) => '/stories/' + encodeURIComponent(id) + '/';
const entryId = (id: string) => 'story-entry-' + id;

// Keep the selected row, its viewport position and its disclosure when the reader goes Back.
type ReadingPlace = { anchor: string; top: number; expanded: string };
const readingPlaces = new Map<string, ReadingPlace>();
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

function StoryImage({ story, width, priority = false, sizes = '(max-width: 720px) 55vw, 33vw' }: { story: ArticleRecord; width: number; priority?: boolean; sizes?: string }) {
    if (!story.thumbnailUrl || story.thumbnailUrl === '/logo.png') return null;
    const url = previewImage(story.thumbnailUrl, width);
    if (url === '/logo.png') return null;
    const srcSet = story.thumbnailUrl.startsWith('https://cdn.sanity.io/')
        ? [360, 640, 960, 1440].map(w => previewImage(story.thumbnailUrl, w) + ' ' + w + 'w').join(', ')
        : undefined;
    const dimensions = /-(\d+)x(\d+)\.[a-z]+(?:[?#]|$)/i.exec(story.thumbnailUrl);
    return <img data-relief="print" width={dimensions ? Number(dimensions[1]) : undefined} height={dimensions ? Number(dimensions[2]) : undefined} src={url} srcSet={srcSet} sizes={sizes} alt="" loading={priority ? 'eager' : 'lazy'} decoding="async" />;
}

const emptyParams = new URLSearchParams();

function archivePage(articles: ArticleRecord[], params: URLSearchParams) {
    const query = params.get('q') || '';
    const requestedMonth = params.get('month') || '';
    const features = articles.slice(0, featureCount);
    const dates = articles.map(story => ({ story, date: dateOf(story) })).sort((a, b) => b.date.localeCompare(a.date));
    const months = [...new Set(dates.map(({ date }) => periodOf(date)))];
    const month = months.includes(requestedMonth) ? requestedMonth : '';
    const words = fold(query).trim().split(/\s+/).filter(Boolean);
    const filtered = dates.filter(({ story, date }) => {
        if (month && periodOf(date) !== month) return false;
        if (!words.length) return Boolean(month) || !features.includes(story);
        const searchable = fold([story.title, story.excerpt, story.author, story.date, story.type, story.featuredArtistId].join(' '));
        return words.every(word => searchable.includes(word));
    });
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const requestedPage = Number(params.get('page') || 1);
    const page = Number.isInteger(requestedPage) ? Math.max(1, Math.min(pageCount, requestedPage)) : 1;
    const offset = (page - 1) * pageSize;
    const visible = filtered.slice(offset, offset + pageSize);
    const total = filtered.length + (filtered.length === 1 ? ' story' : ' stories');
    const range = pageCount > 1 ? (offset + 1) + '–' + (offset + visible.length) + ' of ' + total : total;
    const emptyMessage = query || month || articles.length > featureCount
        ? 'Try another artist, title or month.'
        : 'The latest stories are above.';
    return { query, dates, features, month, months, visible, pageCount, page,
        range: filtered.length ? range : 'No stories found',
        emptyMessage: filtered.length ? undefined : emptyMessage };
}

function useReadingPlace(ready: boolean, articleCount: number) {
    const location = useLocation();
    const navigation = useNavigationType();
    const [expanded, setExpanded] = useState(() => navigation === 'POP' ? readingPlaces.get(location.key)?.expanded || '' : '');
    const archiveStart = useRef<HTMLHeadingElement>(null);
    const restored = useRef('');
    useEffect(() => {
        if (!ready || !articleCount || restored.current === location.key) return;
        const place = navigation === 'POP' ? readingPlaces.get(location.key) : undefined;
        const fragment = location.hash.slice(1);
        const target = document.getElementById(place ? place.anchor : fragment);
        if (!target && !(location.search && navigation === 'POP')) return;
        const frame = requestAnimationFrame(() => {
            restored.current = location.key;
            if (place) {
                setExpanded(place.expanded);
                target?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
                if (target) window.scrollBy(0, target.getBoundingClientRect().top - place.top);
            } else {
                const destination = target || archiveStart.current;
                if (destination === archiveStart.current) destination?.focus({ preventScroll: true });
                destination?.scrollIntoView?.({ block: 'start' });
            }
        });
        return () => cancelAnimationFrame(frame);
    }, [ready, articleCount, location.key, location.hash, location.search, navigation]);

    return { expanded, setExpanded, archiveStart };
}

function ArchivePagination({ page, pageCount, onNavigate }: { page: number; pageCount: number; onNavigate: () => void }) {
    const [params] = useSearchParams();
    if (pageCount <= 1) return null;
    function pageHref(nextPage: number) {
        const next = new URLSearchParams(params);
        if (nextPage === 1) next.delete('page'); else next.set('page', String(nextPage));
        return '/stories/' + (next.size ? '?' + next.toString() : '') + '#story-results';
    }

    return <nav className="stories-pages" aria-label="Story archive pages">
        {page > 1 && <Link to={pageHref(page - 1)} preventScrollReset onClick={onNavigate}>← Newer</Link>}
        <span>Page {page} of {pageCount}</span>
        {page < pageCount && <Link to={pageHref(page + 1)} preventScrollReset onClick={onNavigate}>Older →</Link>}
    </nav>;
}

export function ArticleList({ articles, loading = false }: { filter?: 'interview' | 'blog' | 'all'; articles: ArticleRecord[]; loading?: boolean }) {
    const location = useLocation();
    const [params, setParams] = useSearchParams();
    // The prerendered index is shared by URLs with different search parameters.
    const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
    const { expanded, setExpanded, archiveStart } = useReadingPlace(ready, articles.length);
    const { query, dates, features, month, months, emptyMessage, visible, pageCount, page, range } = archivePage(articles, ready ? params : emptyParams);

    function updateFilter(key: 'month' | 'q', value: string) {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value); else next.delete(key);
        next.delete('page');
        setExpanded('');
        setParams(next, { replace: key === 'q', preventScrollReset: true });
    }

    function remember(event: MouseEvent<HTMLAnchorElement>, anchor: string) {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const top = document.getElementById(anchor)?.getBoundingClientRect().top || 0;
        readingPlaces.set(location.key, { anchor, top, expanded });
    }

    function storyLink(story: ArticleRecord, feature = false) {
        const anchor = (feature ? 'feature-' : '') + entryId(story.id);
        return {
            to: storyHref(story.id),
            state: { storyIndexSearch: location.search, storyIndexFeature: feature },
            onClick: (event: MouseEvent<HTMLAnchorElement>) => remember(event, anchor),
        };
    }

    return <main id="main-content" className="stories-page">
        <header className="stories-mast">
            <div><h1>Stories</h1><p>Digital art, in context.</p></div>
            {articles.length > featureCount && <Link className="stories-jump" to={location.pathname + location.search + '#story-archive'}>Browse the archive <span aria-hidden="true">↓</span></Link>}
        </header>

        {features.length > 0 && <section className="stories-features" aria-label="Latest stories">
            {features.map((story, i) => {
                const wide = i === 0 || i === 2;
                const layout = ['stories-lead', 'stories-companion', 'stories-spotlight'][i] || 'stories-short';
                return <article key={story.id} id={'feature-' + entryId(story.id)} className={layout}>
                    <Link {...storyLink(story, true)} className="stories-feature-link" aria-labelledby={'feature-' + story.id}>
                        <div className="stories-feature-art">
                            <StoryImage story={story} width={wide ? 1440 : 800} priority={i === 0}
                                sizes={wide ? '(max-width: 700px) 92vw, 54vw' : '(max-width: 700px) 34vw, 32vw'} />
                        </div>
                        <div className="stories-feature-copy"><time dateTime={dateOf(story) || undefined}>{story.date}</time>
                            <h2 id={'feature-' + story.id}>{story.title}</h2>
                            {i < 3 && <p>{story.excerpt}</p>}</div>
                    </Link>
                </article>;
            })}
        </section>}

        {articles.length > 0 && <section className="stories-index" id="story-archive" aria-labelledby="archive-title">
            <div className="stories-tools">
                <h2 id="archive-title">Archive</h2>
                <label htmlFor="story-search">Find a story</label>
                <input id="story-search" type="search" value={query} onChange={e => updateFilter('q', e.target.value)} placeholder="Artist, work or keyword" />
                <label htmlFor="story-month">Browse by date</label>
                <select id="story-month" value={month} onChange={e => updateFilter('month', e.target.value)}>
                    <option value="">All dates</option>
                    {months.map(value => <option key={value} value={value}>{monthLabel(value)}</option>)}
                </select>
                {(query || month) && <button className="stories-reset" onClick={() => { setExpanded(''); setParams({}, { preventScrollReset: true }); }}>Clear filters</button>}
            </div>
            <div className="stories-results">
                <h3 id="story-results" ref={archiveStart} className="stories-range" aria-live="polite" aria-atomic="true" tabIndex={-1}>{range}</h3>
                {emptyMessage && <p className="stories-empty">{emptyMessage}</p>}
                {visible.map(({ story, date }, index) => {
                    const period = periodOf(date);
                    const open = expanded === story.id;
                    const panel = 'story-preview-' + story.id;
                    return <div key={story.id}>
                        {(!index || periodOf(visible[index - 1].date) !== period) && <h4 className="stories-month">{monthLabel(period)}</h4>}
                        <article className="stories-entry" id={entryId(story.id)}>
                            <div className="stories-entry-line">
                                <time dateTime={date || undefined}>{date ? dayFormatter.format(new Date(date + 'T12:00:00Z')) : '—'}</time>
                                <h5><Link {...storyLink(story)}>{story.title}</Link></h5>
                                <button type="button" className="stories-reveal" aria-expanded={open} aria-controls={panel} aria-label={(open ? 'Close preview of ' : 'Preview ') + story.title} onClick={() => setExpanded(open ? '' : story.id)}><span aria-hidden="true">{open ? '−' : '+'}</span></button>
                            </div>
                            <div id={panel} hidden={!open} className="stories-extract">{open && <>
                                <div className="stories-extract-art"><StoryImage story={story} width={640}/></div>
                                <div><p>{story.excerpt}</p><Link {...storyLink(story)} className="stories-read">Read story <span aria-hidden="true">↗</span></Link></div>
                            </>}</div>
                        </article>
                    </div>;
                })}
                <ArchivePagination page={page} pageCount={pageCount} onNavigate={() => setExpanded('')} />
                {articles.length > pageSize && <noscript><details><summary>Complete story index</summary><ul>{dates.map(({story}) => <li key={story.id}><a href={storyHref(story.id)}>{story.title}</a></li>)}</ul></details></noscript>}
            </div>
        </section>}
        {!articles.length && <p role="status" className="stories-empty">{loading ? 'Loading stories…' : 'New perspectives are on their way.'}</p>}
    </main>;
}
