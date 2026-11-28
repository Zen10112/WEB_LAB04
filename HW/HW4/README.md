# WEB-LAB04 Homework 4

HW4 combines **Swipe Deck — Hẹn hò nhưng không yêu** and **FairPlay Appeal Portal — Himass & TanVuu** in one standalone application. The shared React Router layout links to the playable Swipe Deck and both dossiers. The remaining behavior is specified in [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).

## Run from source

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+. Start MongoDB Community Server on `127.0.0.1:27017`. The backend uses `lab04_hw4`. All code and profile images are included in HW4. MongoDB Community Server is the only database service required.

In the first terminal, from `HW/HW4/backend`, run:

```powershell
npm ci
Copy-Item .env.example .env
npm run seed
npm run dev
```

On a shell other than PowerShell, use `cp .env.example .env`. On subsequent runs, keep your existing `.env`. The example sets `MONGODB_URI=mongodb://127.0.0.1:27017/lab04_hw4`, API port `3004`, and allowed frontend origin `http://127.0.0.1:5176`. The seed adds missing profiles and illustrative dossiers. A new dossier gets a 30-day deadline at insertion. Seed reruns preserve existing fixtures and deadlines.

In a second terminal, from `HW/HW4/frontend`, run:

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Open `http://127.0.0.1:5176`. The frontend example points to `http://127.0.0.1:3004`. If you change the API port, update `VITE_API_URL` before restarting Vite.

Open `/swipe` and focus the deck to use the keyboard shortcuts, or use the visible controls. Reloading restores the saved history, queue, and score. If a save is uncertain, use **Thử lại** to recover the same operation.

Open `/dossier/himass` or `/dossier/tanvuu` for fictional classroom dossiers. Slide 33 specifies how to derive the matrix. For this exercise, the assumed formula is **imposed days − recommended days**. Positive results indicate more days than recommended, negative results indicate fewer, and zero indicates a match. The formula is illustrative and has no official standing.

The dossier, matrix inputs, deadline, and server clock come from the same API response. Returning to a visible tab refreshes them while keeping the current appeal draft. The server validates appeals and enforces the deadline before saving.

## Tests and production preview

Run `npm test` from each folder. Backend tests use MongoDB Local after seeding. They write to a separate test deck and use unique appeal operation IDs. Test records remain in `lab04_hw4`. Frontend automated tests simulate API responses and visibility changes.

To run the production frontend locally, set `FRONTEND_ORIGIN=http://127.0.0.1:4176` in `backend/.env` and restart the backend. From `frontend`, run:

```sh
npm run build
npm run preview
```

Open `http://127.0.0.1:4176`. Restore the development origin when switching back to Vite dev.

The integration smoke test used headless Chrome and the production preview with the local API. It verified keyboard and pointer swipes, the 50 px boundary, saved deck reload, LIFO undo and score, both dossier routes, the matrix and unknown-route fallback, accessible form labels and error focus, a persisted appeal receipt, and reflow at 320 CSS px. The visibility check dispatched a simulated event in Chrome and observed a fresh API request.
