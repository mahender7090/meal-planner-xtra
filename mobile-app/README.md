# Xtra Meal Planner (mobile-app)

Plain HTML, CSS and JavaScript. Nothing to install. Needs Python 3 (to serve files) and a browser. Tests need Node 24 and, for the live check, Google Chrome.

## Run

```bash
python3 mobile-app/serve.py        # then open http://localhost:8000/
```

The server also serves the read-only recipe catalogue from `initiative-store/exercise/data/recipes/` at `/catalogue/`. Nothing is copied.

To open another week without changing the system clock, add `?today=YYYY-MM-DD`, for example `http://localhost:8000/?today=2027-01-06`. The default is the device clock in Europe/Brussels.

Meals are kept in the browser's local storage for this address. A private or incognito window discards them when it closes.

## Install it as an app (PWA)

Xtra Meal Planner is an installable web app: it has a manifest, icons and a service worker, so it opens full screen from the home screen and works offline after the first visit. The plan stays on the device.

- **On this computer:** run the server, open `http://localhost:8000/` in Chrome or Edge and use the install icon in the address bar.
- **On a phone:** a phone only offers "Install" or "Add to Home Screen" over HTTPS. Run `python3 build.py`, put the `dist/` folder on any HTTPS static host (GitHub Pages, Netlify, an intranet server), open that address on the phone and choose Install (Android Chrome) or Share, then Add to Home Screen (iPhone Safari).
- `dist/` is a self-contained copy: the app plus the recipes and their index. It is not committed; rebuild it after changing the app or recipes.
- Not a store app: a native iOS or Android build needs Xcode or Android Studio. `dist/` can be wrapped later (for example with Capacitor).

## Test

```bash
cd mobile-app
node --test "tests/unit/*.test.js"   # unit tests
node tests/run-unit-tests.mjs        # same tests, writes tests/results/unit-test-results.md
node tests/e2e/run.mjs               # live check in headless Chrome, writes tests/results/e2e-output.txt
node tests/run-journeys.mjs          # 27 end-to-end user journeys, writes tests/results/e2e-journeys-results.md
```

If the Node shim reports no version, run `export ASDF_NODEJS_VERSION=24.18.0` first.

## Layout

| Path | Purpose |
| --- | --- |
| `src/week.js` | ISO week and date helpers (Monday to Sunday, Europe/Brussels today) |
| `src/planner.js` | Scheduling, move, remove and undo rules, and saving (BR1, BR2, BR4, BR5, BR6) |
| `src/store.js` | Local storage adapter; stores only id, date and recipe `@id` |
| `src/catalogue.js` | Reads the JSON-LD recipes |
| `src/view.js`, `src/main.js`, `styles.css` | Screens, built from `DESIGN.md` and `EXPERIENCE.md` |
| `tests/unit/` | Unit tests |
| `tests/results/` | Test results, kept apart from the tests |
| `tests/e2e/run.mjs`, `tests/e2e/story2.mjs` | Live browser checks for stories 1 and 2 |
| `tests/e2e/journeys/` | End-to-end user journeys ([list](tests/e2e/journeys/README.md)) |
