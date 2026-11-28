# HW3 Task Decomposition

## Scope and workflow

Build the Production Multi-Route Photo & Evidence Gallery SPA with React, Vite, and React Router v7. The frontend will use a bundled photo catalog and local image assets. The route names, catalog shape, and URL behavior below are proposed contracts for the feature tasks.

Follow **Contract → Fail Test → Implement → Refactor**. Define observable acceptance criteria for the assigned task, run a test that fails for the expected reason, implement the smallest change that passes, then refactor and rerun the relevant checks. Record actual results and propose an atomic Conventional Commit.

## Route contracts

| Path | Screen | Behavior |
| --- | --- | --- |
| `/` | Gallery index | Provides links to the photo and evidence collections. |
| `/gallery` | Photo collection | Filters photo cards by `category` and shows the selection from `photoId` in the native lightbox. |
| `/evidence` | Evidence collection | Uses the same query contract for illustrative evidence cards. |
| `*` | Not found | Provides a recovery link to the index. |

Use a shared layout with React Router v7 `NavLink` and `Outlet`. Gallery links and direct URLs should resolve to the same route. Local dev and preview should serve the SPA entry point on a direct visit or refresh of either collection path.

## Photo data contract

```ts
type Collection = 'photos' | 'evidence';
type Category = 'mountains' | 'coast' | 'forest' | 'wayfinding' | 'water' | 'soil';

type ImageAsset = {
  src: string;
  width: number;
  height: number;
};

type Photo = {
  id: string;
  collection: Collection;
  category: Category;
  title: string;
  alt: string;
  caption?: string;
  thumbnail: ImageAsset & { srcSet: string };
  fullImage?: ImageAsset;
};
```

Each item has a stable, unique, case-sensitive URL-safe ID and belongs to one collection. Use local asset paths, descriptive alt text for informative images, and intrinsic dimensions to reserve layout space. Thumbnail candidates share one aspect ratio and must match their declared width descriptors. The lightbox adds `fullImage` to its responsive candidates when provided. The catalog determines whether a requested item belongs to the active collection.

## URL query contract

| Query state | Expected behavior |
| --- | --- |
| `category` absent | Display all items in the current collection. |
| A single recognized `category` | Filter this collection. Photos uses `mountains`, `coast`, and `forest`. Evidence uses `wayfinding`, `water`, and `soil`. |
| `category` is empty, duplicated, or unavailable in this collection | Display all items in this collection and remove that parameter using history replacement. |
| `photoId` absent | Render the collection without a selected photo view. |
| Exactly one `photoId` matches an item visible in the current collection and category | Show that item in the native lightbox. Direct visits, refreshes, and browser Back/Forward restore the selection from the URL. |
| `photoId` is empty, duplicated, unknown, or outside the current collection or category | Leave the grid usable and remove that parameter using history replacement. |

- Use `useSearchParams` as the source of truth for category and selection. Clone the query so unrelated parameters and their repeated values remain intact. A filter change pushes a history entry and clears `photoId` only if its photo will be hidden. Selecting **All** removes `category`.
- Opening a photo from the grid pushes a URL entry with `photoId`. Selecting another photo while the view is open replaces that entry. Closing returns to the matching gallery entry when the app has recorded the opener and the remaining URL matches. For a deep link or an unverified history entry, remove `photoId` using history replacement. Browser Back and Forward use the selected URL entry directly.
- Coordinate native dialog close events and URL updates so one action produces one history change. Open and close the dialog only when the URL-derived selection and native dialog state differ. Focus the close button on open. After the URL clears the selection, restore focus to the original connected tile trigger, or to the collection heading when the user arrived by deep link.

## Component responsibilities

| Unit | Responsibility |
| --- | --- |
| `GalleryAppLayout` | Shared navigation, main landmark, and `Outlet`. |
| `GalleryIndex` | Links to both collections. |
| `PhotoGalleryLayout` | Resolves the collection, `category`, and `photoId`. Owns filter links, URL normalization, and the photo trigger and heading focus targets. |
| `PhotoGrid` and `PhotoCard` | Render a responsive list of captioned photos with keyboard-operable selection links. |
| `PhotoDialog` | Renders a native HTML `<dialog>` opened with `showModal()`. Provides an accessible title, a close control, and the selected image and caption. |
| `NotFound` | Presents a clear recovery path for an unmatched route. |

## Task sequence and acceptance checks

| Task | Scope | First acceptance check |
| --- | --- | --- |
| 1. Route architecture | Implement shared layout, index, both collection paths, and the fallback. | Direct URLs and refreshes render the correct screen. Navigation exposes the current route. |
| 2. Photo gallery | Add the local catalog, thumbnail metadata, and responsive collections. | Each collection shows its own cards with meaningful image alternatives. Every thumbnail loads from the local app. |
| 3. URL synchronization | Resolve `category` and `photoId` with `useSearchParams` and establish navigation history. | A valid deep link filters the gallery and selects its photo. Invalid values leave the grid usable and preserve unrelated query parameters. |
| 4. Native dialog | Synchronize `showModal()`, Escape, and the close button with the URL. | Opening, closing, Back/Forward, and refresh produce the expected selection without extra history entries. |
| 5. Accessibility | Verify keyboard operation and WCAG 2.2 AA concerns in the gallery and dialog. | The modal has an accessible name, contains sequential focus while open, and restores focus to the trigger or a gallery heading on direct entry. |
| 6. Performance | Measure the Vite build and image loading. Size images, load offscreen thumbnails lazily, and defer full images until selected. Evaluate route splitting if the build warrants it. | Network checks show that initial gallery loads defer full-size assets. Thumbnail dimensions reserve their space. |
| 7. Testing | Run route, query, dialog, keyboard, responsive, and production-build checks. | Browser tests exercise real native dialog focus and history behavior. Record the environments and results actually observed. |
| 8. AI audit | Verify genuine incidents against code, diffs, test output, or logs. | Document verified failures and fixes in `AI_FAILURE_AUDIT.md`, excluding deliberate TDD failures. |
