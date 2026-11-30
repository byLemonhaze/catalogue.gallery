/** Public editorial images accept HTTPS or site-relative paths, never executable/data URLs. */
export function safeImageUrl(value: unknown): string | undefined {
    if (typeof value !== 'string' || !/^(https:\/\/|\/(?!\/))/.test(value) || /[\\\s]/.test(value)) return undefined;
    try {
        const url = new URL(value, 'https://catalogue.gallery');
        if (url.protocol !== 'https:' || url.username || url.password) return undefined;
        const relative = value.startsWith('/') && !url.pathname.startsWith('//');
        const address = relative ? url.pathname + url.search + url.hash : url.href;
        // Keep markup delimiters URL-encoded without double-encoding signed paths or query parameters.
        return address.replace(/</g, '%3C').replace(/>/g, '%3E').replace(/"/g, '%22');
    } catch { return undefined; }
}
