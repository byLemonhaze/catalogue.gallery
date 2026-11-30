# Find the artists. Enter their worlds.

[Explore CATALOGUE](https://catalogue.gallery) · [Project README](../../README.md) · [Documentation index](../README.md)

## Start on the homepage

The Windows carousel opens artist profiles. Beside it, three links let a visitor browse the directory, read Stories, or go straight into an artist’s site. The daily Dispatch transcript opens the current edition. On phones, the three links appear before the carousel and Dispatch follows it.

![Desktop homepage with the Windows carousel, discovery links and Counterpoint Dispatch](../review/2026-11-30/home-desktop.jpg)

## Walk through four artists’ sites

A short caption introduces each visit. Refik Anadol opens the walk, followed by ROBNESS, FVCKRENDER and ACK. As a frame comes into view, its image parts to reveal the artist’s website when the preview is ready. Wide screens alternate the frame and text. A frame that fits can hold its place briefly as the page scrolls. Visitors can scroll on at any time.

![Refik Anadol’s site opens on the left at the first stop](../review/2026-11-30/walk-desktop.jpg)

![ROBNESS’s archive opens on the right at the second stop](../review/2026-11-30/robness-desktop.jpg)

| Homepage on a phone | The first artist stop |
| --- | --- |
| <img src="../review/2026-11-30/home-mobile.jpg" width="290" alt="Homepage at 390 pixels wide, with the discovery invitation before the carousel" /> | <img src="../review/2026-11-30/walk-mobile.jpg" width="290" alt="Refik’s preview with the world entry and official website beneath the frame" /> |

**Enter world** opens the full site within CATALOGUE. The adjacent domain opens the official website in a separate tab. Returning from a world opens the artist’s profile. Closing the profile restores the visitor’s place. The walk ends with **Browse all artists** and a short note on contacting artists and finding editions. Reduced motion gives visitors still artwork and the same entry links.

## Directory and search

| Artist index | Unified search |
| --- | --- |
| <img src="../review/2026-11-30/directory-mobile.jpg" width="290" alt="Directory artwork view with profile type, sort, shuffle and layout controls" /> | <img src="../review/typography-polish/search-after-360.png" width="268" alt="Search dialog in the earlier mobile review" /> |

Browse the A–Z index with an artwork preview or switch to the compact names view. Search, type filters, recent additions and Shuffle all work within the directory. Unified search also finds Stories and Dispatch editions.

## Stories

![Desktop Stories index with its lead story and artwork](../review/2026-11-30/stories-desktop.jpg)

Five image-led features introduce the archive. Readers can search by text, browse by month, expand a preview, and open a story. Returning to the archive restores the reading position. Public story URLs use `/stories/:slug/`.

## Dispatch and Apply

| Dispatch | Join the directory |
| --- | --- |
| <img src="../review/2026-11-30/dispatch-mobile.jpg" width="290" alt="Mobile Dispatch with the date, past editions and the first brief" /> | <img src="../review/2026-11-30/apply-mobile.jpg" width="290" alt="Join the directory with artist requirements and the application form" /> |

Dispatch opens with the day’s briefs, followed by earlier editions. Apply explains the requirements and accepts artist and gallery submissions for editorial review. [Editorial publishing guide](../EDITORIAL-PUBLISHING.md).

## Profiles, readers and world controls

Earlier reviews captured the [profile website reveal](../review/typography-polish/profile-auto-reveal-desktop.png), [article reader](../review/navigation-sharing/story-opening.png), [Dispatch edition plates](../review/typography-polish/edition-after-desktop.png) and [movable exit with an official-site fallback](../review/movable-exit/mobile-390.png).

## Implementation and checks

| Interaction | Source | Regression coverage |
| --- | --- | --- |
| Windows browsing, image deformation and gesture intent | [Carousel](../../src/components/WindowsCarousel.tsx) | [Motion](../../src/__tests__/windowsMotion.test.ts), [gestures](../../src/__tests__/carouselGesture.test.ts) |
| Homepage directed entry and scrolling previews | [Artist walk](../../src/components/ArtistWalk.tsx), [homepage](../../src/pages/HomeExperience.tsx) | [Artist walk tests](../../src/__tests__/artistWalk.test.tsx) |
| Automatic website preview on profiles | [Profile surface](../../src/components/ProfileSurface.tsx), [vortex](../../src/lib/profileVortex.ts) | [Profile surface tests](../../src/__tests__/profileSurface.test.tsx) |
| Compact movable world exit and blocked states | [Exit control](../../src/components/WorldExitControl.tsx), [world frame](../../src/pages/ArtistFrame.tsx) | [Exit control tests](../../src/__tests__/WorldExitControl.test.tsx), [frame tests](../../src/__tests__/ArtistFrame.test.tsx) |
| Daily headline sequence and motion alternatives | [Counterpoint](../../src/components/DispatchSignal.tsx) | [Transcript tests](../../src/__tests__/dispatchSignal.test.tsx) |
| Search, directory controls and narrow layouts | [Search](../../src/components/GlobalSearch.tsx) | [Mobile interaction tests](../../src/__tests__/mobilePolish.test.tsx), [directory ordering](../../src/__tests__/directoryOrder.test.ts) |
| Stories navigation, redirects and sharing | [Site link](../../src/components/SiteLink.tsx), [reader](../../src/components/ArticleView.tsx) | [Navigation tests](../../src/__tests__/siteNavigation.test.tsx), [share audit tests](../../src/__tests__/shareAudit.test.ts) |
| Reviewed artist/gallery applications | [Apply](../../src/pages/SubmitArtist.tsx) | [Form tests](../../src/__tests__/SubmitArtist.test.tsx), [submission API tests](../../src/__tests__/submitApi.test.ts) |

Test references identify covered behavior; they are not a claim of exhaustive device, accessibility or performance certification. [Quality and verification](../QUALITY.md) records the checks and their limits.

## Capture record

The images in [the November 30 capture set](../review/2026-11-30/) are browser screenshots. Desktop views use 1440 × 900 and phone views use 390 × 844. The home and walk were captured from the release candidate for [PR #83](https://github.com/byLemonhaze/catalogue.gallery/pull/83). Directory, Stories, Dispatch and Apply were captured on catalogue.gallery on November 30, 2026. Editorial content and artist selections can change between visits.

The linked profile, reader, search, edition and world-control images are from the November 11–12 reviews. Some show the earlier Content Lab label. [Typography and reveal](../TYPOGRAPHY-AND-REVEAL-2026-11-12.md) · [Navigation and sharing](../NAVIGATION-AND-SHARING-2026-11-12.md) · [World exit](../MOVABLE-WORLD-EXIT-2026-11-11.md).
