---
workflowStatus: 'completed'
totalSteps: 5
stepsCompleted: ['step-01-detect-mode', 'step-02-load-context', 'step-03-risk-and-testability', 'step-04-coverage-plan', 'step-05-generate-output']
lastStep: 'step-05-generate-output'
nextStep: ''
lastSaved: '2026-12-29'
inputDocuments:
  - initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md
  - initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/tickets/tickets.toml
  - initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/tickets/story-build-the-week-and-schedule-a-meal-1-result.md
  - initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/tickets/story-return-to-the-plan-and-inspect-it-result.md
  - initiative-store/initiative-meal-planner/prd-meal-planner/prd-meal-planner.md
  - initiative-store/initiative-meal-planner/arch-spine-meal-planner/arch-spine-meal-planner.md
  - backend/src/api/routes.test.ts
  - backend/src/domain/plan.test.ts
  - backend/src/domain/week.test.ts
  - bff/src/app.test.ts
  - mobile-app/__tests__/App.test.tsx
  - mobile-app/__tests__/api.test.ts
  - mobile-app/__tests__/dates.test.ts
  - knowledge: risk-governance.md, probability-impact.md, test-levels-framework.md, test-priorities-matrix.md
---

# Test Design: Epic 1 - Weekly Planner

**Date:** 2026-12-29
**Author:** Naresh (QA, team unkbuut)
**Status:** Draft

---

## Executive Summary

**Scope:** Epic-level test design for Epic 1 (`epic-weekly-planner`): story 1 "Build the week and schedule a meal" and story 2 "Return to the plan and inspect it". Both stories have status `built`. This plan therefore targets what the 52 existing automated tests do not prove, and does not rebuild them.

**Basis:** Branch `feature/unkbuut/rahul-vivaramneni` at `07c564f`. The existing-test counts below come from reading the test files (backend 23, BFF 8, mobile 21). Those tests were not executed for this plan; the pass results come from the two story result files.

**Risk Summary:**

- Total risks identified: 7
- High-priority risks (≥6): 3 (R-001, R-002, R-004)
- Critical categories: TECH (R-001, R-002, R-005), BUS (R-003, R-006, R-007), DATA (R-004)

**Coverage Summary:**

- P0 scenarios: 9 (~16–24 hours)
- P1 scenarios: 25 (~20–32 hours)
- P2/P3 scenarios: 22 (~9–17 hours)
- **Total effort**: ~45–73 hours (~6–9 days). Roughly half of the P0/P1 scenarios already exist as automated tests, so the effort for those is review and extension.

---

## Not in Scope

| Item | Reasoning | Mitigation |
| ---- | --------- | ---------- |
| **Move and remove a planned meal (E02, CAP-5, INV-6)** | Owned by `epic-change-your-plans`; epic boundaries list it as a non-goal | Planned in a separate epic-level test design for epic 2 |
| **OKR-3 two-week pilot** | The epic says OKR-3 is "not measured by this build" and supplies only the baseline loop | Baseline loop is covered by R-004 scenarios; pilot is a product activity |
| **Load and performance testing** | The sources give no latency or throughput threshold; the spine states 11 in-memory recipes and a local SQLite file clear the OKR time limits | Recorded as UNKNOWN under NFR Planning; revisit if a threshold is set |
| **Security testing (authentication, tenancy)** | AD-8: one simulated customer, no login, no secrets | Regression assertion only: the BFF sends no customer identifier |
| **Consumer-driven contract testing (Pact)** | No Pact artifacts, dependencies or broker configuration exist in the repository, and nobody requested it | Contract coverage handled by the R-001 API scenarios against the GraphQL schema |
| **Browser (Playwright) testing** | The screen is a React Native app (`mobile-app/`) and serves no web page (AD-3) | Device-level E2E is planned under R-004 |

---

## Risk Assessment

Every risk below comes from an explicit gap statement in the epic, the story result files or the architecture spine. No risk was added from general experience. Cosmetic items the story reviewers rejected (hard-coded category chips, "today" outline not refreshing after midnight, category filter reset on tab change) are recorded as assumptions, not risks.

### High-Priority Risks (Score ≥6)

| Risk ID | Category | Description | Probability | Impact | Score | Mitigation | Owner | Timeline |
| ------- | -------- | ----------- | ----------- | ------ | ----- | ---------- | ----- | -------- |
| R-001 | TECH | Contracts not written. The epic says the backend (`/v1`) and BFF (`/api`) contracts are not written and the spine's Contract index says "Not written". Story 1 rulings: the BFF exposes GraphQL (`bff/src/schema.graphql`), not REST `/api`, and `mobile-app/` is bare React Native CLI, not Expo. AD-1, AD-3, AD-9 and "API style" still say REST and Expo. Testers and the next epic build against a contract that does not match the code. | 3 | 2 | 6 | Architect records the GraphQL and bare React Native decisions in the spine and writes the contracts. QA writes the schema-level API tests (P1) against the built schema and treats it as the contract until then. | Architect (Mahesh) | Before E02 design starts |
| R-002 | TECH | `better-sqlite3` 13.2.0 segfaults on Node 22.12.0, also when built from source. The spine pins Node 22.23.4, which "was not tested here"; backend and BFF were run on Node 24.22.0 (`.node-version`). A team laptop on the spine's pinned version may crash the backend at start, so no plan can be saved or shown. | 2 | 3 | 6 | Architect updates the pinned Node version in the spine. QA adds an integration test that opens the database file, writes and reads a planned meal, and reopens the file, run on the Node version in `.node-version`. | Architect (Mahesh), QA | Before the next team laptop install |
| R-004 | DATA | Story verify line NOT VERIFIED "as one tapped-through flow on the simulator" and "as a physical quit and relaunch of the app". Jest and curl cover the data path in parts. Nothing shows that scheduling, a failed save, a full quit and relaunch and recipe detail work together on a running app. A false save or a lost meal breaks the zero save-error counter-metric, and E01 offers no remove action as a workaround. | 2 | 3 | 6 | QA runs the journey on a running build (simulator first, then device) and automates it once a device-level tool is chosen (deferred in the spine until "the team asks"). | QA (Naresh), Dev (Mahimood Pasha) | Before E01 sign-off |

### Medium-Priority Risks (Score 3-4)

| Risk ID | Category | Description | Probability | Impact | Score | Mitigation | Owner |
| ------- | -------- | ----------- | ----------- | ------ | ----- | ---------- | ----- |
| R-003 | BUS | OKR-1 NOT VERIFIED and OKR-2 NOT VERIFIED. Both need a moderated task with participants: OKR-1 is 3 meals on different days within 3 minutes, unaided; OKR-2 is finding a specified day's meal within 30 seconds after reopening. Without the sessions, speed targets stay unmeasured while the build is declared done. | 2 | 2 | 4 | PO schedules the moderated tasks; QA prepares the task script and the timing sheet. | PO (Rahul), QA |
| R-005 | TECH | Android build and run, a physical device, and the Android emulator address `10.0.2.2` are NOT VERIFIED. Only iOS (iPhone 16 simulator) was built and launched. AD-9 depends on a different base URL per platform, so an Android or device run may not reach the BFF. | 2 | 2 | 4 | QA runs the same journey on the Android emulator and one physical device with the address from `EXPO_PUBLIC_API_URL` or its bare-RN equivalent. | QA, Dev |
| R-006 | BUS | Screen-reader behaviour NOT VERIFIED. No accessibility threshold appears in the sources, so the expected behaviour is UNKNOWN. A customer using a screen reader may be unable to schedule a meal or read the week. | 2 | 2 | 4 | QA runs a manual VoiceOver pass on the core flow and records findings; PO states the accessibility expectation. | QA, PO |

### Low-Priority Risks (Score 1-2)

| Risk ID | Category | Description | Probability | Impact | Score | Action |
| ------- | -------- | ----------- | ----------- | ------ | ----- | ------ |
| R-007 | BUS | Date chip styling against `EXPERIENCE.md` NOT VERIFIED (story 2). Both story reviewers also did not read `DESIGN.md` or `EXPERIENCE.md` in full. The screen may differ from the approved design. | 2 | 1 | 2 | Document; one component check on the "Planned for <day>" chip |

### Risk Category Legend

- **TECH**: Technical/Architecture (flaws, integration, scalability)
- **SEC**: Security (access controls, auth, data exposure)
- **PERF**: Performance (SLA violations, degradation, resource limits)
- **DATA**: Data Integrity (loss, corruption, inconsistency)
- **BUS**: Business Impact (UX harm, logic errors, revenue)
- **OPS**: Operations (deployment, config, monitoring)

---

## NFR Planning

**Purpose:** Capture epic-specific NFR thresholds, planned validation, and evidence expected for later `nfr-assess`. This is not a final evidence audit.

| NFR Category | Requirement / Threshold | Risk Link | Planned Validation | Evidence Needed |
| ------------ | ----------------------- | --------- | ------------------ | --------------- |
| Reliability | Save-error counter-metric: 0 meals lost or falsely shown as saved (PRD); each failed write leaves the plan intact (AD-10) | R-004 | Device-level journey including a stopped backend; component tests for failed save | Test report; backend log line per write attempt |
| Reliability | One planned meal per schedule action, even when the request is retried (E01-REQ-07) | - | API tests with a repeated idempotency key | API test report |
| Performance | OKR-1: 3 meals on different days within 3 minutes, unaided (Passable 6/10, Good 8/10); OKR-2: day's meal found within 30 seconds (Passable 7/10, Good 9/10) | R-003 | Moderated first-use and retrieval tasks | Session timing sheets and completion counts |
| Accessibility | UNKNOWN | R-006 | Manual VoiceOver pass | Findings list |
| Maintainability | Tests sit beside the code they cover (AGENTS.md, spine conventions) | - | Review of test file locations | None beyond repository layout |
| Security | None stated: no login, one simulated customer (AD-8) | - | Regression assertion that the BFF sends no customer identifier | API test report |

**Unknown thresholds:** Response-time budget for any endpoint; accessibility standard and target; supported iOS and Android versions; acceptable startup time after a full restart.

---

## Entry Criteria

- [ ] Requirements and assumptions agreed upon by QA, Dev, PM
- [ ] Test environment provisioned and accessible
- [ ] Test data available or factories ready
- [ ] Feature deployed to test environment
- [ ] Backend and BFF run on the Node version in `.node-version` (24.22.0)
- [ ] The iOS simulator build launches; Android emulator and one physical device are available for R-005
- [ ] Architect confirms the current API contract (GraphQL schema) as the test basis (R-001)
- [ ] Participants and a moderator are booked for the OKR sessions (R-003)

## Exit Criteria

- [ ] All P0 tests passing
- [ ] All P1 tests passing (or failures triaged)
- [ ] No open high-priority / high-severity bugs
- [ ] Test coverage agreed as sufficient
- [ ] R-001, R-002 and R-004 mitigations complete
- [ ] OKR-1 and OKR-2 sessions run, or the PO waives them in writing

## Project Team

| Name | Role | Testing Responsibilities |
| ---- | ---- | ------------------------ |
| Naresh | QA | Test design, device-level journey, manual passes |
| Mahimood Pasha | Developer | Fixes, component and API test upkeep |
| Mahesh | Architect | Spine and contract updates (R-001, R-002) |
| Rahul Vivaramneni | Product Owner | OKR sessions, accessibility expectation, sign-off |

---

## Test Coverage Plan

Existing automated tests (read, not run): backend `routes.test.ts` 9, `plan.test.ts` 9, `week.test.ts` 5; BFF `app.test.ts` 8; mobile `App.test.tsx` 16, `api.test.ts` 3, `dates.test.ts` 2. Rows marked "exists" are already partly or fully covered; the plan keeps them so gaps stay visible.

### P0 (Critical)

**Criteria**: Critical business, security, data-integrity, or compliance impact with no safe workaround. Risk score is supporting evidence and is not a required condition.

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
| ----------- | ---------- | --------- | ---------- | ----- | ----- |
| Whole journey on a running app: schedule, retry, restart, detail (E01-REQ-04, REQ-11, REQ-12, REQ-13; INV-5) | E2E | R-004 | 5 | QA | Mechanism: the journey is verified only in parts. Boundary: mobile app, BFF and backend, plus a full app quit. Level: E2E. Scenarios: (1) schedule a recipe on Monday and see the card; (2) schedule the same recipe again the same day and see two cards; (3) stop the backend, tap Add, see the message and no card; (4) fully quit and relaunch, find the meal on the same day; (5) open the planned meal and see live recipe detail. Failure consequence: a false save or lost meal breaks the zero save-error counter-metric; E02 is not built, so the customer cannot remove a wrong meal. No safe workaround. |
| Failed save never shown as saved (E01-REQ-11, INV-5) | Component | - | 4 | DEV | Exists in `App.test.tsx`. Scenarios: failed save keeps the sheet open and shows no card; week load failure shows Retry and nothing planned; failed week step recovers with Retry; a new key is used after a failed save and a changed day. Run against the fake BFF in `mobile-app/test-utils/fakeBff.ts`. |

**Total P0**: 9 tests, ~16–24 hours

### P1 (High)

**Criteria**: Core, frequent, or complex behavior with material user reach and a limited workaround. Risk score is supporting evidence and is not a required condition.

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
| ----------- | ---------- | --------- | ---------- | ----- | ----- |
| BFF GraphQL schema and error pass-through vs the spine's stated contract | API | R-001 | 6 | QA | Mechanism: code and spine disagree (GraphQL vs REST). Boundary: the HTTP contract of the BFF. Level: API. Scenarios: schema queries `week`, `weekContaining`, `recipes`, `recipe(id)`; mutation `addPlannedMeal` forwards the idempotency key unchanged; backend rejection reaches the screen with code and message unchanged (AD-10). Partly exists in `bff/src/app.test.ts`. Workaround exists (read the result files), so P1. |
| Backend opens the SQLite file on the pinned Node version | Integration | R-002 | 3 | QA | Mechanism: native addon crash on some Node versions. Boundary: backend to the owned SQLite file. Level: Integration. Scenarios: create and open the database file; write and read a planned meal; reopen the file and read the meal. Run on 24.22.0 and, once decided, on the spine's pinned version. Workaround: use Node 24.22.0, so P1. |
| Week math across 2026-W53 and 2027-W01 (E01-REQ-02, INV-1) | Unit | - | 6 | DEV | Exists in `week.test.ts` (5) and `plan.test.ts`. Scenarios: 3 Jan 2027 is in 2026-W53; 4 Jan 2027 is in 2027-W01; 2025-12-29; first and last day of the week accepted; 4 Jan and 27 Dec rejected from 2026-W53; bad date rejected. |
| Reject out-of-week date and unknown recipe (E01-REQ-09, REQ-10; INV-1, INV-2) | API | - | 3 | DEV | Exists in `routes.test.ts` and `plan.test.ts`. 422 `DATE_OUTSIDE_WEEK`, 422 `RECIPE_NOT_FOUND`, nothing stored. |
| Idempotent save per action (E01-REQ-07, REQ-08) | API | - | 4 | DEV | Exists. Same key and same content returns 200 with the same id; same key with different content returns 409 `IDEMPOTENCY_KEY_REUSED`; missing key rejected; a new action creates a new meal. |
| Independent identity and multiple meals per day (E01-REQ-05, REQ-06; INV-4) | Unit | - | 3 | DEV | Partly exists in `plan.test.ts:31`: same recipe twice on one date gives two ids. NOT covered yet (found by the trace run): a day holding three different recipes, for example the Sunday 3 Jan 2027 three-course dinner from the epic's worked example. |

**Total P1**: 25 tests, ~20–32 hours

### P2 (Medium)

**Criteria**: Secondary behavior with narrower user reach and an acceptable workaround. Risk score is supporting evidence and is not a required condition.

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
| ----------- | ---------- | --------- | ---------- | ----- | ----- |
| OKR-1 and OKR-2 moderated tasks | E2E | R-003 | 2 | PO | Mechanism: speed targets unmeasured. Boundary: user journey on a device with real participants. Level: E2E. Scenarios: one first-use session (3 meals, 3 minutes, unaided) and one retrieval session (30 seconds after reopening). Manual, scored by completion count against Passable 6/10 and 7/10. Bounded degradation: the build works without the targets, so P2. |
| Same journey on Android emulator and a physical device | E2E | R-005 | 4 | QA | Mechanism: platform-specific base URL (AD-9). Boundary: app to BFF across the network from each platform. Level: E2E. Scenarios: week loads on the Android emulator via `10.0.2.2`; schedule and restart persistence on the emulator; week loads on a physical device on the same network; schedule on the device. iOS already works, so affected users are a subset. |
| Screen-reader pass on the core flow | E2E | R-006 | 3 | QA | Mechanism: unverified assistive behaviour. Boundary: real device with VoiceOver. Level: E2E. Scenarios: read the week; schedule a recipe; read a failure message. Expected behaviour UNKNOWN until the PO states it. |
| Browse the catalogue (E01-REQ-03) | API | - | 4 | DEV | Exists. Exactly 11 recipes, `data/pending/` excluded, detail has name, category, yield, ingredients and steps; category chip filters the list. |
| Empty days are valid (INV-3) | Component | - | 2 | DEV | Exists. Seven "Nothing planned" rows; tapping an empty day preselects it. |
| Recipe left the catalogue (E01-REQ-13) | Component | - | 2 | DEV | Exists. "This recipe isn't available" with Back; backend 404 envelope. |

**Total P2**: 17 tests, ~8–14 hours

### P3 (Low)

**Criteria**: Rare, cosmetic, or experimental behavior with minimal impact and an easy workaround. Risk score is supporting evidence and is not a required condition.

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
| ----------- | ---------- | --------- | ---------- | ----- | ----- |
| "Planned for <day>" chip and screens against `EXPERIENCE.md` / `DESIGN.md` | Component | R-007 | 3 | QA | Mechanism: design conformance unchecked. Boundary: one rendered unit per screen. Level: Component. Scenarios: chip text and placement; "Add to day" hidden on detail from a planned meal; toast text "Added to Monday 28 Dec". Cosmetic, easy workaround. |
| Hard-coded category chips | Unit | - | 2 | DEV | Review-rejected item kept as a low-priority check against the 11-recipe catalogue categories. |

**Total P3**: 5 tests, ~1–3 hours

---

## Execution Strategy

**Philosophy:** Run every functional scenario in pull requests while the suite stays under 15 minutes. Defer only work with material infrastructure or duration cost. P0 through P3 are priority and are not execution timing; this section decides when tests run and the coverage plan above decides what they are.

- **Pull request:** all Unit, API, Integration and Component scenarios: backend and BFF with Node's built-in test runner, mobile with Jest (`@react-native/jest-preset` in `mobile-app/jest.config.js`; the spine names `jest-expo`, which follows from the same Expo-to-bare-React-Native drift as R-001). The existing 52 tests are expected to run well inside 15 minutes.
- **Nightly:** the device-level journey for R-004 on the iOS simulator, once automated (tool choice open: Maestro or Detox, deferred in the spine).
- **Weekly or per release candidate:** Android emulator and physical device run (R-005), screen-reader pass (R-006), OKR sessions (R-003, manual).

Do not re-list the individual tests here. They are already in the coverage plan.

---

## Resource Estimates

### Test Development Effort

| Priority | Count | Hours/Test | Total Hours | Notes |
| -------- | ----- | ---------- | ----------- | ----- |
| P0 | 9 | ~1.8–2.7 | ~16–24 | Device-level setup; component tests already exist |
| P1 | 25 | ~0.8–1.3 | ~20–32 | Most already exist; new work is R-001 and R-002 |
| P2 | 17 | ~0.5–0.8 | ~8–14 | Manual sessions dominate |
| P3 | 5 | ~0.2–0.6 | ~1–3 | Exploratory |
| **Total** | **56** | **-** | **~45–73** | **~6–9 days** |

### Prerequisites

**Test Data:**

- The 11 bundled recipes in `initiative-store/exercise/data/recipes/`, with fixed `@id` values such as `urn:xtra:mealplanner:fixture:libelle-lekker-1991`
- Fake BFF (`mobile-app/test-utils/fakeBff.ts`) for component tests
- A fresh temporary SQLite file per backend run, deleted afterwards (spine "Reset")

**Tooling:**

- Node's built-in test runner for `backend/` and `bff/`
- Jest for `mobile-app/`
- A device-level tool (Maestro or Detox) once the team chooses one. `tea_use_playwright_utils` and `tea_use_pactjs_utils` are set to `true` in config, but neither applies to this React Native stack; set them to `false` if they cause noise in later workflows.

**Environment:**

- Node 24.22.0 for backend and BFF
- iOS simulator (iPhone 16 was used), Android emulator, one physical device
- Backend on port 3001, BFF on port 3000

---

## Quality Gate Criteria

### Pass/Fail Thresholds

- **P0 pass rate**: 100% (no exceptions)
- **P1 pass rate**: ≥95% (waivers required for failures)
- **P2/P3 pass rate**: ≥90% (informational)
- **High-risk mitigations**: 100% complete or approved waivers

### Coverage Targets

- **Critical paths**: ≥80%
- **Security scenarios**: 100% (one regression assertion only)
- **Business logic**: ≥70%
- **Edge cases**: ≥50%

### Non-Negotiable Requirements

- [ ] All P0 tests pass
- [ ] No high-risk (≥6) items unmitigated
- [ ] Zero meals lost or falsely shown as saved in every run
- [ ] Planned NFR evidence exists or `nfr-assess` has documented CONCERNS/waivers

---

## Mitigation Plans

### R-001: Contracts not written; GraphQL and bare React Native undocumented in the spine (Score: 6)

**Mitigation Strategy:** Architect records the GraphQL BFF and bare React Native decisions in the spine and writes the `/v1` and GraphQL contracts. QA writes schema-level tests against the built schema meanwhile.
**Owner:** Architect (Mahesh)
**Timeline:** Before E02 design starts
**Status:** Planned
**Verification:** Spine Contract index no longer says "Not written"; the API scenarios pass against the documented schema.

### R-002: better-sqlite3 segfault on Node 22.12.0 (Score: 6)

**Mitigation Strategy:** Update the spine's pinned Node version to one that was tested; add the Integration scenarios and run them on `.node-version`.
**Owner:** Architect (Mahesh), QA
**Timeline:** Before the next team laptop install
**Status:** Planned
**Verification:** Database open, write, read and reopen scenarios pass on the pinned version on a clean laptop.

### R-004: Journey not run as one flow on a running app (Score: 6)

**Mitigation Strategy:** Run the five E2E scenarios by hand on the simulator, then on a device; automate once a device-level tool is chosen.
**Owner:** QA (Naresh), Dev (Mahimood Pasha)
**Timeline:** Before E01 sign-off
**Status:** Planned
**Verification:** All five scenarios pass; the backend log shows one line per write attempt matching what the screen showed.

---

## Assumptions and Dependencies

### Assumptions

1. Pass counts for the existing tests (backend 23, BFF 8, mobile 21) are taken from the story result files; this plan counted the tests but did not run them.
2. The built GraphQL BFF is the intended contract until the Architect says otherwise (R-001).
3. The cosmetic items the story reviewers rejected stay out of the risk register: "today" outline not refreshing after midnight, category filter reset on tab change.
4. The epic's open question about `npx expo start` on team laptops is superseded by the bare React Native decision; the same question now applies to Xcode and Android Studio installs.

### Dependencies

1. Architect updates the spine and contracts - required before E02 test design.
2. PO provides participants for the OKR sessions - required before E01 sign-off.
3. Team chooses a device-level test tool (Maestro or Detox) - required before R-004 can run unattended.

### Risks to Plan

- **Risk**: The epic file still lists the backend and BFF contracts as unknown, while code exists.
  - **Impact**: The plan may read an out-of-date `unknown` field; any scenario tied to REST `/api` is wrong.
  - **Contingency**: Use the GraphQL schema in `bff/src/schema.graphql` as the source and re-run this design after the Architect updates the spine.

---

## Follow-on Workflows (Manual)

- Run `/bmad-tea-automate` in expand mode to add the missing Integration and API scenarios (R-001, R-002).
- Run `/bmad-tea-framework` if the team wants a device-level tool (Maestro or Detox) for R-004.
- Run `/bmad-tea-trace` after the new scenarios exist to produce the requirements-to-tests matrix.

---

## Approval

**Test Design Approved By:**

- [ ] Product Manager: ______ Date: ______
- [ ] Tech Lead: ______ Date: ______
- [ ] QA Lead: ______ Date: ______

**Comments:**

---

## Interworking & Regression

| Service/Component | Impact | Regression Scope |
| ----------------- | ------ | ---------------- |
| **backend/** (`/v1`, SQLite, catalogue) | Owns every business rule; R-002 | `routes.test.ts`, `plan.test.ts`, `week.test.ts` |
| **bff/** (GraphQL `/api/graphql`) | Contract under R-001; error pass-through | `app.test.ts` |
| **mobile-app/** (React Native) | Journey under R-004, R-005, R-006 | `App.test.tsx`, `api.test.ts`, `dates.test.ts` |
| **Epic 2 (Change Your Plans)** | Depends on planned-meal identity (INV-4) and a verified E01 (R1-R3, R5) | The Independent identity and Week math rows must pass before E02 starts |

---

## Appendix

### Knowledge Base References

- `risk-governance.md` - Risk classification framework
- `probability-impact.md` - Risk scoring methodology
- `test-levels-framework.md` - Test level selection
- `test-priorities-matrix.md` - P0-P3 prioritization

### Related Documents

- PRD: `initiative-store/initiative-meal-planner/prd-meal-planner/prd-meal-planner.md`
- Epic: `initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/epic-weekly-planner.md`
- Architecture: `initiative-store/initiative-meal-planner/arch-spine-meal-planner/arch-spine-meal-planner.md`
- Story results: `initiative-store/initiative-meal-planner/tickets/epic-weekly-planner/tickets/`

---

**Generated by**: BMad TEA Agent - Test Architect Module
**Workflow**: `bmad-tea-test-design`
**Version**: 4.0 (BMad v6)
