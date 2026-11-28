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
