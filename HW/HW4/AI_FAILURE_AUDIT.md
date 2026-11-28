# HW4 Final AI Failure Audit

The review of HW4 at baseline `4d1bf20` verified two AI-generated failures. Both were reproduced against the HW4 implementation and fixed in this review. Expected failures from contract-first development are excluded.

## Verified failures

### HW4-01 — A rejected dossier URL identified a current player

- **Failure ID** — HW4-01
- **Title** — A rejected dossier URL identified a current player
- **Category** — Route matching and accessible navigation
- **Affected File** — [App.tsx](frontend/src/App.tsx)
- **Original AI Output** — The dossier navigation rendered a `NavLink` for each player without the `caseSensitive` prop. The original JSX is present in baseline commit `4d1bf20`.
- **Evidence** — The regression test rendered `/dossier/HIMASS` in HW4. The output included both `<h1>Page not found</h1>` and the Himass anchor with `aria-current="page"`. The `doesNotMatch` assertion failed before the fix.
- **Root Cause** — The navigation matched paths case-insensitively. Dossier lookup required the canonical lowercase player ID.
- **Engineering Fix** — Set `caseSensitive` on the dossier links to match the canonical-ID check.
- **Verification Result** — The regression test confirmed that the uppercase URL rendered the 404 without a current dossier link. Canonical routes continued to resolve.
- **Status** — Detected & Fixed

### HW4-02 — Retrying the deadline request dropped keyboard focus

- **Failure ID** — HW4-02
- **Title** — Retrying the deadline request dropped keyboard focus
- **Category** — Keyboard accessibility and asynchronous error recovery
- **Affected File** — [AppealPanel.jsx](frontend/src/AppealPanel.jsx)
- **Original AI Output** — The transient retry button used `onClick={reload}`.
- **Evidence** — A HW4 JSDOM test injected a failed dossier read, focused **Retry deadline check**, and activated it. Retry loaded the correct dossier, but the active element ID was empty instead of `appeal-window`. The new assertion failed before the fix.
- **Root Cause** — Starting a retry cleared the error and removed its focused button. The handler had no stable focus destination.
- **Engineering Fix** — Move focus to the appeal window heading before reloading, and use `tabIndex={-1}` to keep the heading out of the sequential tab order.
- **Verification Result** — The regression test confirmed that the dossier recovered and focus stayed on the appeal window heading.
- **Status** — Detected & Fixed

## Slide 29 checks

| Category | Status | Evidence |
| --- | --- | --- |
| React Router v5 `Switch` / `component` syntax | Not Detected | [App.tsx](frontend/src/App.tsx) uses React Router v7 `Routes`, `Route element`, `NavLink`, and `Outlet`. The matching issue in HW4-01 used a valid v7 API. |
| `useEffect` validation loops | Not Detected | [FormContext.tsx](frontend/src/form/FormContext.tsx) derives errors and `isValid` synchronously in render. Form tests cover validation and rejected submission. |
| Hardcoded database secrets | Not Detected | [database.js](backend/src/database.js) validates the environment URI against a credential-free loopback database address. The tracked [environment example](backend/.env.example) contains no credentials. Git ignores the actual `.env` file. |
| Removed Mongoose callbacks | Not Detected | Mongoose 8 startup awaits `mongoose.connect(process.env.MONGODB_URI)`. The reviewed model operations use promises and async/await. The HTTP suite connected to MongoDB Local. |
| Unlabelled icon buttons | Not Detected | Reviewed buttons have visible text. Appeal field names and error associations are covered in the DOM flow tests. HW4-02 covers focus on retry. |

## Additional engineering checks

| Area | Status | Evidence |
| --- | --- | --- |
| Keyboard and pointer events | Not Detected | The integrated frontend tests cover shared actions, pointer completion after a card change, and duplicate intents. Chrome exercised keyboard and pointer input and the 50 CSS px boundary. |
| LIFO undo and derived score | Not Detected | Frontend and live HTTP tests covered repeated undo and restoration from the persisted snapshot. The score reduces active history with LIKE +10 and other actions −5. |
| Derived matrix | Not Detected | `useMemo` derives the matrix from dossier data using a pure function. Tests cover immutable inputs and the API-provided values. |
| SLA drift and visibility cleanup | Not Detected | Timer tests cover delayed ticks, clock offsets, expiry, visibility listeners and interval cleanup. The flow tests verify refetch and request cleanup. |
| API payload validation and CORS | Not Detected | Live HTTP tests cover malformed requests, extra fields, required evidence, expiry, and blocked origins. |
| Async race conditions | Not Detected | Tests cover abort and stale reads on route change, late receipts, retry with the same operation ID, concurrent writes, and revision conflicts. |

## Verification coverage

- The frontend suite passed 27 tests, and the TypeScript and Vite production build completed. All three backend HTTP test groups passed against MongoDB Local `lab04_hw4`.
- Headless Chrome on the production preview confirmed the expected 404 navigation state. After an injected first-read failure, pressing Enter on Retry moved focus to the appeal window heading and kept it there. The integrated browser run also verified swipe reload and the appeal receipt against MongoDB Local.
- Browser visibility resynchronization used a dispatched event. Actual tab switching, screen-reader behavior, and other browsers were **Not Verified**.
