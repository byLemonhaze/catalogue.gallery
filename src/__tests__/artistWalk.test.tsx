import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { ArtistWalk } from '../components/ArtistWalk';

const ids = ['refikanadol', 'robness', 'ack'];
const artists = [...ids, 'fvckrender'].map(id => ({
    id, name: id, websiteUrl: 'https://' + id + '.example', thumbnail: '/' + id + '.jpg', subtitle: '',
}));

function setup(reduced = false) {
    let firstTop = 1450;
    vi.useFakeTimers();
    vi.stubGlobal('innerHeight', 800);
    vi.stubGlobal('matchMedia', () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} }));
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(500);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function(this: HTMLElement) {
        return new DOMRect(0, firstTop + ids.indexOf(this.dataset.artist || '') * 1100, 900, 1040);
    });
    const { container } = render(<MemoryRouter><ArtistWalk artists={artists}/></MemoryRouter>);
    const row = (id: string) => container.querySelector<HTMLLIElement>('[data-artist="' + id + '"]')!;
    async function move(top: number, event = 'scroll') {
        firstTop = top;
        await act(async () => {
            window.dispatchEvent(new Event(event));
            vi.advanceTimersToNextFrame();
        });
    }
    return { container, row, move };
}
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('ends the three visits with ACK and the directory even with an old roster', () => {
    const { container } = setup();
    expect(Array.from(container.querySelectorAll<HTMLElement>('.walk-stops > li'), li => li.dataset.artist)).toEqual(ids);
    expect(container.querySelector('.walk-directory a')).toHaveAttribute('href', '/artists/');
    expect(container.innerHTML).not.toMatch(/fvckrender|catch the light/i);
});

it('loads before arrival, keeps the same live document through the hold, and lets a fling pass an unloaded stop', async () => {
    const { container, row, move } = setup();
    expect(container.querySelector('iframe')).toBeNull();
    await move(950);
    const frame = row('refikanadol').querySelector('iframe')!;
    expect(frame).toBeInTheDocument();
    expect(row('refikanadol').style.getPropertyValue('--walk-peel')).toBe('0');
    await move(-200);
    const nextFrame = row('robness').querySelector('iframe');
    expect(nextFrame).toBeInTheDocument();
    expect(row('refikanadol').querySelector('iframe')).toBe(frame);
    expect(row('refikanadol').querySelector('.walk-portal')).toHaveAttribute('data-open', 'false');
    expect(Number(row('refikanadol').style.getPropertyValue('--walk-dwell'))).toBeGreaterThan(0);
    await move(-1070);
    expect(row('robness').querySelector('iframe')).toBe(nextFrame);
    // Refik is offscreen but closer than the approaching third stop.
    await move(-1200);
    expect(row('ack').querySelector('iframe')).toBeInTheDocument();
    expect(row('refikanadol').querySelector('iframe')).toBeNull();
    await move(-1160);
    expect(row('refikanadol').querySelector('iframe')).toBeInTheDocument();
    await move(-2120);
    expect(row('ack').querySelector('iframe')).toBeInTheDocument();
    expect(frame).not.toBeInTheDocument();
    expect(container.querySelectorAll('iframe').length).toBeLessThanOrEqual(2);
    await move(-4400);
    expect(container.querySelector('iframe')).toBeNull();
});

it('releases a spread that no longer fits the viewport', async () => {
    const { row, move } = setup();
    expect(row('ack')).toHaveAttribute('data-pin', 'true');
    vi.stubGlobal('innerHeight', 390);
    await move(50, 'resize');
    expect(row('ack')).toHaveAttribute('data-pin', 'false');
    expect(fireEvent.wheel(row('ack'), { deltaY: -30 })).toBe(true);
});

it('gives reduced-motion readers an ordinary sequence with direct entry links', async () => {
    const { container, row, move } = setup(true);
    await move(-200);
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('[data-pin="true"]')).toBeNull();
    expect(row('refikanadol').querySelector('.walk-hit')).toHaveAttribute('href', '/artist/refikanadol/world/');
});
