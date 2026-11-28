# WEB-LAB04 Homework 4

HW4 combines **Swipe Deck — Hẹn hò nhưng không yêu** and **FairPlay Appeal Portal — Himass & TanVuu** in one standalone application. The shared React Router layout links to the playable Swipe Deck and both dossiers. The remaining behavior is specified in [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).

## Start the frontend

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+. From `HW/HW4/frontend`, run:

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5176`. Run `npm run build` to type-check and build, then `npm run preview` to serve the build at `http://127.0.0.1:4176`.

Open `/swipe` to play with the local demo profiles. Focus the deck for keyboard shortcuts or use the visible buttons. The queue resets on reload. Run `npm test` in the frontend to check deck state transitions.

Open `/dossier/himass` or `/dossier/tanvuu` for fictional classroom dossiers. Slide 33 specifies how to derive the matrix. For this exercise, the assumed formula is **imposed days − recommended days**. Positive results indicate more days than recommended, negative results indicate fewer, and zero indicates a match. The formula is illustrative and has no official standing.

The dossier and matrix use local samples. The appeal form sends submissions to the local API and gets the deadline and server clock for the selected player from that API. Returning to a visible tab refreshes the clock without clearing the draft. The frontend defaults to `http://127.0.0.1:3004`. Copy `frontend/.env.example` to `frontend/.env` to change it. The frontend tests simulate API responses and visibility changes.

## Start the backend

Start MongoDB Community Server on `127.0.0.1:27017`. From `HW/HW4/backend`, run:

```sh
npm ci
cp .env.example .env
npm run seed
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env` if preferred. Express listens on `http://127.0.0.1:3004` and connects only to `mongodb://127.0.0.1:27017/lab04_hw4`. The default CORS origin is `http://127.0.0.1:5176`. For a frontend running on a different origin, update `FRONTEND_ORIGIN` before restarting Express.

The seed inserts missing profiles and illustrative dossiers. New dossiers have a 30-day deadline from their first insertion. Reruns preserve existing fixtures and deadlines. Run `npm test` after seeding to exercise the HTTP API against the same local database. Tests use a separate deck and unique appeal operation IDs and retain their records. The frontend Swipe Deck still uses its local demo until the integration task.
