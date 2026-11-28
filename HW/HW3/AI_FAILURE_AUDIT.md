# HW3 Final AI Failure Audit

The final review identified five verified AI-generated failures. All five have fixes. The three detailed cases cover native focus restoration and responsive accessibility. The remaining verified failures are recorded below. The review uses the Slide 29 categories supplied in the assignment and the HW3 source, commit diffs, and recorded browser results. Expected red tests during contract-first development are excluded.

## Slide 29 and HW3 review

| Check | Status | Evidence |
| --- | --- | --- |
| React Router v5 syntax | Not Detected | The declared dependency is React Router 7. [GalleryApp.jsx](frontend/src/GalleryApp.jsx) uses `Routes`, `Route element`, `Outlet`, and current `NavLink` behavior. The reviewed routes contain no `Switch` or legacy `component` prop. |
| `useEffect` synchronization loops | Not Detected | Query normalization replaces the URL only when the serialized parameters change. The dialog effect checks `dialog.open`, and the close handler only navigates when a selected photo remains and the dialog is closed. Chrome exercised close, invalid-query cleanup, and Back/Forward without repeated navigation in those flows. |
| Unlabelled icon buttons | Not Detected | The reviewed UI contains no icon-only buttons. The dialog has a visible **Close photo** button, and card links are named by their photo titles. Chrome exposed the button name in its accessibility tree. |
| Hardcoded database secrets | Not Applicable | HW3 is frontend-only and has no database connection or database credentials. |
| Removed Mongoose callbacks | Not Applicable | HW3 has no Mongoose dependency or database queries. |
| Duplicated URL state | Not Detected | [PhotoGalleryLayout.jsx](frontend/src/PhotoGalleryLayout.jsx) derives category and selection from `useSearchParams`. Refs and navigation metadata track focus and the opener. The native `dialog.open` property guards DOM calls. |
| Native dialog API | Not Detected | Chrome verified guarded `showModal()` and `close()`, Escape, native form dismissal, and background inertness while the dialog was open. |
| Focus restoration | Detected & Fixed | HW3-01 covers fragment-driven focus displacement. HW3-05 covers a deferred restore overriding subsequent keyboard navigation. |
| Category and query preservation | Not Detected | Route tests and Chrome verified filtering, invalid selection cleanup, and preservation of the category, unrelated parameters, repeated values, and fragment in the tested flows. |
| Accessibility | Detected & Fixed | HW3-01, HW3-02, HW3-03, and HW3-05. The verification scope and remaining manual checks are listed below. |

## Detailed failures

### HW3-01 — Fragment history displaced focus after closing the lightbox

- **Failure ID** — HW3-01
- **Title** — Fragment history displaced focus after closing the lightbox
- **Category** — Native dialog focus and browser history
- **Affected File** — [PhotoDialog.jsx](frontend/src/PhotoDialog.jsx)
- **Original AI Output** — The initial close effect immediately called `(opener?.isConnected ? opener : headingRef.current)?.focus()`.
- **Evidence** — The pre-commit Chrome close-button check with `#main-content` in the URL failed `document.activeElement.matches('#tidal-inlet a')`. The recorded focus trace showed the tile anchor receiving focus before focus moved to `MAIN#main-content`. Commit `923cded` contains the fix.
- **Root Cause** — The focus restoration ran before Chrome completed fragment handling for the history traversal.
- **Engineering Fix** — Restore focus on the next animation frame after the URL clears the selection, and cancel the scheduled frame when the effect is superseded or unmounted.
- **Verification Result** — The final Chrome review confirmed that closing from the grid with the fragment preserved returns focus to the opener. After closing a directly linked dialog, focus returned to the collection heading.
- **Status** — Detected & Fixed

### HW3-03 — Enlarged headings clipped or overflowed on a narrow viewport

- **Failure ID** — HW3-03
- **Title** — Enlarged headings clipped or overflowed on a narrow viewport
- **Category** — [WCAG 2.2 Resize Text](https://www.w3.org/TR/WCAG22/#resize-text) and [Reflow](https://www.w3.org/TR/WCAG22/#reflow)
- **Affected File** — [gallery.css](frontend/src/gallery.css)
- **Original AI Output** — The heading rule used a large clamped font and `text-wrap: balance`. The Overview panel used `overflow: hidden`.
- **Evidence** — At a 320 CSS px viewport with the root font set to 200%, Chrome measured the Overview heading at `clientWidth: 168` and `scrollWidth: 330`. The Evidence document expanded to 362 CSS px. Commit `7663a4a` adds the wrap fallback.
- **Root Cause** — An individual heading word could exceed the available width. Balanced wrapping could only break at existing opportunities, and the Overview panel hid the overflow.
- **Engineering Fix** — Add `overflow-wrap: anywhere` to page headings.
- **Verification Result** — Chrome rechecked four page states and two open-dialog states with the same viewport and font settings. None of the checked headings or dialogs overflowed horizontally. This was a computed layout check with root-font emulation.
- **Status** — Detected & Fixed

### HW3-05 — Deferred dialog cleanup overrode a subsequent Tab movement

- **Failure ID** — HW3-05
- **Title** — Deferred dialog cleanup overrode a subsequent Tab movement
- **Category** — Native dialog focus restoration and keyboard navigation
- **Affected File** — [PhotoDialog.jsx](frontend/src/PhotoDialog.jsx)
- **Original AI Output** — In the `3303c9c` baseline, the animation-frame callback always called `(opener?.isConnected ? opener : headingRef.current)?.focus()`.
- **Evidence** — On the Evidence route with `#main-content`, a Chrome trace at 6× CPU slowdown recorded Escape from the Stream gauge dialog, followed by Tab at 281 ms. Soil layers received focus at 283 ms. The deferred script called `focus()` on Stream gauge at 286 ms. The browser check expected Soil layers and failed.
- **Root Cause** — The deferred callback restored focus without checking whether focus had moved to another control while the callback was pending.
- **Engineering Fix** — Compare the active element when scheduling and running the callback. Preserve a move to another control. Still allow restoration when focus remains unchanged or falls back to the document body or main landmark during navigation.
- **Verification Result** — Sixteen collection passes at 6× CPU slowdown covered 48 Escape closures across all six tiles. Chrome verified Tab and Shift+Tab navigation and the existing fragment and deep-link restoration behavior. A separate browser check held the scheduled callback until a Tab press focused Soil layers, then released it and confirmed focus stayed there.
- **Status** — Detected & Fixed

## Other verified failures

| ID | Finding and evidence | Status |
| --- | --- | --- |
| HW3-02 | All routes shared the static tab title. Before the fix, Chrome returned `Photo & Evidence Gallery` on Overview, Photos, Evidence, and 404. Commit `7663a4a` set route-specific titles. The review verified them on direct loads, SPA navigation, and browser Back. | Detected & Fixed |
| HW3-04 | Tiles initially downloaded full-size WebP originals. The recorded Lighthouse 13.6.0 mobile image transfers fell from 1,042,844 to 190,691 bytes on Photos and from 1,077,300 to 201,253 bytes on Evidence after commit `3303c9c`. [README.md](README.md#lighthouse-performance) records the original performance measurements. | Detected & Fixed |

## Final verification and remaining checks

- `npm test` passed all nine tests. `npm run build` passed TypeScript and built the Vite production bundle.
- Headless Chrome on the production preview verified category filtering, direct URLs, invalid selection cleanup, native modal and keyboard behavior, opener and fallback focus, Back/Forward, refresh, and grid layouts at 320, 768, and 1200 CSS px.
- Axe-core 4.14.0 reported zero violations in 12 scans across Overview, Photos, Evidence, 404, and an open dialog in each collection at 320 and 1200 CSS px. The scans used WCAG 2.0–2.2 A/AA tagged rules.
- **Not Verified** — Screen-reader announcements and reading order, Firefox and Safari behavior, real-device zoom and OS text settings, and forced-colors focus and contrast. The automated results do not establish full WCAG 2.2 AA conformance.
- **Not Verified** — Lighthouse performance after the final focus fix. The README scores are the observed measurements from the earlier performance task.
