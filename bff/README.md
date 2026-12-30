# BFF (Node 22, GraphQL)

Maps the app's GraphQL calls to the backend HTTP API and adds no rule (spine AD-1, AD-2).

| Task | Command (from `bff/`) |
| --- | --- |
| Install | `npm install` |
| Start on http://localhost:4000/graphql | `npm start` (backend must run on `BACKEND_URL`, default http://localhost:5000) |
| Test | `npm test` |
| Typecheck | `npm run typecheck` |
| End-to-end restart check (real backend + BFF) | `dotnet build ../backend` then `npm run e2e` |

Configuration: `BFF_PORT` (4000), `BACKEND_URL` (http://localhost:5000), `BACKEND_TIMEOUT_MS` (5000).

Test the API by hand: start the backend and the BFF, then open http://localhost:4000/graphql in a browser (GraphiQL).
