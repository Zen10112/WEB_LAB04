# Production Multi-Route Photo & Evidence Gallery SPA

WEB-LAB04 HW3 is a frontend-only npm project. Browse the photo collection at `/gallery` and the illustrative evidence collection at `/evidence`. Photos open in a native lightbox. See [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md) for the route and dialog contracts.

## Run locally

Use Node.js 20.19+ on the 20.x line, or Node.js 22.12+.

From `HW/HW3/frontend`, run:

```sh
npm ci
npm run dev
```

Open `http://localhost:5175`. In the same directory, run `npm test` for the route and gallery checks and `npm run build` for the TypeScript and Vite build.

Use a category link to filter the current collection. For example, `/gallery?category=coast&photoId=tidal-inlet` opens Tidal inlet in the Coast collection. **Close photo** or Escape dismisses the lightbox and keeps the category filter. Use **All** to clear that filter.

Record verified implementation failures in [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md).

## Sample images

The six WebP assets in `frontend/public/media` were generated with the built-in ImageGen tool. The prompt set used this shared frame with each subject below.

> Photorealistic editorial field-archive photograph for an educational photo and evidence gallery. Subject: {subject}. Landscape 3:2 composition, documentary natural colors, realistic texture, natural light, no people, no readable text, logos or watermarks.

| Asset | Subject |
| --- | --- |
| `ridge-at-first-light.webp` | Wide Pacific Northwest ridgeline at first light, overlapping dark green mountains and soft amber fog |
| `tidal-inlet.webp` | Calm Pacific Northwest tidal inlet at low tide, shoreline curves, blue water, distant wooded hills |
| `cedar-canopy.webp` | Looking straight up inside an old-growth cedar grove, tall russet trunks and bright mottled canopy |
| `trail-marker.webp` | Close documentary photograph of a weathered wooden wayfinding post with a simple carved arrow in a fern-lined forest, no lettering |
| `stream-gauge.webp` | Documentary close-up of a fixed metal water-level staff with simple tick marks beside a shallow rocky woodland stream |
| `soil-layers.webp` | Scientific field documentation close-up of a small exposed bank with visibly layered dark topsoil, rust-colored clay, and fine roots |
