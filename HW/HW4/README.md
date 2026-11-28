# WEB-LAB04 Homework 4

HW4 combines **Swipe Deck — Hẹn hò nhưng không yêu** and **FairPlay Appeal Portal — Himass & TanVuu** in one standalone application. The shared React Router layout links to the playable Swipe Deck and dossier placeholders. The remaining behavior is specified in [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).

## Start the frontend

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+. From `HW/HW4/frontend`, run:

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5176`. Run `npm run build` to type-check and build, then `npm run preview` to serve the build at `http://127.0.0.1:4176`.

Open `/swipe` to play with the local demo profiles. Focus the deck for keyboard shortcuts or use the visible buttons. The queue resets on reload. Run `npm test` in the frontend to check deck state transitions.

## Start the backend scaffold

From `HW/HW4/backend`, run:

```sh
npm ci
npm run dev
```

Express listens on `http://127.0.0.1:3004`. The scaffold has no API routes, so requests currently return 404. It starts independently of the frontend and MongoDB.

When persistence is assigned, copy `backend/.env.example` to `backend/.env` and use MongoDB Community Server at `mongodb://127.0.0.1:27017/lab04_hw4`. The example also sets the development frontend origin. API routes, models, and seed data are planned in the task decomposition. Dossier material will be illustrative classroom data.
