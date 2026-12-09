# PulseLink frontend

This Vite/React application uses the backend API in the repository root.

## Run locally

```sh
npm ci
npm run dev
```

By default, the API client uses `http://localhost:5000/api`. Set `VITE_API_URL` to override it.

## Deploy to Vercel

Import the repository that contains this frontend, set the project root directory to `frontend`, and set `VITE_API_URL` to `/api`. The included `vercel.json` proxies API requests to the Render backend and rewrites client-side routes to the Vite app.
