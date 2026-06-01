# Frontend — React Student Portal

React 18 + Vite 5 single-page application. Provides a UI for the student CRUD API. In development, Vite proxies all `/api` and `/healthcheck` requests to the Go backend on port `8080` — no CORS config needed.

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| npm | 9+ |

## Setup

Install dependencies:

```bash
npm install
```

## Development

The backend must be running on port `8080` before starting the frontend (Vite proxies API calls to it).

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

Vite hot-reloads on file changes. API calls to `/api/*` and `/healthcheck` are transparently forwarded to `http://localhost:8080`.

## Production Build

```bash
npm run build
# output goes to dist/
```

Preview the production build locally:

```bash
npm run preview
```

## Project Structure

```
frontend/
├── index.html
├── package.json
├── vite.config.js          # proxy config — /api and /healthcheck → localhost:8080
└── src/
    ├── main.jsx             # React entry point
    ├── App.jsx              # root component — list, create, edit state
    ├── api/
    │   └── students.js      # fetch wrappers for all 5 CRUD endpoints
    └── components/
        └── StudentForm.jsx  # shared form for create and edit
```

## Environment / Proxy

The Vite dev server proxy is configured in `vite.config.js`:

```js
server: {
  proxy: {
    '/api': 'http://localhost:8080',
    '/healthcheck': 'http://localhost:8080',
  },
}
```

No `.env` file is needed for the frontend. If the backend runs on a different port, update the proxy target in `vite.config.js`.

## Dependencies

| Package | Purpose |
|---------|---------|
| `react` `react-dom` | UI framework |
| `vite` | Build tool and dev server |
| `@vitejs/plugin-react` | Vite plugin for JSX / fast-refresh |

All dependencies are declared in `package.json` and locked in `package-lock.json`.
