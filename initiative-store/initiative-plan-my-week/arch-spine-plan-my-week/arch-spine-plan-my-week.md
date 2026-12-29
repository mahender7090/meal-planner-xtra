---
title: "Architecture spine: Plan my week"
template: arch-spine
label: "Architecture Spine"
version: 1.0.0
category: delivery
description: "Initiative architecture spine: stack, service seams, AD-n invariants and contract index."
not_for: "Multi-initiative enterprise topology (`arch-enterprise`); one epic's concrete schema and API payloads (`arch-epic`); a single trade-off (`decision-record`)."
agents: [bmad-agent-architect]
facilitation_order: [context-and-inherited-invariants, coupling-radar, design-paradigm-and-boundaries, ai-and-probabilistic-boundaries, invariants-and-decisions, consistency-conventions, stack, structural-seed-and-operations, contract-index, capability-map, explicitly-deferred-decisions, open-questions]
guidance: C:/Users/rvn6tja/meal-planner-xtra/.claude/skills/bmod-method/doc-templates/guidance-method.md
rubric: C:/Users/rvn6tja/meal-planner-xtra/.claude/skills/bmod-method/doc-templates/rubric-architecture.md
status: final
sources:
  - ../initiative-plan-my-week.md
  - ../tickets/epic-plan-meals-on-a-week/epic-plan-meals-on-a-week.md
  - ../tickets/epic-change-my-plans/epic-change-my-plans.md
  - ../open-questions-by-role.md
  - ../../exercise/02-scope-and-requirements.md
  - ../../exercise/03-information-model.md
  - ../../exercise/04-business-rules.md
created: "2026-12-29"
updated: "2026-12-29"
view: offer
mode: freeform
---

# Architecture spine: Plan my week

## Table of Contents

- [Context and inherited invariants](#context-and-inherited-invariants)
- [Coupling radar](#coupling-radar)
- [Design paradigm and boundaries](#design-paradigm-and-boundaries)
- [Invariants and decisions](#invariants-and-decisions)
- [Consistency conventions](#consistency-conventions)
- [Stack](#stack)
- [Structural seed and operations](#structural-seed-and-operations)
- [Contract index](#contract-index)
- [Capability map](#capability-map)
- [Explicitly deferred decisions](#explicitly-deferred-decisions)
- [Open questions](#open-questions)

## Context and inherited invariants

Builds under [the initiative](../initiative-plan-my-week.md) and its two epics: [E01 plan meals on a week](../tickets/epic-plan-meals-on-a-week/epic-plan-meals-on-a-week.md) and [E02 change my plans](../tickets/epic-change-my-plans/epic-change-my-plans.md) (stubbed: designed later). Stakes: internal workshop exercise, one simulated customer, local only. A PRD run exists as an unadopted draft; this spine relies on the initiative and epic tickets.

**Stack decision (user, 2026-12-29):** React Native (React Native CLI, not Expo) mobile app, GraphQL BFF on Node.js, .NET backend. Developers build on their own machines with the SDKs installed. [ASSUMPTION: SDKs for Node and .NET are available on every developer machine.]

| Handle | ID | Bound or rule | Architecture impact |
| --- | --- | --- | --- |
| Customers plan three meals fast | OKR-1 | Good: at least 8 of 10 schedule three meals on different days within 3 minutes | No step may add noticeable wait; every call is local loopback |
| Customers find the plan again | OKR-2 | Good: at least 9 of 10 name a day's meal within 30 seconds | The plan must reload from durable storage on first open |
| Customers return next week | OKR-3 | Good: at least 4 of 10 plan the following week | Week stepping must work in both directions without hard-coded weeks |
| Week bounds | INV-1 | Monday to Sunday; date must lie in the week | Backend validates (AD-2, AD-6) |
| Catalogue only | INV-2 | Unknown recipe is not saved | Backend validates against the catalogue (AD-5) |
| Empty days valid | INV-3 | A day with no meal is valid | No row means an empty day; no placeholder rows (AD-4) |
| Own identity | INV-4 | Each planned meal has its own identity | Server-generated id (AD-4) |
| Honest saving | INV-5 | A failed save shows nothing and keeps the last saved plan | Commit before success (AD-3, AD-7) |
| Isolated change | INV-6 | Move or remove touches only that entry (E02) | Row-level change only; no plan-wide rewrite (AD-4) |
| Recipe by reference | INV-7 | Store only the recipe `@id`; read details each time | AD-5 |
| No duplicate on a day | INV-8 | Same recipe on the same date adds no second entry | Unique constraint (AD-4) |

The initiative leaves the UI and storage approach to the team ("Touch point: UI and local storage approach"). AD-1 and AD-3 settle it. The original brief preferred "no installs beyond the work laptop"; the three-tier stack is a deliberate exception (AD-9).

## Coupling radar

No parent `arch-enterprise` and no `Saved for this epic` notes exist. The signals shared by E01 and E02:

| Signal | Shared by | Settled in |
| --- | --- | --- |
| Saved planned meals (one store, two epics) | E01 writes, E02 changes | AD-3, AD-4 |
| Typed business outcomes (already planned, outside week, save failed) | E01, E02 | AD-7 |
| Date and ISO week model | E01, E02 | AD-6 |
| Recipe lookup by `@id` | E01, E02 | AD-5 |

No auth or session model, async queues, caching or audit rail is needed.

## Design paradigm and boundaries

Three tiers with strict dependency direction: the app speaks GraphQL to the BFF, the BFF speaks HTTP and JSON to the backend, and only the backend touches storage and the catalogue. Inside the backend: HTTP endpoints, then a domain layer holding the business rules, then storage and catalogue adapters.

```mermaid
flowchart LR
  APP["mobile-app<br/>React Native (CLI)"] -->|GraphQL| BFF["bff<br/>Node.js GraphQL"]
  BFF -->|HTTP JSON, OpenAPI| API["backend<br/>.NET API"]
  API --> DOM["Domain rules<br/>INV-1 to INV-8"]
  DOM --> DB[("SQLite file<br/>planned meals")]
  DOM --> CAT[["Recipe catalogue<br/>11 JSON-LD files, read-only"]]
```

| Core entity | Owner | Notes |
| --- | --- | --- |
| Planned meal | backend | Own id, date, recipe `@id`, customer id. Only durable state |
| Meal plan (one customer, one week) | backend, derived | Not stored; a query of planned meals by ISO week (AD-4) |
| Recipe | supplied fixture, read by backend | Never copied or edited (AD-5) |
| Customer | none | One constant simulated customer (AD-8) |

- **Auth, tenancy, audit:** none. Services bind to localhost only.
- **Telemetry:** OKR-1 and OKR-2 are measured by observing people, so no analytics pipeline is needed. Backend and BFF write one structured log line per request with a request id, to support test runs and debugging.

## Invariants and decisions

### AD-1 — Three tiers with fixed seams [ADOPTED]
- **Binds:** all
- **Prevents:** the app calling the backend directly; the BFF holding state or business rules; the backend returning UI-shaped data.
- **Rule:** The app shall call only the BFF over GraphQL. The BFF shall call only the backend over HTTP and JSON. Only the backend shall read or write storage and the catalogue.
- **Why:** User stack decision, 2026-12-29. The seams keep two builders from putting the same rule in two places.

### AD-2 — Backend enforces every invariant
- **Binds:** all
- **Prevents:** a rule enforced only in the app or the BFF; two layers disagreeing about a week or a duplicate.
- **Rule:** The backend shall decide INV-1, INV-2, INV-3, INV-4, INV-5, INV-7 and INV-8 (and INV-6 for E02). The BFF shall pass requests through and map results without adding rules. The app may check input for friendlier UX, but the backend result is the only truth.
- **Why:** One place to test the rules; any client sees the same outcome.

### AD-3 — SQLite file is the only durable store, commit before success
- **Binds:** all
- **Prevents:** device storage, in-memory state or a BFF cache as the source of truth; reporting success before commit.
- **Rule:** The backend shall store planned meals in one SQLite database file. The backend shall report a save as successful only after the transaction commits. IF a transaction fails, THEN the backend shall leave the stored plan unchanged. The file shall survive a restart of the app, the BFF and the backend.
- **Why:** INV-5 and E01-REQ-12. SQLite needs no database server, which keeps the local run simple. The user confirmed SQLite on 2026-12-29.

### AD-4 — Planned meal identity and the duplicate rule
- **Binds:** E01, E02
- **Prevents:** client-generated ids; a stored meal-plan row; two outcomes for the same input.
- **Rule:** The backend shall generate the id of each planned meal. The store shall hold a unique constraint over customer, date and recipe `@id`. WHEN a request names a customer, date and recipe that already exist, the backend shall add no row and shall return the already-planned outcome with the existing entry. The backend shall not store a meal-plan row; it shall build a week by querying planned meals whose date lies in the ISO week.
- **Why:** INV-4, INV-8, and ARCH-2. A repeated Save has the same input, so it gets the same outcome. The constraint also holds under two simultaneous requests.

### AD-5 — Recipe by reference, catalogue owned by the backend
- **Binds:** E01, E02
- **Prevents:** copying recipe fields into the plan; the app or BFF reading catalogue files; editing a fixture.
- **Rule:** The backend shall read `exercise/data/recipes/*.recipe.jsonld` (never `pending/`) read-only on each catalogue request and shall find recipes by `@id`. A planned meal shall store the recipe `@id` and nothing else about the recipe. WHEN a recipe is shown, the backend shall read its name, category, yield, ingredients and steps from the catalogue. The catalogue folder shall be a configuration setting that defaults to the repository's fixture folder.
- **Why:** INV-7, INV-2, E01-REQ-13 to 15. Pointing to the fixture avoids a second copy that can drift.

### AD-6 — Dates are calendar dates; weeks are ISO weeks
- **Binds:** E01, E02
- **Prevents:** time-of-day or time-zone values on a planned date; hard-coded weeks; week-number mistakes around New Year.
- **Rule:** Every layer shall carry a planned date as a calendar date in the form `YYYY-MM-DD` and a week as `YYYY-Www` per ISO 8601. The app (a React Native CLI project for Android and iOS) shall read "today" from the device clock in the Europe/Brussels time zone and shall send explicit dates and weeks. The backend shall not use its own clock to choose a week. The backend shall decide whether a date lies in a week using ISO week rules, so 1 to 3 January 2027 belong to 2026-W53.
- **Why:** INV-1, E01-REQ-01, E01-REQ-09, and the demo week of 4 January 2027 must not be hard-coded.

### AD-7 — Business outcomes are typed results, not errors
- **Binds:** E01, E02
- **Prevents:** a rejection shown as a generic failure; the app inferring "saved" from the absence of an error.
- **Rule:** The backend shall return a closed set of outcomes for a change: saved, already planned, date outside week, recipe not in catalogue, and save failed. The BFF shall expose these as a typed GraphQL result. WHEN the BFF cannot reach the backend or receives no outcome, the BFF shall return save failed. The app shall show a meal as saved only on the saved outcome. Message wording belongs to UX (UX-1).
- **Why:** INV-5, E01-REQ-08 to 11. GraphQL errors stay for unexpected faults.

### AD-8 — One simulated customer, no authentication
- **Binds:** all
- **Prevents:** login, token or tenant work; a customer id chosen by the app.
- **Rule:** The backend shall use one configured constant customer id for every request. The BFF and backend shall listen on localhost only.
- **Why:** The exercise lists real login and household sharing as non-goals.

### AD-9 — Local runtime, one folder per tier, tests next to code
- **Binds:** all
- **Prevents:** cloud services or containers as a requirement; code or tests inside `initiative-store/`; a tier that cannot start alone.
- **Rule:** Code shall live in `mobile-app/`, `bff/` and `backend/` at the repository root, with each tier's tests next to its code. Each tier shall start with one documented command and shall read its neighbour's address from configuration. No tier shall need a cloud account.
- **Why:** The brief asks for a solution that needs no installs beyond the work laptop; developers hold the Node and .NET SDKs, so the exception is limited to the SDKs. [ASSUMPTION]

### AD-10 — The backend owns the contract; the BFF follows it
- **Binds:** E01, E02
- **Prevents:** the BFF inventing fields; a hand-copied backend shape drifting from the real one.
- **Rule:** The backend shall publish an OpenAPI description of its HTTP API. The BFF shall build its client from that description and shall shape its GraphQL schema for the app's screens.
- **Why:** The only seam two teams can build against independently.

All ten decisions pass the numeric bounds: every call is loopback on one machine, so none adds a measurable delay against the 3-minute (OKR-1) and 30-second (OKR-2) limits.

## Consistency conventions

| Concern | Convention |
| --- | --- |
| Names | GraphQL types and fields in camelCase; HTTP JSON in camelCase; .NET types in PascalCase |
| IDs | Planned meal: server-generated GUID. Recipe: the catalogue `@id` string, unchanged |
| Dates and weeks | `YYYY-MM-DD` and `YYYY-Www` (AD-6) |
| Outcomes | The closed vocabulary of AD-7; no new outcome without a spine update |
| Errors | Business rejection: typed outcome. Unexpected fault: GraphQL error with a request id |
| Language | Screen text in English; recipe content exactly as in the catalogue (Dutch) |
| Mutation | A change is one request and one transaction; no partial plan writes |
| Logging | One structured line per request with a request id; no recipe bodies |
| Configuration | Ports, database path, catalogue path and customer id from configuration; no secrets exist |

## Stack

Versions marked "verified" were read from the npm registry or the Microsoft support page on 2026-12-29.

| Name | Version |
| --- | --- |
| React Native | 0.89.1 (verified), React Native CLI project (user decision, 2026-12-29), no Expo; needs Node ^22.13 or ^24.3 and React ^19.3 (verified) |
| React Native Community CLI | 21.1.2 (verified) |
| Android toolchain | Android Studio, JDK and an emulator or device (from memory) |
| iOS toolchain | A Mac with Xcode and CocoaPods; iOS cannot be built on Windows, so iOS work needs at least one Mac developer machine (from memory) |
| TypeScript | current stable, pinned at scaffold (not verified) |
| Node.js | 22.23.4 installed locally and satisfies React Native 0.89.1 (verified); pin the line at scaffold |
| graphql-yoga | 6.2.1; its peer range accepts `graphql` 16 or 17, so 17.2.0 works (verified) [ASSUMPTION: chosen over Apollo Server 6.0.1 as the lighter choice] |
| .NET and ASP.NET Core | .NET 10 LTS, supported until 14 November 2028 (verified) |
| SQLite access | `Microsoft.Data.Sqlite` for .NET, version pinned at scaffold (not verified) |

## Structural seed and operations

- **Environments:** local development only. No deployment, no backups, no SLOs, no metered cost. Production deployment is a stated non-goal.
- **Verification before demo:** each tier has automated tests (framework deferred). One end-to-end check covers save, full restart of all three tiers, and reload.

```
mobile-app/   React Native (CLI) app and its tests
bff/          GraphQL server and its tests
backend/      .NET API, domain rules, storage, catalogue loader, tests
```

```mermaid
erDiagram
  CUSTOMER ||--o{ PLANNED_MEAL : plans
  RECIPE ||--o{ PLANNED_MEAL : "is referenced by"
  PLANNED_MEAL {
    guid id
    string customerId
    date date
    string recipeId
  }
```

`CUSTOMER` is one configured constant, not a table. `RECIPE` is the catalogue, not a table. The meal plan is a query over `PLANNED_MEAL` (AD-4).

## Contract index

| Contract | Status | Owning epic | Canonical path |
| --- | --- | --- | --- |
| Backend HTTP API (OpenAPI) | Drafted | E01 | [contract.yaml](../tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/contract.yaml) |
| BFF GraphQL schema | Drafted | E01 | [epic design](../tickets/epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week/arch-epic-plan-meals-on-a-week.md#bff-graphql-schema) |
| Recipe catalogue (Schema.org Recipe JSON-LD) | Supplied, read-only | none | `../../exercise/data/recipes/` |
| Move and remove operations | Stubbed | E02 | not designed |

## Capability map

| Epic or capability | Where it lives | Governing decisions |
| --- | --- | --- |
| R1 week view, R3 return to the week (E01) | app week screen; BFF week query; backend week query | AD-3, AD-4, AD-6 |
| R2 browse and schedule (E01) | app recipe list and save; backend save with checks | AD-2, AD-4, AD-5, AD-7 |
| R5 open a planned meal (E01) | app meal detail; backend recipe read | AD-5 |
| R4 move or remove (E02, stubbed) | backend row-level change | AD-2, AD-4, AD-6, AD-7 |

## Explicitly deferred decisions

| Decision | Owner | Trigger to revisit |
| --- | --- | --- |
| GraphQL field shapes, backend endpoints and payloads | E01 `arch-epic` | Settled in the epic design (AD-11 to AD-17) |
| Navigation and app screen state | `bmad-agent-dev` | App scaffold |
| Ports, start commands, configuration names | `bmad-agent-dev` | App scaffold |
| Move and remove behavior, row-level change inside a transaction | E02 | E01 verified |
| Wording and placement of messages; remove confirmation | UX (Sally), E01 and E02 | UX work starts |

## Open questions

None. A Mac with Xcode is available for iOS builds (user, 2026-12-29).
