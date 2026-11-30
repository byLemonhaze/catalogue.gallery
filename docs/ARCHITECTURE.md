# CATALOGUE.gallery architecture

Current system map, updated 30 November 2026. [Documentation index](README.md).

## Components and boundaries

| Layer | Implementation | Responsibility |
|---|---|---|
| Public experience | React, TypeScript, Vite, WebGL (`src/`) | Windows discovery, profiles/worlds, directory, Stories, Dispatch, Apply and search |
| Delivery | Cloudflare Pages + Functions (`functions/`), SSR bundle (`server-dist/`) | Request-time public rendering, metadata, redirects, public APIs and application/review side effects |
| Content | Sanity Content Lake and Studio (`studio/`) | Profiles, `post` Stories, `dispatch` editions, homepage editorial selection |
| Editorial production | Owner's external Grok bots | Prepare/publish approved content to Sanity; bot code and scheduler are outside this repo |
| Private applicant data | Cloudflare D1 `CONTACTS_DB` | Encrypted contact emails and notification state |
| Review email | Resend | Approval/decline notifications; replies to `apply@catalogue.gallery` |
| Observability | Cloudflare analytics and Function logs | Traffic and browser runtime error reporting |
| Retired editor URLs | `/content-lab/`, `/api/content-*` | HTTP 410; [retirement record](legacy/CONTENT-LAB.md) |

Sanity is the current public content source. Historical Dispatch also has a bundled archive fallback; removing a published historical Sanity override can restore that fallback. D1 is not today's editorial publishing source, although legacy draft tables remain present.

## Discovery and artist-owned worlds

The dark interface pairs Spectral for the masthead, story headlines and article text with Source Sans 3 for the artist index, navigation and captions. IBM Plex Mono sets dates and counters. The masthead includes the handwritten `.gallery` signature. The header links Directory, Stories, Dispatch, Apply and Search.

The homepage opens with the WebGL artist carousel, context rail and Counterpoint Dispatch transcript. Over the artwork, a mouse wheel or trackpad scroll browses artists in either direction. Outside the artwork, scrolling leads to the guided artist walk and the latest Stories. On touchscreens, a horizontal swipe browses artists and a vertical swipe scrolls the page. The directory offers an artwork preview beside the name index and a compact names-only view. Both support search, filters, sorting and Shuffle. Unified search includes profiles, Stories and Dispatch.

The homepage offers direct entry to a featured world and a guided sequence of Refik Anadol, ROBNESS, FVCKRENDER and ACK. The walk mounts up to two eligible nearby previews, holds a spread only when it fits the viewport and follows native scrolling in both directions. Offscreen previews are released. Reduced motion retains stills and direct visit links. Opening a profile or world suspends the homepage previews.

Carousel, directory and search profile links open a dialog over the current location. The walk’s **Enter world** links carry that background location and opener directly to the world route. Exiting the world returns to the profile. Closing the dialog restores the original opener. Direct profile URLs render a standalone profile. The public biography uses the reviewed `shortBio` or subtitle. Website previews appear in eligible profiles and walk frames, and the full website is shown in the world viewer.

Enter world navigates to `/artist/:id/world/` or `/gallery/:id/world/`. These noindex routes canonicalize to the public profile, preserve the originating exploration, and provide a compact movable Exit control. Known blocked embeds use a clear external-site fallback. Third-party website content is outside Catalogue's control.

## Editorial production and delivery

The active editorial workflow is external Grok bots → Sanity → Catalogue. [Editorial publishing](EDITORIAL-PUBLISHING.md) documents schemas, approvals, freshness, failure behavior and the site-first Dispatch/X contract. External bot operation is owner-confirmed; its scheduler and ledger have not been audited here. The website does not need model API credentials to consume published content.

Public Pages Functions query Sanity's origin `api.sanity.io`, render the React page and serialize the public snapshot for hydration. Browser fallback reads use Sanity's CDN. Local Vite uses the GET-only `/__catalogue_sanity` proxy with credentials stripped and mutations rejected. Article bodies are included on direct Story requests; client reader navigation obtains the body when needed.

The homepage, directory, editorial indexes and detail handlers serve current published content between builds. Public HTML cache entries last up to five minutes per edge location and are keyed with the deployed shell revision. New valid published Story/Dispatch URLs do not require a rebuild. An existing hydrated tab does not continuously refresh its initial Dispatch data. See [SEO delivery](SEO.md) for precise cache and host behavior.

Stories are Sanity `post` documents at `/stories/:slug/`; old `/blog/` URLs redirect permanently. Existing stored `Article`/`Blog`/`Interview` types remain compatible. Stories have no future-timestamp embargo; keep scheduled Stories in drafts. Dispatch is a separate schema/feed at `/dispatch/:date/` with draft and future-date exclusion and historical archive merging. The sitemap is generated dynamically as well as during the build.

`DispatchSignal` renders Counterpoint with a vertical masthead, neutral counter/surface and lilac word reveals. It uses CSS/timers rather than a shader. Visibility, focus/hover and reduced motion govern playback; reduced motion exposes the complete edition. The development studies under `design/` are excluded from production app entries.

`SiteLink`, `pageOpening` and `RouteTransitionReady` coordinate native view transitions after content commits, with bounded waits and reduced-motion/fallback behavior. Profile/world navigation retains its portal treatment. About is `/about/`; `/info/` redirects. Publisher bylines link home.

## Applications and review

1. `/api/submit` validates fields, image and website embedding compatibility.
2. The server encrypts the email with `EMAIL_ENCRYPTION_KEY`, stores it in D1 `submission_contacts` and receives `contactId`.
3. It creates a pending Sanity artist/gallery with `contactId`, not the raw email.
4. Studio review publishes or declines the application with optional approval/rejection notes.
5. The authenticated `/api/webhook` resolves/decrypts the recipient, deduplicates contact/status notifications, sends through Resend and records notification state. A legacy encrypted-email fallback remains for older records.

Published-profile consumption is separate from editorial bot publishing. The contact store must remain available even if the legacy editor is retired.

## Secrets and trust boundaries

| Config / binding | Current site use |
|---|---|
| `CONTACTS_DB` | Applicant contacts/notifications; shared with retained legacy drafts |
| `SANITY_WRITE_TOKEN` | Server-side application writes; dedicated website credential |
| `EMAIL_ENCRYPTION_KEY` | Contact encryption/decryption |
| `WEBHOOK_SHARED_SECRET` | Review webhook authentication |
| `RESEND_API_KEY`, sender/reply config | Review notification delivery |
| Sanity project/dataset, public base URL | Public read and metadata configuration |
| `VITE_CF_WEB_ANALYTICS_TOKEN` | Optional public analytics token |

`CONTENT_LAB_PASSWORD`, `GROK_API_KEY` and `CLAUDE_API_KEY` were removed from the website deployment with the retired editor. External bot credentials are managed separately and must never enter the frontend.

Keep applicant emails encrypted in D1, validate webhook authentication, and never commit secrets. Noindex does not secure a private interface. Browser production errors are sent to `/api/client-errors` and logged by Functions; logging does not establish external bot health.

## Verification boundaries

Source inspection establishes available behavior, not deployed secrets, Cloudflare settings, external bot schedules or successful X publication. Build-time snapshots and historical screenshots are dated evidence. Current runtime expectations live in this guide, [publishing](EDITORIAL-PUBLISHING.md), [API](API.md), [deployment](DEPLOYMENT.md) and [quality](QUALITY.md); historical decision records remain linked from the [index](README.md).
