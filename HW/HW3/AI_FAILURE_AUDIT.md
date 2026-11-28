# HW3 AI Failure Audit

No verified AI-generated failures were identified during scaffold creation.

For each observed failure, record the affected file, original output, evidence, root cause, engineering fix, verification result, and status. Use actual code, diffs, tests, or logs. Deliberate TDD failures for missing behavior are excluded.

## Routes and gallery

No verified AI-generated failures were identified. The four contract tests initially failed because the gallery route module had yet to be implemented. After implementation, all four tests and the TypeScript/Vite build passed. Chrome loaded all six local images with matching intrinsic dimensions and verified direct routes, refresh, Back/Forward, keyboard navigation, the skip link, responsive grid columns, and 404 recovery.

## URL synchronization

No new verified AI-generated failures were identified. The four new contract tests failed before the gallery supported category filtering and selection. All eight frontend tests and the TypeScript/Vite build passed after implementation. Chrome verified direct URLs, refresh, Back/Forward, category changes, close behavior, and invalid-query cleanup on both collections. The browser checks confirmed preservation of repeated unrelated query parameters and the URL fragment.

## HW3-01 — Fragment history displaced focus after closing the lightbox

- **Category** — Native dialog focus and browser history
- **Affected file** — [PhotoDialog.jsx](frontend/src/PhotoDialog.jsx)
- **Original AI output** — The close effect called `(opener?.isConnected ? opener : headingRef.current)?.focus()` immediately after closing.
- **Evidence** — With `#main-content` in the URL, the Chrome close-button test failed `document.activeElement.matches('#tidal-inlet a')`. Its focus trace showed focus return to the `tidal-inlet` anchor, followed by focus moving to `MAIN#main-content` during history traversal.
- **Engineering fix** — Restore focus on the next animation frame after the URL clears the selection, and cancel the scheduled callback if the effect is superseded or unmounted.
- **Verification** — All eight route tests and the TypeScript/Vite build passed. Chrome verified Tab and Shift+Tab stayed off background controls, Escape and the native close button preserved the query, Back/Forward and refresh synchronized the dialog, and closure returned focus to the tile or deep-link heading as appropriate.
- **Status** — Detected & Fixed

## HW3-02 — The browser tab title did not identify the current page

- **Category** — [WCAG 2.2 SC 2.4.2 Page Titled](https://www.w3.org/TR/WCAG22/#page-titled)
- **Affected files** — [index.html](frontend/index.html) and [GalleryApp.jsx](frontend/src/GalleryApp.jsx)
- **Original AI output** — The HTML set a single `<title>Photo &amp; Evidence Gallery</title>` and the SPA did not update it as routes changed.
- **Evidence** — Before the fix, Chrome reported `Photo & Evidence Gallery` on `/`, `/gallery`, `/evidence`, and `/missing`, despite different visible headings.
- **Engineering fix** — Set the browser title for each route and retain the static title as the initial document fallback.
- **Verification** — Chrome reported the expected title for each route on direct load and updated it during SPA navigation and browser Back.
- **Status** — Detected & Fixed

## HW3-03 — Enlarged page headings clipped or overflowed on a narrow viewport

- **Category** — [WCAG 2.2 SC 1.4.4 Resize Text](https://www.w3.org/TR/WCAG22/#resize-text) and [SC 1.4.10 Reflow](https://www.w3.org/TR/WCAG22/#reflow)
- **Affected file** — [gallery.css](frontend/src/gallery.css)
- **Original AI output** — Large balanced headings had no wrap fallback for long words. The overview panel clipped overflowing content.
- **Evidence** — At a 320 CSS px viewport with root font size set to 200%, Chrome measured an overview heading with `clientWidth: 168` and `scrollWidth: 330`. On Evidence, the document expanded to 362 CSS px.
- **Engineering fix** — Use `overflow-wrap: anywhere` on page headings so long words can wrap when space runs out.
- **Verification** — A repeat check found no horizontal overflow or oversized headings in the four page states and two open-dialog states at 320 CSS px with the enlarged root font.
- **Status** — Detected & Fixed

## Accessibility verification

- `npm test` passed all eight tests. `npm run build` passed TypeScript and Vite.
- In Chrome headless, axe-core 4.14.1 reported zero violations for WCAG 2.0–2.2 A/AA tagged rules across 12 scans. The scans covered Overview, Photos, Evidence, 404, and an open dialog in each collection at 1200 and 320 CSS px. Checks covered landmarks, headings, accessible names, and text contrast. The gallery has no icon-only controls.
- Chrome keyboard checks verified the skip link, sequential Tab and Shift+Tab navigation, visible card focus, Enter to open each of the six cards, and Escape to close and restore trigger focus. The dialog exposed a name and description, focused its close button on entry, kept keyboard focus off the background, and restored focus to the collection heading after direct entry. The six image descriptions were reviewed against the rendered photos.
- Manual checks still needed include screen-reader announcements and reading order, browser zoom and OS text settings on real devices, and visible focus and contrast in forced-colors mode. The automated results cover the tested states and do not establish WCAG 2.2 AA conformance.

## HW3-04 — Gallery tiles downloaded full-size originals

- **Category** — Image transfer and loading priority
- **Affected files** — [photos.ts](frontend/src/photos.ts) and [PhotoGalleryLayout.jsx](frontend/src/PhotoGalleryLayout.jsx)
- **Original AI output** — The catalog set each `thumbnail` to the 1536×1024 source. Cards rendered that asset with no `srcSet` or lazy-loading attribute.
- **Evidence** — Lighthouse 13.6.0 recorded three full-size WebP requests and 1,042,844 image bytes on mobile `/gallery`. Its Performance score was 81, with LCP at 5.18 s. Mobile `/evidence` transferred 1,077,300 image bytes and scored 80.
- **Engineering fix** — Encode responsive AVIF thumbnails, retain explicit dimensions, use native lazy loading after the first card, and give the lightbox a larger candidate only when open.
- **Verification** — The same mobile profile measured 190,691 image bytes and 98/100 on `/gallery`, and 201,253 image bytes and 99/100 on `/evidence`. Desktop `/gallery` scored 100/100. CLS was 0 in every measured state.
- **Status** — Detected & Fixed
