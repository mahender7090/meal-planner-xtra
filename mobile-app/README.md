# mobile-app

React Native app built with Expo. It runs in a browser and on a phone (Expo Go). It talks only to the `bff`.

## Prerequisites

- Node.js 22.13 or newer.
- The `backend` and `bff` must be running (see [../backend/README.md](../backend/README.md) and [../bff/README.md](../bff/README.md)).
- For a phone: install **Expo Go** and put the phone on the same Wi-Fi as the laptop.

## Run

```bash
cd mobile-app
npm install
npm run web     # opens in the browser
# or
npm start       # shows a QR code: scan with Expo Go (Android) or the Camera app (iOS)
```

## On a phone

`localhost` on a phone is the phone itself, so point the app at the laptop's network address:

```bash
EXPO_PUBLIC_BFF_URL=http://<laptop-ip>:4000 npm start
```

Find the laptop IP with `ipconfig getifaddr en0` (macOS) or `ipconfig` (Windows).

## Test and typecheck

```bash
npm test
npm run typecheck
```

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `EXPO_PUBLIC_BFF_URL` | `http://localhost:4000` | BFF address used by the app |

## Run everything

Open three terminals and start in this order: `backend`, then `bff`, then `mobile-app`. Each is `npm install` once, then `npm run dev` (backend, bff) or `npm run web` (mobile-app).
