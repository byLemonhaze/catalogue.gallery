# Changelog

All notable changes to `catalogue.gallery` are documented in this file.

The project now uses [Semantic Versioning](https://semver.org/) for public releases. Repository releases are published through GitHub Releases and summarized here in human-readable form.

## [Unreleased]

- Introduce a guided homepage walk through Refik Anadol, ROBNESS, FVCKRENDER and ACK. Visitors can enter a world directly, follow the official URL, or open the full directory after the fourth visit. The homepage now leads with artist, Stories and website entry points.
- Refresh the repository overview and visual tour with desktop and mobile screenshots of discovery, the artist walk, Stories, Directory, Dispatch and Apply.

- Bound carousel bending and colour separation, recover from invalid animation timing, and reset movement/hover when leaving the tab. The reported intermittent pink/frozen frame was not reproduced exactly; these safeguards address confirmed timing and state defects.
- Allow CATALOGUE to be embedded by `https://dax27.xyz`, the owner's development studio, using an exact enforced frame-ancestor allowlist shared by Functions and static responses. See [deployment and embedding](docs/DEPLOYMENT.md#studio-embedding-20-november-2026).

- Remove the private Content Lab editor, generation APIs and workflow; retired URLs now return HTTP 410. Preserve public Stories, Dispatch and existing records. Revoke an exposed historical Sanity token, isolate website application credentials and add full-history secret scanning. See [the audit and containment record](docs/SECURITY-AUDIT-2026-11-18.md).

- Remove the extra Dispatch fade after its opening animation. Exit world now returns directly to the original profile image in one click after embedded-site navigation; closing the profile restores the originating CATALOGUE page without walking iframe history.

- Restore the original artist/gallery profile image when returning from its world, with no embedded website or vortex. Fresh profile openings retain the original reveal; browser Back/Forward and image-based re-entry are covered by regressions.

- Fix mobile artwork swipes cancelling when touch capture transfers from an artwork child to the carousel stage. Preserve page scrolling, pinch zoom, slider feel and profile taps; add pointer-capture regressions.

- Resolve PR #61’s three CodeFactor complexity findings by separating carousel animation/input and GPU rendering responsibilities, preserving the approved motion and styling. Include the local handoff, actual findings and browser/verification evidence.

- Owner-approved motion polish: curved carousel captions and matching image hit areas; alternating page/story reveal axes; coordinated artwork/GPU/iframe readiness; continuous fluid scrubbing and development-only drag-feel comparisons; fresh discovery order per document with in-app selection/pause memory. Approved for publication; see the [pass record](docs/MOTION-INTERACTION-PASS-2026-11-12.md).
- Expand the README into a visual platform overview and add a twelve-screen tour covering discovery, profile previews, Stories, Dispatch, directory/search, world fallback, About and Apply. Reuse unmodified review captures with explicit provenance and code/test references; no runtime changes.
- Reconcile current documentation around external Grok bots → Sanity publishing, distinguish the retained legacy editor, clarify cache/date/retraction behavior, and add a visual README gallery plus indexed session history. Documentation only; no runtime or bot configuration changes.

## [0.2.0] - 2026-11-12

Second-generation Catalogue: Windows discovery, dark-only art direction, Stories, daily Dispatch and the Constellation identity. This consolidates the work since `v0.1.7`; see [the complete release notes](docs/releases/v0.2.0.md). Publication status is recorded on GitHub Releases, not inferred from this changelog.

### Added

- Immersive WebGL Windows carousel with velocity-driven image deformation, touch drag, wheel/keyboard navigation, position feedback and pause/resume.
- Profile-before-world flow with automatic website reveal, image-to-world entry and a compact repositionable exit control.
- Dark-only Syne / Sora / IBM Plex Mono system with the handwritten `.gallery` signature.
- Mobile safe-area handling, clearer header navigation, roomier Dispatch/directory layouts and thumb-friendly world controls.
- Directory sorting, Shuffle, grid/list views and unified search across artists, galleries, Stories and Dispatch.
- Daily Dispatch archive and edition surfaces with historical media preserved.

### Changed

- Adopt the selected Constellation logo across vector masters, X exports, favicon/device icons and default social cards.
- Rename public editorial surfaces and URLs to Stories, permanently redirect legacy `/blog/` URLs, consolidate About at `/about/`, and send publisher bylines home.
- Extend editorial navigation with page/story reveals and the Dispatch aperture, preserving artist portal motion and reduced-motion behavior.
- Audit every generated share preview during the full build, clear stale optional metadata on navigation, and add production redirect/asset/metadata smoke checks.

- Replace the homepage Dispatch bulletin with the approved Counterpoint design: neutral dark surface, one vertical title, grey counter and lilac word reveals, with focus/hover hold and a complete reduced-motion fallback.
- Remove repeated Dispatch labels, the animated-mode static index, and the second “independent” in the homepage introduction.
- Preserve twelve development-only Dispatch studies, browser evidence and the [12 November session report](docs/SESSION-REPORT-2026-11-12.md); document protected-main deployment and alignment checks.

- Server-render public Catalogue pages and full articles with shared hydration data; add structured data and normalize recorded publication dates without editing artist-owned websites.
- Consolidate production host aliases, noindex every preview response, self-host fonts and lazy-load compressed directory thumbnails.

- Fix stale article metadata after returning home by updating the head only for committed routes; preserve server metadata while dynamic routes load.
- Added complete public-page metadata, canonical URLs, robots.txt and a live sitemap; new profiles receive metadata without rebuilding, removed records return real 404 responses, and temporary CMS failures return 503.
- Unified React metadata ownership to prevent stale article tags after navigation, made SEO inventory failures stop the build, and added a direct official-site fallback for blocked embeds while retaining fullscreen artist navigation and Exit.

- Grouped the carousel and directory before Content Lab, recent stories, and editor picks; ordered navigation as Directory, Content Lab, Apply, Search.

- Removed decorative diagonal arrows from interface links and tightened recent-story rows for a minimal presentation.

- Improved Apply and About readability with solid brighter text, larger supporting copy, distinct charcoal panels, a prominent light application button, and clearer form labels, placeholders, input borders, and upload guidance.

- Aligned same-page and return-to-home section jumps below the visible header, and kept the editor picks associated with Content Lab.

- Added four persistent editor picks above the About/Apply footer; refreshed the archive, reader recommendations, and platform introduction copy.
- Added an optional Sanity homepage editorial selection document, with stable local defaults when no selection is published.
- Preserved the landing carousel composition while adding directional touch gestures, drag-click suppression, larger arrow targets, scoped keyboard controls, reduced-motion support, and a stable mobile hero height.
- Kept Exit as the sole artist-view control, added explicit states for known blocked embeds, and generated profile bootstrap data so direct artist links do not wait for the entire directory.
- Shared concurrent artist reads, deferred article bodies until opened, enabled public CMS CDN reads and idle artist-view prefetch, optimized thumbnail delivery, consolidated font requests, and added immutable caching for fingerprinted app assets with bounded lazy-import reload recovery.

- Apply requires a thumbnail/profile image, name, subtitle, valid HTTPS website URL and contact email before an application can be sent; clicking Submit highlights all missing or invalid fields together, and the server enforces the same requirements.
- Replaced the manual iframe tester with an automatic embedding-permissions check, including provider guidance when catalogue.gallery is blocked and automatic rechecks after returning to the page.
- Applications wait for a successful permissions check, and the server rechecks before accepting a submission. Unreachable sites show an unverified status instead of a false pass or a permissions error.
- HARTO’s carousel and directory cards use a top-aligned crop to keep his head visible while filling the card. All other profiles, galleries, search thumbnails and upload previews retain their original centered framing.

## [0.1.7] - 2026-03-08

Patch release for homepage navigation stop-point correction and cursor polish.

### Changed

- Corrected home section jump-navigation so the top bar lands on the intended section header block instead of stopping too early or too late
- Removed the persistent blue focus ring from home section nav clicks
- Added explicit pointer cursors to the top-left CATALOGUE brand and the footer Policy control

## [0.1.6] - 2026-03-08

Patch release for the homepage Content Lab section layout refactor.

### Changed

- Rebuilt the home Content Lab section into a stronger editorial composition with one featured story and a longer recent-archive rail
- Moved the Content Lab and archive entry buttons beneath the featured story and removed the duplicate archive CTA from the rail
- Fixed home section jump-navigation so the top bar lands on the actual section content instead of the padded shell
- Moved the directory browse CTA up beside the directory stats and added an auto-advancing 6-item directory grid with subtle slide motion
- Simplified the bottom-right social link to the X icon only

## [0.1.5] - 2026-03-08

Patch release for homepage arrow cleanup.

### Changed

- Removed the hover arrow inside homepage carousel cards
- Removed the trailing arrow from the `Apply to Catalogue` CTA

## [0.1.4] - 2026-03-08

Patch release for homepage editorial copy refinement.

### Changed

- Rewrote the Content Lab intro copy to explain the editorial side of Catalogue in more direct language

## [0.1.3] - 2026-03-08

Patch release for homepage presentation refinement.

### Changed

- Increased the carousel hero scale only on very wide desktops so oversized captures keep a stronger visual presence without changing normal laptop behavior
- Reworked the directory pager into a cleaner text-based control that stays centered on mobile and right-aligned on desktop

## [0.1.2] - 2026-03-08

Patch release for home scroll-memory and return-flow fixes.

### Added

- Persistent home-state memory for section, scroll position, and directory pagination
- Regression coverage for remembered home navigation state

### Changed

- Restored the previous home section when returning via site chrome or browser history instead of forcing the carousel hero
- Synced artist/gallery exit fallback with the same remembered home navigation state

## [0.1.1] - 2026-03-08

Homepage, navigation, and Content Lab refinement release for the new spatial CATALOGUE experience.

### Added

- Private Content Lab workspace restored at `/content-lab` with browser-side BYOK generation support
- Scroll-aware home sections with directory, Content Lab, and apply/about layers

### Changed

- Refined homepage copy, CTA wording, and section labels for consistency
- Preserved return position when exiting artists and galleries opened from the home directory section
- Cleaned navigation chrome, archive back-link behavior, and submit/apply entry flow
- Kept the Content Lab behind a clearer private-beta gate while public access is still in progress

## [0.1.0] - 2026-03-06

Initial public release for the current hardened and documented baseline of `catalogue.gallery`.

### Added

- OpenSSF Scorecard, CodeQL, and Dependabot automation on `main`
- Public bug-report and feature-request issue forms
- Private vulnerability reporting guidance and linked security workflow
- Reference docs for architecture, API behavior, deployment, and quality policy

### Changed

- Removed the dormant builder route and simplified the public application surface
- Tightened CI, workflow permissions, branch hygiene, and release discipline
- Documented contribution, testing, and reporting expectations for future changes
