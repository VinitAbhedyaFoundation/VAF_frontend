# VAF 2.0 Frontend

React, TypeScript, Vite, Tailwind CSS, and TanStack Query frontend for VAF 2.0.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173` by default.

Set `VITE_API_URL` to the backend `/api` base URL, for example:

```text
VITE_API_URL=http://localhost:3000/api
```

## Validation

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Production deployment

- Set `VITE_API_URL` at build time to the deployed backend `/api` URL.
- Deploy `dist` to a static host or configure the existing Vercel routes.
- Keep the backend CORS allowlist synchronized with the production frontend origin.
- Do not place secrets in `VITE_*` variables; Vite exposes these values to the browser.
