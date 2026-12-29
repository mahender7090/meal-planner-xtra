---
title: "Customer plans a meal and finds it again (S1)"
ticket: "story-customer-plans-a-meal-and-finds-it-again"
status: built
interactive: true
review: "none (not executed; see Review)"
baseline_revision: "52e964875c8f8a32cff9bbaa80c94a113c298426"
---

# Result: Customer plans a meal and finds it again

Built the first slice in `mobile-app/` as the architecture sets out: Expo SDK 56, React Native 0.85.3, TypeScript strict, AsyncStorage, jest-expo. No server. `bff/` and `backend/` stay empty (AD-1).

Scope: S1. S2, S3 and S4 are built afterwards, each with its own result file. The screens were restyled to the UX mockup after the live check below, so the live check no longer matches the current screens.

## Verification & AC Proof

Command for all unit and component rows: `cd mobile-app && npx jest` → 5 suites, 50 tests passed when S1 was built; the suites now hold 102 tests with S2 to S4. Type check: `npx tsc --noEmit` → exit 0. Bundle: `npx expo export --platform ios --platform android` → both bundled to Hermes bytecode.

| ID | Implementation (file:line) | Executed Test / Command | Observed Result |
| --- | --- | --- | --- |
| REQ-01 | mobile-app/src/domain/calendar.ts:27, :68; mobile-app/src/ui/PlannerApp.tsx | `calendar.test.ts` (2026-12-29 → 2026-W53, 28 Dec to 3 Jan); `PlannerApp.test.tsx` "opens on the week that contains today" | Passed: week shown with 7 "Nothing planned" |
| REQ-01 (time zone) | mobile-app/src/domain/calendar.ts:68 | `calendar.test.ts` (23:30 UTC on 29 Dec → 2026-12-30 Brussels); `PlannerApp.test.tsx` (23:30 UTC Sun 3 Jan → week of 4 Jan) | Passed under Node. NOT VERIFIED under Hermes with the device time zone changed (arch open question). The simulator ran in its own zone and showed the correct date, which does not prove the zone-change case |
| REQ-02 | mobile-app/src/domain/calendar.ts:63; mobile-app/src/ui/PlannerApp.tsx:44 | `PlannerApp.test.tsx` "steps to the demo week"; live Maestro flow | Passed on both: next shows 4 – 10 Jan 2027, Week 1 |
| REQ-03 | mobile-app/src/catalogue/catalogue.ts; mobile-app/scripts/bundle-recipes.mjs | `catalogue.test.ts`; `PlannerApp.test.tsx` "lists exactly the 11 catalogue recipes"; live Maestro flow (scrolls to Rudolfjes, Buche absent) | Passed: 11 listed, Buche absent, Pompoenrisotto (Hoofdgerecht) and Rudolfjes (Dessert) present |
| REQ-03 (pending excluded) | mobile-app/scripts/bundle-recipes.mjs | `catalogue.test.ts` drift test | Passed: bundled data equals the 11 source files |
| REQ-04 | mobile-app/src/planner/planner.ts:20-30; mobile-app/src/store/planStore.ts:46 | `planner.test.ts` REQ-04; `PlannerApp.test.tsx` "saves Pompoenrisotto on Tue 5 Jan" | Passed: one meal with id, `2027-01-05`, recipe @id only; shown on Tuesday |
| REQ-05 | mobile-app/src/ui/WeekScreen.tsx:108 | `PlannerApp.test.tsx` "two meals on one day" | Passed: Tuesday shows two meals, six days empty, no error |
| REQ-06 | mobile-app/src/planner/planner.ts:22 | `planner.test.ts` (Sun 3 Jan, Mon 11 Jan rejected; Mon 4 Jan, Sun 10 Jan accepted) | Passed: nothing written for rejected dates |
| REQ-07 | mobile-app/src/planner/planner.ts:21 | `planner.test.ts` (Buche @id) | Passed: rejected, nothing written |
| REQ-10 | mobile-app/src/planner/planner.ts:25-27; mobile-app/src/ui/RecipesScreen.tsx:74; mobile-app/src/strings.ts | `PlannerApp.test.tsx` "Failed save" (dev switch on); live: Maestro flow with the dev switch on, add on Thu 7 Jan | Passed on both: message shown with the warning icon, no toast, Thu 7 Jan unchanged, Tue 5 Jan meal kept |
| REQ-11 | mobile-app/src/store/planStore.ts; mobile-app/src/store/asyncStorageAdapter.ts | `planStore.test.ts` and `PlannerApp.test.tsx` "after a restart" (fake disk); live: Maestro flow on iPhone 15 Pro, iOS 17.5, Expo Go (add on Tue 5 Jan, `stopApp`, reopen, step to week of 4 Jan) | Passed on both. The meal showed on Tue 5 Jan after a real force-quit. Not run on a physical device or Android |
| REQ-16 (OKR-1) | n/a (observed task) | none | NOT VERIFIED: needs a first-time tester |
| REQ-17 (OKR-2) | n/a (observed task) | none | NOT VERIFIED: needs a first-time tester |
| INV-1 | mobile-app/src/store/planStore.ts:31 | `planStore.test.ts` "stores exactly id, date and recipeId" | Passed |
| INV-2 | mobile-app/src/domain/calendar.ts:68 | see REQ-01 (time zone) | Passed under Node; Hermes with a changed device time zone NOT VERIFIED |
| INV-3 | mobile-app/src/store/planStore.ts:46-48 (memory updated after write succeeds) | `planStore.test.ts` "rejects a failed write"; mutation check | Passed. A deliberate optimistic-update bug made 3 tests fail |
| INV-4 | mobile-app/src/strings.ts | `PlannerApp.test.tsx` text assertions | Passed: screen text English, recipe text Dutch as stored |
| AD-9 | mobile-app/src/store/storage.ts:15-18; mobile-app/App.tsx:11 | `PlannerApp.test.tsx` dev switch | Passed. Switch exists only when `__DEV__` is true |

## Rulings

- Ruling: stack follows `arch-epic-plan-my-week.md` (Expo SDK 56, React Native 0.85.3), not the earlier plain-JS PWA that was removed from `mobile-app/` at the user's request - the architecture is the approved design - cost if wrong: the PWA code stays in git history and can be restored.
- Ruling: Node on this machine is v24.18.0, not the 20.19.4 the architecture assumed. The SDK 56 toolchain installs, bundles and runs its tests on Node 24, so the architecture's Node question is closed for this machine only - cost if wrong: a teammate on Node 20 may see a different result; they should run `npm test`.
- Ruling: installed with `--legacy-peer-deps` because the company npm proxy stalled on an optional peer fetch - cost if wrong: a peer dependency could be missing; `@react-native/jest-preset` and `test-renderer` had to be added by hand.
- Ruling: replaced `react-test-renderer` with `test-renderer`, which React Native Testing Library 14 requires; `react-test-renderer` 19.3.1 did not match React 19.2.3.
- Ruling: no `react-native-safe-area-context`; the top inset is a fixed value per platform - cost if wrong: wrong top padding on devices with other notch sizes.
- Ruling: the `id` is a random v4-style UUID built in `planner.ts`, with no extra dependency - cost if wrong: weaker randomness than `crypto.randomUUID`; ids only need to be unique on one device.
- The Expo template added `AGENTS.md` and `.claude/settings.json` inside `mobile-app/`. Both were removed: the template `AGENTS.md` told agents to use Expo Router, which conflicts with the architecture, and this repo has its own rules.

## Review

Executed level: none. No independent review ran. The default `medium` review needs the user's go-ahead. Coverage gap: all of `mobile-app/`.

## Live check

Run on 2026-12-29: iPhone 15 Pro, iOS 17.5 simulator, Expo Go for SDK 56, Metro on port 8081, driven by two Maestro flows (journey and forced failure). Both passed. Screens checked by eye: week view, recipe list, failure banner. Two flaws were found and fixed: "Add to <day>" and "Nothing planned" had no top padding. The Metro server was stopped afterwards.

The simulator keeps its own stored plan, so it holds test meals (for example Pompoenrisotto met pecorino on Tue 5 Jan). One meal, Camembertkroketjes on Mon 28 Dec, was already there before the automated runs started. That data lives only in Expo Go on the simulator, not in the repository.

## Not done

- Hermes `Intl` Brussels date with the device time zone changed, a physical device, and Android.
- A visual comparison against `mockups/plan-my-week-screens.html` beyond a manual look.
- OKR tasks REQ-16 and REQ-17.
- `tickets.toml` was not changed: the ticket is not marked `built` until the live check and review are done.
