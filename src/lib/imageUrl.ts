/** Public editorial images accept HTTPS or site-relative paths, never executable/data URLs. */
export function safeImageUrl(value: unknown): string | undefined {
    if (typeof value !== 'string' || !/^(https:\/\/|\/(?!\/))/.test(value) || /[\\\s]/.test(value)) return undefined;
    try {
        const url = new URL(value, 'https://catalogue.gallery');
        if (url.protocol !== 'https:' || url.username || url.password) return undefined;
        const relative = value.startsWith('/') && !url.pathname.startsWith('//');
        const address = relative ? url.pathname + url.search + url.hash : url.href;
        return encodeImageUrlDelimiters(address);
    } catch { return undefined; }
}

// Encode only markup delimiters so existing query strings and percent escapes retain their meaning.
export function encodeImageUrlDelimiters(address: string) {
    return address.replace(/</g, '%3C').replace(/>/g, '%3E').replace(/"/g, '%22');
}
