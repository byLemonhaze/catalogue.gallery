// Keep an old publication or cached profile from restoring a retired artist.
// Scope the exclusion to the artist route so unrelated galleries remain available.
const retiredArtist = 'fvckrender';

export function isListedProfile({ id, type = 'artist' }: { id: string; type?: string }) {
    return type !== 'artist' || id.toLowerCase() !== retiredArtist;
}

// Apply before ordering/limits and when resolving references from editorial documents.
function listed(ref: string) {
    return `!(${ref}_type == "artist" && lower(coalesce(${ref}slug.current, ${ref}_id)) == "${retiredArtist}")`;
}
export const listedProfileFilter = listed('');
export const listedArtistReference = listed('@->');
export const featuredProfile = `select(${listed('featuredArtist->')} => featuredArtist->)`;
