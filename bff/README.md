# bff (Node.js GraphQL)

A thin GraphQL layer between the app and the backend. It maps names one to one and adds no rule. A slow or unreachable backend turns a save into `SAVE_FAILED`.

```
cd bff
npm install
npm test                 # tests against a fake backend
npm start                # http://localhost:4000/graphql
```

Configuration (environment): `BFF_PORT` (4000), `BACKEND_URL` (http://localhost:5000), `BACKEND_TIMEOUT_MS` (5000).
