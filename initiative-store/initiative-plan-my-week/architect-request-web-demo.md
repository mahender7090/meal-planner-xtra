# Request to the Architect (Winston): can the app demo run in a browser?

Raised by the Developer of team MK on 2026-12-29. Needs a decision from the Architect before the app tier of story 1.1 starts.

## Problem

The architecture sets the app tier as React Native CLI for Android and iOS (spine, Stack). The Developer laptop has Node 22 and .NET 10, but **no JDK, no Android Studio, no emulator**, and iOS cannot be built on Windows. Today the app cannot be built or run, so the demo of story 1.1 cannot show a screen.

## Already built and verified (no change needed)

- `backend/` (.NET, SQLite): 40 tests pass.
- `bff/` (Node GraphQL): 19 tests pass. A real end-to-end run saves meals, restarts both servers and reads the same meals back.
- The BFF answers on `http://localhost:4000/graphql` and follows the schema in `arch-epic-plan-meals-on-a-week.md`.

## Options for the app tier

1. **Android toolchain.** Install JDK, Android Studio and an emulator. Full architecture as written. Needs the facilitator to allow the installs.
2. **Teammate with an Android setup builds the app.** Same architecture. Needs a second Developer.
3. **Browser demo (needs your decision).** Same GraphQL calls to the BFF, same rules, shown in a browser. Two ways:
   - **3a. React Native for Web:** keep the React Native code and also build it for the browser (`react-native-web`). One code base, needs only Node.
   - **3b. A thin browser page** (plain TypeScript or React) that calls the same GraphQL API. Simple, but it is a second UI and not the React Native app.

## Questions

1. Do you approve option 3 as the demo for this exercise? If yes, 3a or 3b?
2. If 3a: does the React Native app stay the target for Android later, with the web build as the demo?
3. What does AD-17 (addresses per platform) become for a browser? The BFF would also need to accept requests from a browser page (CORS).
4. E01-REQ-12 says "the same address", which fits a browser, and your design reads it as "same installed app and database file" for the app. Which reading applies to the demo?

## Where the answer goes

Record the decision as a dated `Decision:` in the `arch-epic` companion and tell the Developer. If you approve option 3, the spine's Stack section and AD-9 and AD-17 need a small amendment.
