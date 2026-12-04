import type { DiscoveryMemory } from '../lib/discoverySession';
import { useEffect } from 'react';
import { useHref, useLocation } from 'react-router-dom';
import { useMotionPreference } from '../hooks/useMotionPreference';
import { SiteLink as Link } from '../components/SiteLink';
import { ProfileLink } from '../components/ProfileLink';
import { officialWebsite } from '../lib/profilePresentation';
import type { Artist } from '../hooks/useArtists';
import type { ArticleRecord } from '../types/article';
import type { HomeSectionKey } from '../constants/homeSections';
import { WindowsCarousel } from '../components/WindowsCarousel';
import { DispatchSection } from '../components/DispatchSection';
import { HomeReadingList } from '../components/EditorialCards';
import { ArtistWalk } from '../components/ArtistWalk';
interface Props {
    artists: Artist[];
    previewEnabled?: boolean;
    discovery?: { ready: boolean; memory: DiscoveryMemory; remember: (next: DiscoveryMemory) => void };
    loading: boolean;
    artistsError?: string | null;
    articles: ArticleRecord[];
    articlesLoading: boolean;
    setIsLegalModalOpen: (open: boolean) => void;
    onSectionChange?: (section: HomeSectionKey) => void;
}
export function HomeExperience({ artists, previewEnabled = true, discovery, loading, artistsError, articles, articlesLoading, setIsLegalModalOpen }: Props) {
    const stories = articles.slice(0, 9);
    const openingArtist = artists.find(artist => artist.id === 'refikanadol' && officialWebsite(artist.websiteUrl))
        ?? artists.find(artist => (!artist.type || artist.type === 'artist') && officialWebsite(artist.websiteUrl));
    const { hash } = useLocation();
    useEffect(() => {
        if (hash !== '#artist-carousel') return;
        const frame = requestAnimationFrame(() => {
            const panel = document.getElementById('artist-carousel');
            const target = panel?.querySelector<HTMLElement>('.windows-carousel') ?? panel;
            target?.focus({ preventScroll: true });
            panel?.scrollIntoView({ block: 'start' });
        });
        return () => cancelAnimationFrame(frame);
    }, [hash]);
    const missionHref = useHref('#our-mission');
    const [reduced] = useMotionPreference();
    return <main id="main-content" className="windows-home">
    <section className="windows-opening" aria-label="Explore CATALOGUE">
      <header className="catalogue-intro">
        <h1>Find the artists. Enter their worlds.</h1>
        <p>Discover digital art through independent stories and the websites artists turn into studios, archives, and artworks.</p>
        <nav className="discovery-links" aria-label="Discover digital art">
          <Link to="/artists/">Browse artists</Link>
          <Link to="/stories/">Read stories</Link>
          {openingArtist && <ProfileLink artist={openingArtist} enterWorld aria-label={'Enter a site: ' + openingArtist.name}>Enter a site</ProfileLink>}
        </nav>
      </header>
      <div className="discovery-panel" id="artist-carousel" role="region" aria-label="Artist discovery" tabIndex={-1}>
        <div className="discovery-heading"><span className="eyebrow">Artist discovery</span><span>{artists.filter(a => !a.type || a.type === 'artist').length} artists / {artists.filter(a => a.type === 'gallery' || a.type === 'collection').length} curated spaces</span></div>
        {loading ? <div className="windows-empty" role="status">Opening the directory…<span>Artist worlds will appear here.</span></div> : artists.length ? <WindowsCarousel artists={artists.filter(artist => artist.type !== 'collector')} discoveryReady={discovery?.ready} memory={discovery?.memory} onRemember={discovery?.remember}/> : <div className="windows-empty"><p>{artistsError || 'The directory is currently unavailable.'}</p><button onClick={() => window.location.reload()}>Try again</button></div>}
      </div>
      <aside className="context-rail" aria-label="Dispatch">
        <DispatchSection>
          <a className="walk-scroll-cue" href={missionHref} data-reduced={reduced} onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              const mission = document.getElementById('our-mission');
              if (!mission) return;
              event.preventDefault();
              mission.focus({ preventScroll: true });
              mission.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
          }}>Scroll to explore<span className="walk-scroll-track" aria-hidden="true" /></a>
        </DispatchSection>
      </aside>
    </section>
    <section className="home-mission" id="our-mission" aria-labelledby="mission-heading" tabIndex={-1}>
      <div className="home-mission-inner">
        <h2 id="mission-heading">A walk through the directory</h2>
        <p>Choose “Enter world” to visit an artist’s own site. Follow a series, dig into the archive, then return to where you left off.</p>
      </div>
    </section>
    <ArtistWalk artists={artists} previewEnabled={previewEnabled} />
    <section className="windows-editorial" aria-labelledby="recent-title"><div className="section-heading"><div><span className="eyebrow">Stories</span><h2 id="recent-title">Digital art, in context.</h2><p className="section-description">Follow a work back to its influences, its tools, and the people who made it.</p></div><Link className="text-link" to="/stories/">All stories</Link></div>{articlesLoading && !stories.length ? <p role="status">Loading stories…</p> : <HomeReadingList stories={stories}/>}</section>
    <section className="join-catalogue"><span className="eyebrow">Apply + About</span><h2>Your practice. Your perspective. Your place here.</h2><p>Have an artist website or a gallery programme to share? Send it our way. Every application is reviewed before it joins the directory.</p><Link className="solid-link" data-relief="action" to="/submit/">Apply now</Link></section>
    <footer className="windows-footer"><Link to="/">CATALOGUE.gallery</Link><nav aria-label="Footer"><Link to="/about/">About</Link><Link to="/artists/">Directory</Link><Link to="/stories/">Stories</Link><a href="https://x.com/CatalogueART" target="_blank" rel="noreferrer">@CatalogueART</a><button onClick={() => setIsLegalModalOpen(true)}>Policy</button></nav></footer>
  </main>;
}
