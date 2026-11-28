# Production Multi-Route Photo & Evidence Gallery SPA

WEB-LAB04 HW3 is a frontend-only npm project. It needs no backend or database. Browse the photo collection at `/gallery` and the illustrative evidence collection at `/evidence`. Photos open in a native lightbox. See [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md) for the route and dialog contracts.

## Run locally

Use Node.js 20.19+ on the 20.x line, or Node.js 22.12+, and a browser with AVIF support such as current Chrome, Firefox, or Safari.

From `HW/HW3/frontend`, run:

```sh
npm ci
npm run dev
```

Open `http://localhost:5175` for development. To check and preview the production build, stop the development server or use another terminal in the same directory.

```sh
npm test
npm run build
npm run preview
```

Open `http://localhost:4173` for the production preview. If Vite prints a different port, use the URL it prints.

Use a category link to filter the current collection. For example, `/gallery?category=coast&photoId=tidal-inlet` opens Tidal inlet in the Coast collection. **Close photo** or Escape dismisses the lightbox and keeps the category filter. Use **All** to clear that filter.

Record verified implementation failures in [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md).

## Lighthouse performance

Lighthouse 13.6.0 measured the local Vite production preview in headless Chrome. Each row is one measurement with Lighthouse's standard simulated throttling for that device profile. The mobile baseline used the original full-size WebP images.

| Profile and route | Baseline | Optimized | Optimized LCP | Optimized CLS |
| --- | ---: | ---: | ---: | ---: |
| Mobile `/` | 97 | 99 | 1.81 s | 0 |
| Mobile `/gallery` | 81 | 98 | 2.26 s | 0 |
| Mobile `/evidence` | 80 | 99 | 1.88 s | 0 |
| Mobile `/gallery?category=coast&photoId=tidal-inlet` | 93 | 99 | 1.81 s | 0 |
| Desktop `/gallery` | — | 100 | 0.45 s | 0 |

On mobile, the initial image transfer fell from 1,042,844 to 190,691 bytes on Photos and from 1,077,300 to 201,253 bytes on Evidence. The production build has one 86.23 kB gzip JavaScript bundle. Both collections share the same route component, so the app keeps it eager and renders without a Suspense fallback.

To repeat the audit, keep the production preview running and use Chrome's Lighthouse panel or run the following optional commands with Chrome installed and Node.js 22.19 or newer. The Lighthouse tool is separate from the app's dependencies.

```sh
npx --yes lighthouse@13.6.0 http://localhost:4173/gallery --only-categories=performance --chrome-flags="--headless=new"
npx --yes lighthouse@13.6.0 http://localhost:4173/gallery --only-categories=performance --preset=desktop --chrome-flags="--headless=new"
```

## Sample images

The six source photos were generated with ImageGen. The local assets in `frontend/public/media` are AVIF versions of those photos. The overview and tiles use responsive 480px and 960px candidates with intrinsic dimensions. The first visible tile loads eagerly and subsequent tiles use the browser's native lazy loading. The lightbox adds a 1296px candidate only after a photo is selected.

The prompt set used this shared frame with each subject below.

> Photorealistic editorial field-archive photograph for an educational photo and evidence gallery. Subject: {subject}. Landscape 3:2 composition, documentary natural colors, realistic texture, natural light, no people, no readable text, logos or watermarks.

| Asset | Subject |
| --- | --- |
| `ridge-at-first-light.avif` | Wide Pacific Northwest ridgeline at first light, overlapping dark green mountains and soft amber fog |
| `tidal-inlet.avif` | Calm Pacific Northwest tidal inlet at low tide, shoreline curves, blue water, distant wooded hills |
| `cedar-canopy.avif` | Looking straight up inside an old-growth cedar grove, tall russet trunks and bright mottled canopy |
| `trail-marker.avif` | Close documentary photograph of a weathered wooden wayfinding post with a simple carved arrow in a fern-lined forest, no lettering |
| `stream-gauge.avif` | Documentary close-up of a fixed metal water-level staff with simple tick marks beside a shallow rocky woodland stream |
| `soil-layers.avif` | Scientific field documentation close-up of a small exposed bank with visibly layered dark topsoil, rust-colored clay, and fine roots |
