import { useEffect, useRef, useState } from 'react';
import type { Artist } from '../hooks/useArtists';
import { useMotionPreference } from '../hooks/useMotionPreference';
import { officialWebsite, profileImage } from '../lib/profilePresentation';
import { externalOnlyProfiles } from '../lib/profileBootstrap';
import { ProfileLink } from './ProfileLink';
import { WorldPreview } from './ProfileSurface';
import { SiteLink } from './SiteLink';
import '../home-mission.css';

const stops = [
    { id: 'refikanadol', theme: 'Scale', copy: 'Start with a room. In Works, find an installation with someone standing beside it. That small figure tells you how much space the work takes up.' },
    { id: 'robness', theme: 'Remix', copy: 'Dig into the archive. Choose RarePepes or SuperRare, select Oldest, and press GO. Switch platforms and see how a different history of crypto art comes into view.' },
    { id: 'fvckrender', theme: 'Light', copy: 'Look for Catch the Light. Compare the exhibition photographs with the event recap. Watch how the reflections change when the work fills a screen on a London street.' },
    { id: 'ack', displayName: 'ACK', theme: 'Colour', copy: 'In Alpha Centauri Kid’s Collections, open The Great Color Study. Pick a colour near the edge of a work. Follow it through the image and see where your eye lands.' },
];

function WalkPlate({ artist, website, progress }: { artist: Artist; website: string; progress?: number }) {
    const picture = profileImage(artist, 1200);
    const hostname = new URL(website).hostname.replace(/^www\./, '');
    return <figure className="walk-plate">
        <div className="walk-mount" data-relief="frame">
            <div className="walk-glass">
                {picture ? <img className="walk-portrait" src={picture} alt="" loading="lazy" decoding="async" />
                    : <span className="walk-placeholder">{artist.name}</span>}
                {progress !== undefined && picture && website.startsWith('https:') && !externalOnlyProfiles.has(artist.id) &&
                    <WorldPreview key={artist.id} name={artist.name} website={website} src={picture} reduced={false} curtainProgress={progress} />}
                <ProfileLink className="walk-hit" artist={artist} enterWorld aria-label={'Explore ' + artist.name + ' in the world viewer'} />
            </div>
        </div>
        <figcaption>
            <ProfileLink className="walk-enter" artist={artist} enterWorld aria-label={'Enter world: ' + artist.name}>Enter world</ProfileLink>
            <a className="walk-address" href={website} target="_blank" rel="noopener noreferrer" aria-label={'Open ' + artist.name + '’s official website in a new tab'}>{hostname}</a>
        </figcaption>
    </figure>;
}

export function ArtistWalk({ artists, previewEnabled = true }: { artists: Artist[]; previewEnabled?: boolean }) {
    const visits = stops.flatMap(stop => {
        const artist = artists.find(a => a.id === stop.id);
        const website = artist && officialWebsite(artist.websiteUrl);
        return artist && website ? [{ ...stop, artist, website }] : [];
    });
    const [previews, setPreviews] = useState<Record<string, number>>({});
    const [reduced] = useMotionPreference();
    const list = useRef<HTMLOListElement>(null);
    const visibleIds = visits.map(visit => visit.id).join(',');
    useEffect(() => {
        if (!list.current) return;
        const stops = Array.from(list.current.children, node => ({
            row: node as HTMLLIElement,
            spread: node.querySelector<HTMLElement>('.walk-spread')!,
            inset: 0,
            spreadHeight: 0,
        }));
        let frame = 0;
        let layoutDirty = true;
        let previousTop: number | undefined;
        let forward = true;
        const measure = () => {
            frame = 0;
            const height = window.innerHeight;
            if (layoutDirty) {
                const sizes = stops.map(({ spread }) => spread.offsetHeight);
                stops.forEach((stop, index) => {
                    stop.spreadHeight = sizes[index];
                    const clearance = height - stop.spreadHeight;
                    const pin = !reduced && stop.spreadHeight > 0 && clearance >= 32;
                    stop.inset = pin ? Math.min(84, height * .115, clearance / 2) : 0;
                    stop.row.dataset.pin = String(pin);
                    stop.row.style.setProperty('--walk-inset', stop.inset + 'px');
                });
                layoutDirty = false;
            }
            const bounds = stops.map(({ row }) => row.getBoundingClientRect());
            const topOfWalk = bounds[0].top;
            if (previousTop !== undefined && Math.abs(topOfWalk - previousTop) > 1) forward = topOfWalk < previousTop;
            previousTop = topOfWalk;
            const candidates = [];
            for (const [index, { row, spreadHeight, inset }] of stops.entries()) {
                const { top, bottom, height: rowHeight } = bounds[index];
                // The photograph begins to part on approach and finishes as the spread settles.
                // On a short screen the same reveal happens higher in the normal reading flow.
                const finish = inset || height * .28;
                const approach = inset ? Math.min(80, height * .10) : height * .28;
                const progress = Math.round(1000 * Math.max(0, Math.min(1, (finish + approach - top) / approach))) / 1000;
                const runway = rowHeight - spreadHeight;
                const dwell = runway > 0 ? Math.max(0, Math.min(1, (inset - top) / runway)) : 0;
                row.style.setProperty('--walk-peel', String(progress));
                row.style.setProperty('--walk-dwell', dwell.toFixed(3));
                if (bottom > -height * .5 && top < height * 1.5) {
                    const distance = Math.max(0, top - height, -bottom);
                    const ahead = forward ? top >= height : bottom <= 0;
                    candidates.push({ id: row.dataset.artist!, progress, distance, priority: distance === 0 ? 0 : ahead ? 1 : 2 });
                }
            }
            // A stop on screen takes precedence over its neighbour. Keep a warmed iframe
            // in its own keyed spread so arriving at that artist never restarts the load.
            const next: Record<string, number> = {};
            if (!reduced && !document.hidden && navigator.onLine !== false && previewEnabled) {
                for (const candidate of candidates.sort((a, b) => a.priority - b.priority || a.distance - b.distance).slice(0, 2)) {
                    next[candidate.id] = candidate.progress;
                }
            }
            setPreviews(previous => Object.keys(previous).length === Object.keys(next).length &&
                Object.keys(next).every(id => previous[id] === next[id]) ? previous : next);
        };
        function schedule() { if (!frame) frame = requestAnimationFrame(measure); }
        function resize() { layoutDirty = true; schedule(); }
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
        stops.forEach(({ spread }) => observer?.observe(spread));
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', resize);
        window.addEventListener('online', schedule);
        window.addEventListener('offline', schedule);
        document.addEventListener('visibilitychange', schedule);
        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', resize);
            window.removeEventListener('online', schedule);
            window.removeEventListener('offline', schedule);
            document.removeEventListener('visibilitychange', schedule);
        };
    }, [visibleIds, previewEnabled, reduced]);
    if (!visits.length) return null;
    return <section className="artist-walk" id="artist-walk" data-reduced={reduced} aria-label="Featured artist websites">
        <ol className="walk-stops" ref={list}>{visits.map(({ id, artist, website, theme, copy, displayName }) =>
            <li key={id} data-artist={id}>
                <div className="walk-spread">
                    <WalkPlate artist={artist} website={website} progress={previewEnabled && !reduced ? previews[id] : undefined} />
                    <div className="walk-note">
                        <span className="walk-theme">{theme}</span>
                        <h3>{displayName || artist.name}</h3><p>{copy}</p>
                    </div>
                </div>
            </li>)}</ol>
        <div className="walk-directory">
            <SiteLink className="solid-link" data-relief="action" to="/artists/">Browse all artists</SiteLink>
        </div>
        <footer className="walk-afterword">
            <h3>From looking to collecting</h3>
            <p>If a work stays with you, look for the artist’s contact page, an available edition, or the gallery that represents them. It’s a way to ask about the piece and hear from the people closest to it.</p>
        </footer>
    </section>;
}
