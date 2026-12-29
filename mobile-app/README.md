# mobile-app (React Native CLI, no Expo)

Phone app for planning meals on a week. Screens: week (day strip and every day with its meals) and recipe list with a day sheet, on React Navigation. The app keeps no copy of the plan; it shows what the server returns.

Start order: backend (port 5000), BFF (port 4000), then the app.

```
cd mobile-app
npm install
npm test                          # unit tests for dates and the planning flow
npm start                         # Metro
npx react-native run-ios          # iOS simulator (run `pod install` in ios/ first)
npx react-native run-android      # Android emulator
```

The BFF address is in `src/config.ts`: `localhost` for the iOS simulator, `10.0.2.2` for the Android emulator. For a physical Android device run `adb reverse tcp:4000 tcp:4000` and use `localhost`.

If `pod install` fails with a Ruby "could not find gem" error, an RVM Ruby is shadowing Homebrew's: run it with `env -u GEM_PATH -u GEM_HOME -u RUBYOPT -u RUBYLIB pod install`.

The look follows the proposed UX package in `initiative-store/initiative-plan-my-week/tickets/epic-plan-meals-on-a-week/ux-epic-plan-meals-on-a-week/` (proposals until the Product Owner confirms them).
