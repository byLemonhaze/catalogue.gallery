import { useEffect, useRef } from 'react';
import { useMotionPreference } from './useMotionPreference';

/** One pointer listener covers the current route, including newly loaded thumbnails. */
export function useImageRelief() {
    const root = useRef<HTMLDivElement>(null);
    const [reduced] = useMotionPreference();
    useEffect(() => {
        const host = root.current;
        if (!host || reduced || typeof matchMedia !== 'function') return;
        const pointer = matchMedia('(hover: hover) and (pointer: fine)');
        let active: HTMLElement | null = null;
        let frame = 0, x = 0, y = 0;
        const reset = () => {
            cancelAnimationFrame(frame);
            frame = 0;
            if (!active) return;
            active.removeAttribute('data-raised');
            active.style.removeProperty('--relief-x');
            active.style.removeProperty('--relief-y');
            active.style.removeProperty('--walk-light');
            active = null;
        };
        const paint = () => {
            frame = 0;
            if (!active) return;
            const box = active.getBoundingClientRect();
            if (!box.width || !box.height) return;
            if (active.dataset.relief === 'frame') {
                // Shift the rail highlight while the website inside stays level.
                const fraction = Math.max(0, Math.min(1, (x - box.left) / box.width));
                active.style.setProperty('--walk-light', (fraction * 100).toFixed(1) + '%');
                return;
            }
            const angle = (fraction: number) => (Math.max(-1, Math.min(1, fraction)) * 2.4).toFixed(2) + 'deg';
            active.style.setProperty('--relief-x', angle(1 - 2 * (y - box.top) / box.height));
            active.style.setProperty('--relief-y', angle(2 * (x - box.left) / box.width - 1));
            active.dataset.raised = 'true';
        };
        const move = (event: PointerEvent) => {
            const plate = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-relief]') : null;
            if (!pointer.matches || event.pointerType === 'touch' || event.buttons || !plate) { reset(); return; }
            if (plate !== active) { reset(); active = plate; }
            x = event.clientX;
            y = event.clientY;
            if (!frame) frame = requestAnimationFrame(paint);
        };
        host.addEventListener('pointermove', move, { passive: true });
        const exits = ['pointerleave', 'pointerdown', 'pointercancel'] as const;
        exits.forEach(type => host.addEventListener(type, reset));
        pointer.addEventListener('change', reset);
        window.addEventListener('blur', reset);
        document.addEventListener('visibilitychange', reset);
        return () => {
            reset();
            host.removeEventListener('pointermove', move);
            exits.forEach(type => host.removeEventListener(type, reset));
            pointer.removeEventListener('change', reset);
            window.removeEventListener('blur', reset);
            document.removeEventListener('visibilitychange', reset);
        };
    }, [reduced]);
    return root;
}
