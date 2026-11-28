# HW3 AI Failure Audit

No verified AI-generated failures were identified during scaffold creation.

For each observed failure, record the affected file, original output, evidence, root cause, engineering fix, verification result, and status. Use actual code, diffs, tests, or logs. Deliberate TDD failures for missing behavior are excluded.

## Routes and gallery

No verified AI-generated failures were identified. The four contract tests initially failed because the gallery route module had yet to be implemented. After implementation, all four tests and the TypeScript/Vite build passed. Chrome loaded all six local images with matching intrinsic dimensions and verified direct routes, refresh, Back/Forward, keyboard navigation, the skip link, responsive grid columns, and 404 recovery.

## URL synchronization

No new verified AI-generated failures were identified. The four new contract tests failed before the gallery supported category filtering and selection. All eight frontend tests and the TypeScript/Vite build passed after implementation. Chrome verified direct URLs, refresh, Back/Forward, category changes, close behavior, and invalid-query cleanup on both collections. The browser checks confirmed preservation of repeated unrelated query parameters and the URL fragment.
