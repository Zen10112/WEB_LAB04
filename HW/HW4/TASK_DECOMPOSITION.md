# HW4 Task Decomposition

Build a standalone React and Express application with a Swipe Deck and a FairPlay Appeal Portal. Slide 31 defines swipe input, LIFO undo, and derived scoring. Slide 32 defines the async Express and Mongoose 8 persistence pattern. Slide 33 defines player dossiers, a derived disproportionality matrix, and SLA resynchronization.

Follow **Contract → Fail Test → Implement → Refactor** for each task. Only the scaffold and route placeholders ship in this step. The feature contracts below define acceptance targets for subsequent work. Any code adapted from HW1 or HW2 lives within HW4.

## Route architecture

| Route | Screen and behavior |
| --- | --- |
| `/` | HW4 landing page linking to both experiences. |
| `/swipe` | Swipe Deck with the current card, queue count, derived score, and undo. |
| `/dossier/himass`, `/dossier/tanvuu` | Player screens under `/dossier/:playerID`. Resolve the player from the URL and show the dossier, matrix, appeal form, and SLA countdown. |
| `*` and unknown `playerID` | Accessible 404 with a link to the home screen. |

Use React Router v7 with a shared layout, `NavLink`, and `Outlet`. Direct URLs, refresh, and browser Back/Forward resolve to the same views. Dossier fixtures describe illustrative classroom scenarios.

## Component and state contracts

| Component or hook | Inputs and responsibilities |
| --- | --- |
| `AppLayout` | Provides shared navigation, current-route styling, and the main landmark. |
| `SwipeDeck.jsx` | Renders the active profile and pending, empty, or error states. Buttons and input handlers call the same swipe and undo actions. |
| `SwipeListeners.jsx` | A focusable deck receives ArrowLeft for `PASS`, ArrowRight for `LIKE`, ArrowUp for `SKIP`, and Backspace for undo. Ignore editable targets, modified keys, and repeats. Pair primary `onPointerDown` and `onPointerUp` with the same pointer ID. Swipe right for `dx > 50` CSS px or left for `dx < -50` CSS px. Cancellation clears the gesture. |
| `SwipeState.jsx` | Holds ordered profiles and the confirmed deck snapshot. Derives the queue and remaining count from history. The active history is oldest to newest. Undo restores the last swiped profile in LIFO order, and is a no-op when history is empty. Reduce active history from zero for the score. `LIKE` adds 10, and all other swipes subtract 5. |
| `FairPlayAppealPortal.jsx` | Resolves a known `playerID`, loads its dossier, handles missing or failed requests, and computes the disproportionality matrix from the dossier during render. |
| `AppealForm` | Holds a player-scoped draft and submission status. Derives field errors from the draft using a pure validator and links errors to labeled controls. Allows one confirmed submission at a time. |
| `useAppealSlaTimer(deadlineAt, clockSample)` | Accepts an absolute UTC deadline and a sample of server time and client receive time. Returns non-negative remaining milliseconds and an expired flag. Recomputes from `Date.now()` plus the clock offset on each tick. When the tab becomes visible, resyncs deadline and clock with the backend. Cleans up timers and listeners. |

- A `Profile` is `{ id, name, age, bio, imageUrl }`. A `SwipeRecord` is `{ id, profileId, kind }`, where `kind` is `PASS`, `LIKE`, or `SKIP`. A `DeckSnapshot` is `{ revision, history: SwipeRecord[] }`. Refresh starts from the server snapshot, including an empty history at revision zero for a new deck.
- A `DossierSummary` is `{ playerID, displayName }`. A `Dossier` adds `reference`, `topic`, `summary`, `deadlineAt`, and `comparisons`. Each comparison is `{ policyReference, recommendedPenaltyDays, imposedPenaltyDays }`. The proposed matrix adds `differenceDays = imposedPenaltyDays - recommendedPenaltyDays` as a derived value.
- An appeal accepts `{ ground, statement, evidenceUrl?, operationId }`. Grounds are `PROCEDURAL_ERROR`, `DISPROPORTIONATE_SANCTION`, or `NEW_EVIDENCE`. Trim the statement and require 20–2,000 characters. Require an absolute HTTP(S) evidence URL for `NEW_EVIDENCE` and validate a supplied URL for other grounds. An `AppealReceipt` is `{ id, playerID, submittedAt }`.

## API contracts

| Method and path | Request | Success response |
| --- | --- | --- |
| `GET /api/profiles` | No body | `200` with `Profile[]` in stable deck order, fetched with `.lean()`. |
| `GET /api/swipes` | No body | `200` with the active `DeckSnapshot`. |
| `POST /api/swipe` | `{ profileId, kind, expectedRevision, operationId }` | `201` with the updated `DeckSnapshot` after recording the next profile's action. |
| `POST /api/swipe/:id/undo` | `{ expectedRevision, operationId }` | `200` with the updated `DeckSnapshot` after undoing the latest active swipe. |
| `GET /api/dossiers` | No body | `200` with `{ dossiers: DossierSummary[] }` in stable order. |
| `GET /api/dossiers/:playerID` | `himass` or `tanvuu` | `200` with `{ dossier: Dossier, serverNow }` and `Cache-Control: no-store`. Deadline and server time are UTC ISO timestamps. |
| `POST /api/dossiers/:playerID/appeals` | Known player and valid appeal payload | `201` with the stored `AppealReceipt`. |

- Accept JSON and validate incoming fields server-side. Restrict CORS to `FRONTEND_ORIGIN`. Return `{ error: { code, message, fields? } }` with `400` for invalid input, `403` for a disallowed origin, `404` for unknown IDs, `409` for revision or operation conflicts and expired appeals, `413` for oversized bodies, `415` for non-JSON writes, and `500` for unexpected errors.
- Use a UUID operation ID for each mutation and reuse it for an exact retry. Exact retries return `200` without another write. A retry of an accepted appeal returns its existing receipt even after the deadline. Check the server clock for new appeals.

## Database model contracts

| Mongoose model | Data and constraints |
| --- | --- |
| `Profile` | Stable unique seed key, name, age, bio, local image path, and deck order. |
| `Swipe` | Append one event per action, including undo. Events contain a deck ID, revision, operation ID, profile reference, kind, and an undo target when applicable. Unique indexes on deck and revision and on deck and operation ID protect concurrent inserts. Rebuild active history in revision order, popping the last action for each undo event. |
| `Dossier` | Unique canonical `playerID`, display name, reference, topic, summary, comparison rows, and absolute `deadlineAt` stored as a Date. |
| `Appeal` | Player ID, validated ground and statement, optional evidence URL, operation ID, and UTC submission time. Unique compound index on player ID and operation ID. |

Check `MONGODB_URI` from `.env` before calling `await mongoose.connect(process.env.MONGODB_URI)`. Only connect to `mongodb://127.0.0.1:27017/lab04_hw4`. Use Mongoose 8 with async/await, `.lean()` where appropriate, and no deprecated connection flags. In the backend task, add `npm run seed` to upsert fixtures by stable keys without deleting records, overwriting existing dossiers, or accessing other databases.

## Integration tasks and acceptance tests

| Task | First acceptance check |
| --- | --- |
| 1. Scaffold and contracts | Frontend builds and serves all scaffold routes through shared navigation. Express starts on its own with no database connection. |
| 2. Deck UI and input | Keyboard and pointer actions fire once. A 50px drag and a cancelled pointer gesture leave the deck unchanged. |
| 3. Deck state | Multiple undos restore cards in reverse swipe order and score follows active history. |
| 4. Portal routing and matrix | Direct navigation resolves each sample dossier, an unknown ID gets a 404, and matrix values update with the dossier. |
| 5. Appeal form and timer | Invalid drafts are rejected, a delayed tick recalculates from the absolute deadline, and returning to the tab refreshes the clock sample. |
| 6. Persistence and seed | Run seed twice against `lab04_hw4`. Confirm stable fixture counts, strict payload validation, atomic swipe operations, and appeal deadline and retry behavior. |
| 7. Frontend integration | Load and restore deck and dossier data from the HW4 API. Abort stale reads on route changes or unmount. Serialize mutations, apply confirmed results only, and verify reload, retry, and API failure behavior. |
| 8. Engineering review and audit | Run local API and browser checks, build, and record actual failures and verification in `AI_FAILURE_AUDIT.md`. |
