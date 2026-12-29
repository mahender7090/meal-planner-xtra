# bff

GraphQL backend-for-frontend (Node.js + TypeScript + Fastify + Mercurius). The mobile app talks only to this service. It calls the `backend` and joins recipe details. The schema is in `schema.graphql`.

Runs on `http://localhost:4000`.

## Prerequisites

- Node.js 22.13 or newer.
- The `backend` must be running (see [../backend/README.md](../backend/README.md)).

## Run

```bash
cd bff
npm install
npm run dev     # watch mode
# or
npm start       # single run
```

## Test and typecheck

```bash
npm test
npm run typecheck
```

## Settings (environment variables)

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `4000` | Port to listen on |
| `BACKEND_URL` | `http://127.0.0.1:4001` | Where the backend is |

The server listens on all interfaces (`0.0.0.0`), so a phone on the same network can reach it.
