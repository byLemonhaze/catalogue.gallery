import { useArticleBody } from '../hooks/useArticleBody';
import { EditorialCard } from './EditorialCards';
import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { SiteLink as Link } from './SiteLink';
import ReactMarkdown from 'react-markdown';
import { useArtists } from '../hooks/useArtists';
import { processArticleContent } from '../utils/linkUtils';
import { Seo } from './Seo';
import { articleMeta, missingMeta } from '../lib/seo';
import type { ArticleRecord } from '../types/article';

interface ArticleViewProps {
    articles: ArticleRecord[];
    loading?: boolean;
}

export const ArticleView: React.FC<ArticleViewProps> = ({ articles, loading = false }) => {
    const { id } = useParams<{ id: string }>();
    const { state } = useLocation();
    const navigate = useNavigate();
    const fromIndex = typeof state?.storyIndexSearch === 'string';
    const archiveSearch = fromIndex ? new URLSearchParams(state.storyIndexSearch).toString() : '';
    const archiveLink = '/stories/' + (archiveSearch ? '?' + archiveSearch : '') + (fromIndex ? '#' + (state.storyIndexFeature ? 'feature-' : '') + 'story-entry-' + id : '');
    function returnToIndex(event: React.MouseEvent<HTMLAnchorElement>) {
        if (!fromIndex || !(window.history.state?.idx > 0) || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(-1);
    }
    const { artists } = useArtists();
    const article = articles.find(a => a.id === id);
    const body = useArticleBody(article);
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading && !article) {
        return (
            <div className="route-state">
                <div className="text-xs text-white/40 font-mono uppercase tracking-widest">Loading article...</div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="route-state">
                <div className="text-center">
                    <Seo meta={missingMeta(`/stories/${id}/`)} /><h1 className="text-4xl font-bold mb-4">404</h1>
                    <p className="text-white/50 mb-8">Article not found.</p>
                    <Link to="/stories" className="px-6 py-3 bg-[#0d0d0d] border border-white/10 hover:bg-[#121212] transition-colors">
                        Explore Stories
                    </Link>
                </div>
            </div>
        );
    }


    return (
        <div id="main-content" className="reader-page min-h-screen bg-black text-white selection:bg-white selection:text-black">
            <Seo meta={articleMeta(article)} />

            {/* Article Content */}
            <article className="pt-28 md:pt-24 pb-32 px-6 max-w-4xl mx-auto">
                {fromIndex && <Link to={archiveLink} onClick={returnToIndex} className="reader-index-return">← Back to stories</Link>}
                <header className="mb-16 text-center border-b border-white/10 pb-10">
                    <div className="inline-block mb-6">
                        <span className="px-3 py-1 border border-white/20 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
                            {article.type === 'Interview' ? 'Interview' : 'Story'}
                        </span>
                    </div>
                    <h1 className="text-3xl md:text-5xl mb-7 leading-tight text-white max-w-3xl mx-auto">{article.title}</h1>
                    <p className="max-w-2xl mx-auto text-sm md:text-base leading-relaxed text-white/60 mb-8">{article.excerpt}</p>
                    <div className="flex items-center justify-center gap-4 flex-wrap text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] border-t border-white/10 pt-6 max-w-md mx-auto relative">
                        <time dateTime={article.publishedAt}>{article.date}</time>
                        <span>•</span>
                        <Link to="/" rel="author" className="hover:text-white underline-offset-4 hover:underline">{article.author}</Link>
                        <span>•</span>
                        <button
                            onClick={handleCopy}
                            className="flex items-center gap-1.5 hover:text-white transition-colors duration-300 relative group"
                        >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                            </svg>
                            <span>{copied ? 'Copied' : 'Share'}</span>

                            {/* Tooltip feedback */}
                            {copied && (
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-[9px] px-2 py-1 font-bold animate-fade-in whitespace-nowrap">
                                    Copied
                                </div>
                            )}
                        </button>
                    </div>
                </header>

                <div className="article-prose mx-auto">
                    {body.loading && <p role="status" className="text-white/60">Loading the story…</p>}
                    {body.error && <div role="alert" className="border border-white/20 p-6 mb-8"><p>This story could not load. Please check your connection.</p><button className="editorial-link" onClick={() => window.location.reload()}>Try again</button></div>}
                    <ReactMarkdown
                        components={{
                            h1: () => null,
                            h2: (props) => <h2 className="mb-6 mt-16 text-white border-b border-white/10 pb-2" {...props} />,
                            h3: (props) => <h3 className="mb-4 mt-8 text-white/80" {...props} />,
                            p: (props) => <p className="mb-6" {...props} />,
                            strong: (props) => <strong className="font-bold text-white" {...props} />,
                            em: (props) => <em className="italic text-white/80" {...props} />,
                            blockquote: (props) => (
                                <blockquote className="my-12 pl-6 border-l-2 border-white" {...props} />
                            ),
                            ul: (props) => <ul className="list-disc list-outside ml-6 mb-6 text-white/70 space-y-2" {...props} />,
                            li: (props) => <li className="pl-2" {...props} />,
                            code: (props) => <code className="bg-white/10 px-2 py-1 text-xs font-mono text-white/90" {...props} />,
                            a: ({ href, children, ...props }) => {
                                const isInternal = href?.startsWith('/') || href?.startsWith('https://catalogue.gallery/');
                                if (isInternal) {
                                    return <Link to={href || '#'} className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white transition-all font-bold" {...props}>{children}</Link>;
                                }
                                return <a href={href} target="_blank" rel="noopener noreferrer" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white transition-all font-bold" {...props}>{children}</a>;
                            }
                        }}
                    >
                        {processArticleContent(body.content, artists)}
                    </ReactMarkdown>
                </div>

                {article.featuredArtistId && <aside className="mt-16 border-y border-white/15 py-7"><span className="editorial-kicker">Beyond the story</span><h2 className="text-2xl mt-3 mb-4">Enter the artist’s world.</h2><Link className="editorial-link" to={`/${article.featuredArtistType === 'gallery' ? 'gallery' : 'artist'}/${article.featuredArtistId}/`}>Explore the practice</Link></aside>}
                <aside className="mt-16"><span className="editorial-kicker">Keep reading</span><div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mt-6">{articles.filter(item => item.id !== article.id).slice(0, 2).map(item => <EditorialCard key={item.id} article={item} />)}</div></aside>
                {/* Footer Section */}
                <hr className="my-20 border-white/10" />
                <div className="flex items-center justify-between">
                    <Link to={archiveLink} onClick={returnToIndex} className="text-[10px] font-bold uppercase tracking-widest text-white/30 hover:text-white transition-colors">
                        All stories
                    </Link>
                    <Link to="/" className="text-[10px] font-bold uppercase tracking-widest text-white/30 hover:text-white transition-colors">
                        Home
                    </Link>
                </div>
            </article>
        </div>
    );
};
