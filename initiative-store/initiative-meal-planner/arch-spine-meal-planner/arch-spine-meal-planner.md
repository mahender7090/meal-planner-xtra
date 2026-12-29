---
title: "Plan My Week — Meal Planner: Architecture Spine"
template: arch-spine
version: 1.0.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
sources:
  - ../prd-meal-planner/prd-meal-planner.md
  - ../../exercise/02-scope-and-requirements.md
  - ../../exercise/03-information-model.md
  - ../../exercise/04-business-rules.md
  - ../../exercise/data/README.md
  - ../../../AGENTS.md
---

# Plan My Week — Meal Planner: Architecture Spine

## Table of Contents

- [Context and inherited invariants](#context-and-inherited-invariants): what the PRD already fixes
- [Coupling radar](#coupling-radar): what both epics must agree on
- [Design paradigm and boundaries](#design-paradigm-and-boundaries): two components, who owns what
- [Invariants and decisions](#invariants-and-decisions): AD-1 to AD-10
- [Consistency conventions](#consistency-conventions): names, dates, errors, tests
- [Stack](#stack): pinned versions
- [Structural seed and operations](#structural-seed-and-operations): how it runs, folders, entities
- [Contract index](#contract-index): the one shared contract
- [Capability map](#capability-map): capability to module
- [Explicitly deferred decisions](#explicitly-deferred-decisions): what waits for each epic's design
- [Open questions](#open-questions): OQ-7 to OQ-10

## Context and inherited invariants

This spine is the build contract for the two epics in the [PRD](../prd-meal-planner/prd-meal-planner.md): Weekly Planner (E01) and Change Your Plans (E02). The initiative has no ticket file on the team branch yet; the PRD is the driving document. The product is greenfield: the repository holds no application code.

Inherited from the PRD, cited by handle and id and not restated:

| What | Ids | Bound that the architecture must clear |
| --- | --- | --- |
| First-use scheduling | OKR-1 | Passable 6/10, Good 8/10: three meals on different days within 3 minutes, unaided |
| Retrieval | OKR-2 | Passable 7/10, Good 9/10: find a day's meal within 30 seconds after reopening |
| Repeat planning | OKR-3 | Passable 2/10, Good 4/10 over a two-week pilot; not measured by this build |
| Counter-metric | Save-error rate | 0 meals lost or falsely shown as saved |
| Week boundary, catalogue-only reference, empty days, independent identity, no false saves, isolated edits | INV-1 to INV-6 | Binary; every epic inherits them |
| Shared nouns | Meal plan, Planned meal, Recipe | Mealplanner holds plans and planned meals; the bundled catalogue holds recipes |
| Seam | Recipe catalogue, `initiative-store/exercise/data/recipes/*.recipe.jsonld` | Read-only; looked up by `@id` at display time; `data/pending/` excluded |

Repository rules from [AGENTS.md](../../../AGENTS.md): code and tests live in the component folders `bff/`, `backend/` and `mobile-app/` at the repository root, with tests next to the code they cover.

## Coupling radar

Swept from the PRD's `Saved for this epic` notes. Each signal below reaches both epics, or both components, and is settled by the decision named.

| Signal | Why it is cross-cutting | Settled by |
| --- | --- | --- |
| ISO year-week math, including 2026-W53 | The screen and the server both handle weeks; E02 moves meals between dates | AD-6 |
| "Today" is the device clock in Europe/Brussels | The device is the browser; the server validates dates | AD-6 |
| Restart means a full quit and reopen at the same address | Fixes where the record lives and how the app is served | AD-4, AD-9 |
| Planned-meal identity (INV-4), needed by E02 | E01 creates the identity that E02 moves and removes | AD-7 |
| Recipe detail is read live by `@id`, never copied | Storage and screen could each keep a copy | AD-5 |
| Locked-down laptop, prefer no installs | The chosen stack needs `npm install` | AD-1, AD-2, OQ-7 |
| Screen text English, recipe content Dutch as in the catalogue | Every screen | Conventions |
| The analyst's answers on several meals per day, same recipe twice, double Save (PRD OQ-1 to OQ-4) | They decide the create contract and a possible uniqueness rule | Deferred to E01's design |

## Design paradigm and boundaries

A client-server web application in two components. The server is a layered monolith: HTTP routes call domain rules, and domain rules call storage and the catalogue. The screen is a single-page application that talks only to the server's HTTP API.

| Component | Folder | Owns | Must not |
| --- | --- | --- | --- |
| Screen | `mobile-app/` | Rendering the week, the recipe browser, recipe detail, messages; reading today's date | Read recipe files; compute week membership; hold the plan as its record |
| Server | `backend/` | The HTTP API, every business rule (INV-1 to INV-6), week math, the plan store, the recipe catalogue reader | Call any outside network address; write to the catalogue files |

```mermaid
flowchart LR
    UI["mobile-app/ (React SPA)"] -->|"HTTP /api"| API["backend/ api (Express routes)"]
    API --> DOM["backend/ domain (rules, week math)"]
    DOM --> STO["backend/ storage (SQLite file)"]
    DOM --> CAT["backend/ catalogue (reads recipe files)"]
    CAT -.->|read only| FIX[("exercise/data/recipes")]
```

Dependencies point one way, left to right. The domain layer imports no Express type and no SQL, so a rule is testable without a server or a database.

**Auth, tenancy, audit.** None. One simulated customer, held as a constant in server configuration (AD-8).

**Telemetry.** The OKRs are measured by moderated tasks, not by the product. The server logs one line per save, move or remove attempt with its outcome, so the save-error counter-metric can be counted after a session.

## AI and probabilistic boundaries

<!-- settled out: the Meal Planner has no LLM, retrieval or other probabilistic component; generated meal plans and recommendations are out of scope in the PRD. -->

## Invariants and decisions
<!-- open -->

Every decision below clears the OKR bounds: with 11 recipes held in memory and a local SQLite file, each request completes far inside the 3-minute (OKR-1) and 30-second (OKR-2) task limits, so no decision trades against them.

### AD-1 — Framework stack

- **Binds:** all
- **Prevents:** components built on incompatible tools.
- **Rule:** The screen is React with Vite. The server is Express with TypeScript. Storage is SQLite. Versions are pinned in [Stack](#stack).
- **Why:** Chosen by the architect on 2026-12-29 for the structure it gives a product that grows, over a zero-install Node option and a browser-only option. The cost accepted: `npm install` must work on each laptop (OQ-7).

### AD-2 — SQLite through Node's built-in module

- **Binds:** all
- **Prevents:** a native database addon that a locked-down laptop cannot download or compile.
- **Rule:** The server reaches SQLite only through `node:sqlite`. The server adds no SQLite package from npm.
- **Why:** `better-sqlite3` needs a prebuilt binary download or a C++ toolchain. `node:sqlite` ships inside Node 22 and was tested on this workstation. Cost: Node 22 prints an experimental-feature warning at start. [ASSUMPTION: Winston's lean; the architect has not confirmed it (OQ-8).]

### AD-3 — Two components, no BFF

- **Binds:** all
- **Prevents:** a third tier with nothing to translate.
- **Rule:** Code lives in `backend/` and `mobile-app/`. The team does not create `bff/`. `mobile-app/` holds a mobile-first web application, not a native app.
- **Why:** One screen and one API need no intermediary. [ASSUMPTION: Winston's lean; the architect has not confirmed it (OQ-9).]

### AD-4 — The server is the system of record

- **Binds:** all
- **Prevents:** a plan that lives in one browser profile, and a screen that shows a meal the server never stored.
- **Rule:** The server stores every plan and planned meal in one SQLite file. The screen keeps no plan in `localStorage` or any other browser store. The screen shows a planned meal as saved only after the server confirms the write (INV-5); the screen applies no optimistic update.

### AD-5 — The plan stores a recipe reference only

- **Binds:** all
- **Prevents:** recipe content copied into the plan, and two readers of the recipe files.
- **Rule:** A planned meal stores the recipe `@id` and no other recipe field. The database has no recipe table. The server's catalogue module loads `*.recipe.jsonld` from the recipes folder at start, read-only, and is the only code that reads those files. The server resolves recipe detail from the catalogue at the moment of each request.
- **Why:** PRD recipe detail lookup (CAP-4) and the brief's "storing is not showing".

### AD-6 — One implementation of dates and weeks

- **Binds:** all
- **Prevents:** two builders computing ISO weeks differently, most visibly at 2026-W53.
- **Rule:** A date is a calendar date string `YYYY-MM-DD` with no time and no zone. A week is an ISO year-week string `YYYY-Www`. One server module owns the conversion between them and the Monday-to-Sunday range. For a requested week the API returns that week's seven dates and the previous and next week keys; the screen renders them and computes none. The screen's only date logic is reading today's calendar date in the `Europe/Brussels` time zone and asking the server for the week that contains it.
- **Why:** PRD week boundary (INV-1); the demo week is reached by stepping, never hard-coded.

### AD-7 — Planned-meal identity is server-generated and opaque

- **Binds:** all
- **Prevents:** an identity derived from date and recipe, which would break independent identity (INV-4) and E02's move.
- **Rule:** The server assigns each planned meal a random UUID at creation. No component derives, parses or reuses that identity. A move changes the date and keeps the identity.

### AD-8 — One simulated customer, no login

- **Binds:** all
- **Prevents:** half-built authentication.
- **Rule:** The server holds one customer identifier as a configuration constant and attaches it to every plan. No component implements login, sessions or user management.

### AD-9 — One address in the demo

- **Binds:** all
- **Prevents:** a restart check that depends on two processes and two ports.
- **Rule:** For the demo the server serves the built screen and the API from one address, `http://localhost:3000`. During development the Vite server proxies `/api` to the server. Every API route starts with `/api`.

### AD-10 — Failures are explicit and leave the plan intact

- **Binds:** all
- **Prevents:** a failed write that half-changes the plan, and screens that each invent error handling.
- **Rule:** Each write runs in one database transaction. Every API failure returns the error envelope in [Consistency conventions](#consistency-conventions). After any failed write the screen shows the message and reloads the week from the server.
- **Why:** PRD no false saves (INV-5), isolated edits (INV-6), and the zero save-error counter-metric.

## Consistency conventions

| Concern | Convention |
| --- | --- |
| Shared nouns in code | `MealPlan`, `PlannedMeal`, `Recipe`, exactly as the PRD names them; no synonyms such as `Entry` or `Dish` |
| Files | TypeScript, `kebab-case.ts`; React components `PascalCase.tsx`; a test sits beside its file as `<name>.test.ts` |
| Dates and weeks | `YYYY-MM-DD` and `YYYY-Www` strings everywhere, in the API, the database and the screen (AD-6); no `Date` object crosses the API |
| Identity | Planned meal: UUID string (AD-7). Recipe: the catalogue `@id`, unchanged |
| API style | JSON over HTTP under `/api`; resource nouns in the plural; no request reaches an outside address |
| Error envelope | `{ "error": { "code": "<STABLE_CODE>", "message": "<English sentence for the customer>" } }` with a 4xx or 5xx status; codes are upper snake case and never renamed once used |
| Mutation | The server validates every write against INV-1 to INV-6 before storing; the screen may pre-check for comfort and is never the only guard |
| Language | Screen text and error messages in English; recipe name and content rendered exactly as the catalogue holds them |
| Recipe source | `isBasedOn` rendered as plain text, never as a link, and never requested |
| Server TypeScript | Run directly by Node 22 type stripping; erasable syntax only (no `enum`, no parameter properties, no namespaces) |
| Tests | Server: Node's built-in test runner. Screen: Vitest. Domain rules are tested without HTTP or a database |
| Logging | One line per write attempt: time, action, outcome, error code when failed; no recipe content |
| Configuration | Port, database file path and recipes folder path come from environment variables with defaults; no secret exists in this product |

## Stack

Versions read from the npm registry on 2026-12-29 and from this workstation. The team pins them in `package.json` and commits `package-lock.json`.

| Name | Version | Where | Note |
| --- | --- | --- | --- |
| Node.js | 22.23.4 | both | Present on the workstation; Vite 8 needs 22.12 or later |
| TypeScript | 7.1.2 | both | Type checking only; the server runs through Node type stripping |
| React, React DOM | 19.3.1 | `mobile-app/` | |
| Vite | 8.4.6 | `mobile-app/` | With `@vitejs/plugin-react` 6.4.0 |
| Vitest | 5.1.2 | `mobile-app/` | Screen tests |
| Express | 5.3.0 | `backend/` | With `@types/express` 5.0.6 |
| SQLite | 3.53.4 | `backend/` | Through `node:sqlite`, built into Node (AD-2); no npm package |
| Node test runner | built in | `backend/` | Server tests; `supertest` 7.3.2 if a route test needs it |

## Structural seed and operations

**Environments.** One: a developer laptop. Production deployment is out of scope in the PRD. No backup, scaling or cost envelope applies; there is no metered dependency.

**Running.**

| Purpose | What runs |
| --- | --- |
| Development | The server on port 3000 and the Vite server with `/api` proxied to it |
| Demo and restart check | The screen built by Vite and served by the server at `http://localhost:3000` (AD-9) |
| Reset | Stop the server and delete the database file |

**Data.** The database is one file, `backend/data/mealplanner.db`, created at first start and excluded from version control. The file is what makes a plan survive a full restart (PRD persisted plan, CAP-3).

**Pre-ship checks.** Server tests and screen tests pass; the restart check is run by hand at one address in a normal browser window; the week of 4 January 2027 is reached by stepping and shows 3 January 2027 in 2026-W53.

**Directory scaffold.**

```text
backend/
  package.json
  src/
    server.ts            start, static files, /api mount
    api/                 Express routes; no rules here
    domain/              week math, plan rules (INV-1 to INV-6)
    catalogue/           the only reader of the recipe files
    storage/             node:sqlite access
  data/                  database file, not in version control
mobile-app/
  package.json
  index.html
  vite.config.ts         /api proxy for development
  src/                   React components and the API client
```

**Core entities.** Names and relationships only; columns belong to E01's design.

```mermaid
erDiagram
    CUSTOMER ||--o{ MEAL_PLAN : "one per week"
    MEAL_PLAN ||--o{ PLANNED_MEAL : contains
    RECIPE ||--o{ PLANNED_MEAL : "referenced by @id"
```

`MEAL_PLAN` and `PLANNED_MEAL` live in SQLite. `RECIPE` lives only in the catalogue files (AD-5). `CUSTOMER` is a constant (AD-8).

## Contract index

| Contract | Status | Owning epic | Canonical path |
| --- | --- | --- | --- |
| Plan and catalogue HTTP API (`/api`) | Not written | E01 | To be created with E01's epic design; E02 extends it with move and remove |

## Capability map

| Capability | Epic | Screen | Server | Governing decisions |
| --- | --- | --- | --- | --- |
| Weekly view and navigation (CAP-1) | E01 | Week view, previous and next | `domain/` week math, `api/` week read | AD-6, AD-9 |
| Browse and schedule (CAP-2) | E01 | Recipe browser, day selection, save | `catalogue/`, `domain/` plan rules | AD-4, AD-5, AD-7, AD-10 |
| Persisted plan (CAP-3) | E01 | None beyond reloading the week | `storage/` | AD-2, AD-4 |
| Recipe detail lookup (CAP-4) | E01 | Recipe detail view | `catalogue/` | AD-5 |
| Edit a planned meal (CAP-5) | E02 | Move and remove actions | `domain/` plan rules, `storage/` | AD-7, AD-10 |

## Explicitly deferred decisions

| Deferred | Owner | Revisit when |
| --- | --- | --- |
| Endpoint list, request and response payloads, error code list | E01 epic design | E01 design starts |
| Table columns, keys and indexes | E01 epic design | E01 design starts |
| Whether the database enforces one meal per day, or forbids the same recipe twice on one day | E01 epic design | The analyst answers PRD OQ-1 and OQ-2 |
| What a second Save of the same input does, including any idempotency key | E01 epic design | The analyst answers PRD OQ-3 and OQ-4 |
| Screen layout, the order of choosing recipe and day, component breakdown | UX design, then E01 epic design | UX work starts |
| Move and remove contract, including a move to a date in another week | E02 epic design | E01 (R1 to R3, R5) is verified |
| Browser-level end-to-end tests | E01 epic design | The team asks for them |

## Open questions

- **OQ-7 — Installs on team laptops:** Does `npm install` from the public registry work on every team member's laptop? It works on the architect's workstation. If it fails on any laptop, AD-1 must be revisited. Who: each developer, before E01 build starts.
- **OQ-8 — SQLite driver:** Does the architect accept `node:sqlite` with its experimental warning (AD-2), or prefer `better-sqlite3`? Who: architect; needed by E01.
- **OQ-9 — No BFF:** Does the architect accept two components with no `bff/` folder (AD-3)? Who: architect; needed by E01.
- **OQ-10 — Initiative ticket:** The team branch has a PRD and no initiative or epic tickets. Who creates them from the PRD so that stories can cite this spine? Who: Product Owner; needed before E01 stories.
