# HW3 Task Decomposition

## Scope and workflow

Build the Production Multi-Route Photo & Evidence Gallery SPA with React, Vite, and React Router v7. The frontend will use a bundled photo catalog and local image assets. The route names, catalog shape, and URL behavior below are proposed contracts for the feature tasks.

Follow **Contract → Fail Test → Implement → Refactor**. Define observable acceptance criteria for the assigned task, run a test that fails for the expected reason, implement the smallest change that passes, then refactor and rerun the relevant checks. Record actual results and propose an atomic Conventional Commit.

## Route contracts

| Path | Screen | Behavior |
| --- | --- | --- |
| `/` | Gallery index | Provides links to the photo and evidence collections. |
| `/gallery` | Photo collection | Renders photo cards. The later URL and dialog tasks will open a selected photo using `?photoId=`. |
| `/evidence` | Evidence collection | Renders illustrative evidence cards. The later URL and dialog tasks will use the same query contract. |
| `*` | Not found | Provides a recovery link to the index. |

Use a shared layout with React Router v7 `NavLink` and `Outlet`. Gallery links and direct URLs should resolve to the same route. Local dev and preview should serve the SPA entry point on a direct visit or refresh of either collection path.

## Photo data contract

```ts
type Collection = 'photos' | 'evidence';

type ImageAsset = {
  src: string;
  width: number;
  height: number;
};

type Photo = {
  id: string;
  collection: Collection;
  title: string;
  alt: string;
  caption?: string;
  thumbnail: ImageAsset;
  fullImage?: ImageAsset;
};
```

Each item has a stable, unique, case-sensitive URL-safe ID and belongs to one collection. Use local asset paths, descriptive alt text for informative images, and intrinsic dimensions to reserve layout space. The gallery initially supplies only `thumbnail`; the dialog task will introduce full-image assets where needed. The catalog determines whether a requested item belongs to the active collection.

## URL query contract

| Query state | Expected behavior |
| --- | --- |
| `photoId` absent | Render the collection with the dialog closed. |
| Exactly one `photoId` matches an item in the current collection | Open that item. Direct visits, refreshes, and browser Back/Forward restore the selection from the URL. |
| `photoId` is empty, duplicated, unknown, or belongs to another collection | Keep the collection usable and the dialog closed. Remove only `photoId` with a history replacement. |

- Use `useSearchParams` as the source of truth for selection. Clone and update the query so unrelated parameters remain intact.
- Activating a tile pushes a URL entry with `photoId`. Closing returns to the matching gallery entry when the app has recorded that the previous entry came from that tile activation. For a deep link or an unverified history entry, remove `photoId` using history replacement. A browser Back or Forward action uses the resulting URL directly.
- Coordinate native dialog close events and URL updates so one action produces one history change. Open and close the dialog only when the URL-derived selection and native dialog state differ.

## Component responsibilities

| Unit | Responsibility |
| --- | --- |
| `GalleryAppLayout` | Shared navigation, main landmark, and `Outlet`. |
| `GalleryIndex` | Links to both collections. |
| `PhotoGalleryLayout` | Selects the route's collection. In the URL and dialog tasks, it will resolve `photoId`, own URL updates, and coordinate focus. |
| `PhotoGrid` and `PhotoCard` | Render a responsive list of captioned photos. The later dialog task adds keyboard-operable triggers. |
| `PhotoDialog` | Renders a native HTML `<dialog>` opened with `showModal()`. Provides an accessible title, a close control, and the selected image and caption. |
| `NotFound` | Presents a clear recovery path for an unmatched route. |

## Task sequence and acceptance checks

| Task | Scope | First acceptance check |
| --- | --- | --- |
| 1. Route architecture | Implement shared layout, index, both collection paths, and the fallback. | Direct URLs and refreshes render the correct screen. Navigation exposes the current route. |
| 2. Photo gallery | Add the local catalog, thumbnail metadata, and responsive collections. | Each collection shows its own cards with meaningful image alternatives. Every thumbnail loads from the local app. |
| 3. URL synchronization | Resolve `photoId` with `useSearchParams` and establish navigation history. | A valid deep link selects its photo. A bad ID leaves the grid usable and preserves unrelated query parameters. |
| 4. Native dialog | Synchronize `showModal()`, Escape, and the close button with the URL. | Opening, closing, Back/Forward, and refresh produce the expected selection without extra history entries. |
| 5. Accessibility | Verify keyboard operation and WCAG 2.2 AA concerns in the gallery and dialog. | The modal has an accessible name, contains sequential focus while open, and restores focus to the trigger or a gallery heading on direct entry. |
| 6. Performance | Measure the Vite build and image loading. Size images, load offscreen thumbnails lazily, and defer full images until selected. Evaluate route splitting if the build warrants it. | Network checks show that initial gallery loads defer full-size assets. Thumbnail dimensions reserve their space. |
| 7. Testing | Run route, query, dialog, keyboard, responsive, and production-build checks. | Browser tests exercise real native dialog focus and history behavior. Record the environments and results actually observed. |
| 8. AI audit | Verify genuine incidents against code, diffs, test output, or logs. | Document verified failures and fixes in `AI_FAILURE_AUDIT.md`, excluding deliberate TDD failures. |
