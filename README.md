# Notes App

Cohort 10 MERN assignment. React, Node.js/Express, MongoDB, Pino.

## Run
Needs Node.js 20+ and MongoDB (local or Atlas).

1. In `backend/`, run `npm install`, copy `.env.example` to `.env`, set `MONGO_URI` and `JWT_SECRET`, then run `npm run dev`
2. In a second terminal: `cd frontend`, `npm install`, `npm run dev`
3. Open http://localhost:5173

## Test
Run `npm test` in `backend` and in `frontend`.

## SonarQube
After both test runs, run `sonar-scanner -Dsonar.host.url=http://localhost:9000 -Dsonar.token=YOUR_TOKEN` in the project root.

## API
- `POST /api/auth/signup`, `login`, `logout`; `GET /api/auth/me`
- `GET, POST /api/notes`; `GET, PUT, DELETE /api/notes/:id`
