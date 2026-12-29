# Maestro device flows

Device-level flows for `mobile-app/`. Per `mobile-test-strategy.md`, this is the smallest test layer: keep a flow only for a journey that crosses the app, BFF and backend. Everything else belongs in Jest (`mobile-app/__tests__`) or the Node test runner (`backend/`, `bff/`).

## Layout

| Path | Purpose |
| ---- | ------- |
| `config.yaml` | Workspace config; runs every flow in this folder, not `subflows/` |
| `week-smoke.yaml` | P0 smoke: the week screen loads from the real BFF |
| `subflows/launch-clean.yaml` | `clearState`, `launchApp`, wait for `week-title` |
| `subflows/open-add-sheet.yaml` | Open the add sheet for `RECIPE_NAME` |

## Run

1. Start the backend (`cd backend && npm start`, port 3001) and the BFF (`cd bff && npm start`, port 3000) on Node 24.22.0.
2. Boot an iOS simulator or Android emulator with the app installed (`npm run ios` / `npm run android` from `mobile-app/`).
3. From `mobile-app/`:
   - `npm run test:flows:p0` runs the P0 subset
   - `npm run test:flows` runs all flows
   - `npm run maestro:studio` opens interactive element inspection

`MAESTRO_APP_ID` is the bundle id (iOS) or application id (Android). See `.env.example`.

## Rules for flows

- Start every flow with `subflows/launch-clean.yaml` (`clearState`).
- Select by `id:` (a `testID`) first, then by accessibility label or stable text. Never `index:` or `point:`.
- Wait with `extendedWaitUntil` on a visible condition. No `sleep`.
- End every top-level flow with an `assertVisible` on the destination state.
- Never write a credential into a flow. There is no login in this product (AD-8).
- The backend keeps data between flows. A flow that needs an empty plan must say how it gets one (a fresh `DATABASE_FILE`).

## Status

These flows were checked only for valid YAML. Maestro 1.39 has no syntax-check command, and they have not been run on a device: no simulator or emulator was booted when they were written. Confirm each selector on a first run with `maestro studio`. The iOS bundle id in `.env.example` comes from the Xcode project and is unconfirmed.
