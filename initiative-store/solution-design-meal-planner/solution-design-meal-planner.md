---
title: "Collaborative Meal Planner: High-Level Solution Design"
template: solution-design
version: 3.0.0
status: draft
created: "2026-12-29"
updated: "2026-12-29"
author: Anand (Architect, team santa)
sources:
  - ../initiative-collaborative-meal-planner/prd-collaborative-meal-planner/prd-collaborative-meal-planner.md
  - ../exercise/01-lean-business-case.md
  - ../exercise/02-scope-and-requirements.md
  - ../exercise/03-information-model.md
  - ../exercise/04-business-rules.md
  - ../exercise/05-customer-journey.md
  - ../exercise/data/recipes/ (11 JSON-LD recipes)
---

# Collaborative Meal Planner: High-Level Solution Design

> Very high-level draft on the PM's PRD (v1.5.0, draft). Version 3 reflects the architect's direction: **bounded contexts, each with its own set of microservices, mixing existing Xtra BEES APIs (mocked during development) with new ARTX services.** The PRD's OKRs, scope, nouns, capabilities matrix and epic map are still empty, so contexts, capabilities and epics here are **proposals**. Items tagged `[ASSUMPTION: ...]` are unconfirmed.

## Table of Contents

- [Executive summary](#executive-summary)
- [Problem and constraints](#problem-and-constraints)
- [Options considered](#options-considered)
- [Proposed solution](#proposed-solution) (bounded contexts, building blocks, numbered capabilities)
- [Integration and data flows](#integration-and-data-flows)
- [Operational and security posture](#operational-and-security-posture)
- [Rollout and risks](#rollout-and-risks)
- [Cost and effort](#cost-and-effort)
- [Open questions](#open-questions)

## Executive summary

A User plans meals, optionally shares a link so Voters (no login) vote per meal and day, then decides, sets how many people eat, and gets a scaled shopping list that can become a Collect and Go basket. We split the backend into **bounded contexts**. Each ARTX context owns its data and its own small set of microservices. Capabilities that already exist in Xtra (identity, recipes, products, Collect and Go basket) stay in **Xtra BEES** and are called **directly** by the ARTX services (no anti-corruption layer, since BEES is well defined and managed by the same team). In development every BEES API is replaced by a **mock** serving the same API, switched by configuration. Two clients (User app, Voter page) talk to a BFF. Seventeen numbered capabilities (C1 to C17) map to four ARTX contexts and the PRD's provisional epics E01 to E04. Main decisions to confirm: which capabilities BEES really offers, and how many microservices a workshop team can run on a locked-down laptop.

## Problem and constraints

**Problem:** Deciding what to cook and buying the ingredients are separate jobs, and people who cook for others lack input from the household and have no easy path from plan to shopping list or basket (PRD).

**Binding constraints**

| ID | Constraint | Source |
|---|---|---|
| K1 | Two roles. **User** (Xtra app user) creates plans, adds and suggests meals, productises. **Voter** (anyone with the link, no account) only votes yes/no and sees all votes. | PRD |
| K2 | Votes are advice only; the User keeps the final choice. | PRD |
| K3 | One-hour vote window. If nobody votes, the User chooses alone. | PRD |
| K4 | One vote per person per recipe and day; everyone sees all votes. Without login this is enforced loosely (name or device), accepted for a household. | PRD |
| K5 | Productise uses a **mock** product catalogue, not real Xtra products. | PRD |
| K6 | A planned meal stores a recipe `@id`, never a copy of the recipe. | Information model |
| K7 | ISO weeks Monday to Sunday; "today" in Europe/Brussels; a meal's date belongs to its week; empty days valid. | Brief, BR1, BR3 |
| K8 | A failed save is never shown as saved; invalid input is rejected with a clear message. | BR2, BR5 |
| K9 | Screen text English, recipe text Dutch. Locked-down workstation: prefer what is already installed. | Brief |
| K10 | **Existing Xtra capabilities come from the BEES API; new capabilities are built by ARTX. BEES is mocked during development.** | Architect direction |
| K11 | **Each bounded context owns its data and its microservices; no shared database between contexts.** | Architect direction |

**Scope deviation (PM-flagged):** the exercise brief excludes sharing, real login and shopping lists and assumes one simulated customer. This initiative deliberately includes them. `[ASSUMPTION: the facilitator accepts this deviation.]`

**Non-goals (to confirm in PRD scope):** real Xtra products, real checkout or payment, recipe authoring, recommendations, allergy/nutrition advice, groups beyond a household (OQ-2 working assumption), production deployment.

## Options considered

| Option | Strengths | Costs and risks | Fit |
|---|---|---|---|
| **0. Do nothing / original single-user brief** | Smallest effort. | Ignores the PM's chosen scope. | Fails K1 to K5. |
| **A. Browser-only app** | No server. | No shared state or clock for voting. | Fails K1, K3, K4. Ruled out. |
| **B. One modular monolith** (modules, one deployable) | Simplest to run and debug on a laptop. | Contexts share a deployable; weaker isolation; does not match the architect's direction. | Meets functional needs, not K11 as a deployment rule. |
| **C. Bounded contexts, each with its own microservices** (chosen) | Clear ownership per context and team; contexts evolve and scale independently; BEES is called directly; mocks stand in for it in dev; fits a multi-team ARTX/BEES landscape. | More processes to run, test and observe; network failures between services; harder on a locked-down laptop; risk of over-splitting for a workshop. | Meets K1 to K11 with mitigations below. |
| **D. Backend-as-a-service** | Fast realtime and auth. | External accounts, data leaves the laptop. | Risky for K9. Ruled out. |

**Recommendation:** Option C, as directed. To keep it workable: split by **context first** and add services inside a context only when a clear reason exists (T1). Keep every service in the same repository, runnable with one start script, with in-memory or file storage per service in development.

## Proposed solution

### Bounded contexts

| Context | Owner | Purpose | Services (proposed) | Owns data |
|---|---|---|---|---|
| **Planning** | ARTX | Weeks, plans, planned meals, suggestions, final choice. | `plan-service`, `suggestion-service` | Plans, planned meals (recipe `@id` + date), suggestions |
| **Voting** | ARTX | Share link, one-hour window, votes, popularity. | `share-link-service`, `vote-service` | Share links, voter tokens, votes, window times |
| **Productise** | ARTX | People count, scaling, shopping list, product matching. | `scaling-service`, `shopping-list-service` | People count, scaled list |
| **Basket hand-off** | ARTX | Turn a list into a basket; keep for store. | `basket-handoff-service` | Hand-off reference and status |
| **Identity** | BEES (mocked in dev) | Who the Xtra User is. | existing BEES API | n/a (external) |
| **Recipe catalogue** | BEES (mocked in dev) `[ASSUMPTION: BEES owns recipes]` | List recipes, details by `@id`. | existing BEES API | n/a (external) |
| **Product catalogue** | BEES (mocked in dev) | Products for list matching. | existing BEES API | n/a (external) |
| **Collect and Go basket** | BEES (mocked in dev) | Create a basket. | existing BEES API | n/a (external) |

For the exercise the recipe catalogue is the 11 JSON-LD files, served by the recipe mock. Interface and API details are left to the developers of each context; this design fixes only the boundaries.

### Building blocks

```mermaid
flowchart TB
  User([User]) --> UA["User app"]
  Voter([Voter, link]) --> VP["Voter page"]
  UA --> BFF
  VP --> BFF
  BFF["BFF / API gateway<br/>roles · validation · routing"]

  subgraph ARTX["ARTX bounded contexts (own data per context)"]
    subgraph PLN["Planning"]
      PS[plan-service]
      SS[suggestion-service]
    end
    subgraph VOT["Voting"]
      SL[share-link-service]
      VS[vote-service]
    end
    subgraph PRD["Productise"]
      SC[scaling-service]
      SH[shopping-list-service]
    end
    subgraph BKT["Basket hand-off"]
      BH[basket-handoff-service]
    end
  end

  BFF --> PS
  BFF --> SS
  BFF --> SL
  BFF --> VS
  BFF --> SC
  BFF --> SH
  BFF --> BH

  BFF -.-> BID
  PS --> BREC
  SS --> BREC
  SC --> BREC
  SH --> BPRO
  BH --> BBAS

  subgraph BEES["Xtra BEES APIs (existing, not ours)"]
    BID[Identity API]
    BREC[Recipe API]
    BPRO[Product API]
    BBAS[Collect and Go API]
  end

  subgraph MOCK["Mocks used in development"]
    MID[Identity mock]
    MREC["Recipe mock<br/>(11 JSON-LD)"]
    MPRO[Product mock]
    MBAS[Basket mock]
  end

  BID -. "dev: mock replaces" .-> MID
  BREC -. "dev: mock replaces" .-> MREC
  BPRO -. "dev: mock replaces" .-> MPRO
  BBAS -. "dev: mock replaces" .-> MBAS
```

**How the pieces talk**
- Clients only call the BFF. The BFF checks the role (User or Voter link) and routes to the context's service APIs.
- Services in different contexts call each other only through published APIs or events, never through another context's database (K11).
- ARTX services call the BEES APIs **directly**. BEES is well defined and will be managed by the same team, so no anti-corruption layer is added. In development a mock serves the same API at the BEES address; switching between mock and real BEES is configuration (the BEES base address), not a code change.
- `[ASSUMPTION: synchronous HTTP APIs for the first slice; events (e.g. "plan shared", "window closed") can be added when a need appears.]`

### Data ownership

| Data | Owner | Notes |
|---|---|---|
| Recipe | BEES Recipe API (mock in dev) | Read-only; never copied into a plan (K6). |
| Planned meal (own id, date, recipe `@id`) | Planning | Same recipe on two dates = two planned meals (BR4). |
| Suggestion | Planning | Visible to Voters; approval rule depends on OQ-1. |
| Share link, vote, window | Voting | Link is an unguessable token. |
| People count, scaled list | Productise | Derived from recipe and people; regenerated. |
| Basket reference | Basket hand-off | Points to the BEES basket (mock in dev). |

### Numbered capabilities (proposed)

| # | Capability | Epic | Context / services | Source |
|---|---|---|---|---|
| **C1** | Create a plan for a few days or a week (ISO week, Brussels today, week navigation). | E01 | Planning / plan-service | UJ-1, K7 |
| **C2** | Browse recipes and open a recipe's details. | E01 | Recipe API (BEES; mock in dev) | R2, R5 |
| **C3** | Add a meal to a day (invalid recipe/date rejected; empty days valid). | E01 | Planning / plan-service | UJ-1, BR1 to BR5 |
| **C4** | Persist the plan and restore it on return. | E01 | Planning / plan-service | R3, K8 |
| **C5** | Suggest meals for given days as vote candidates. | E01 | Planning / suggestion-service | UJ-2 |
| **C6** | Move or remove a planned meal without touching the recipe. | E01 | Planning / plan-service | R4, BR6 |
| **C7** | Create and share a link to the plan. | E02 | Voting / share-link-service | UJ-2 |
| **C8** | Voter opens the link and identifies by name or device (no login). | E02 | Voting / share-link-service, BFF | K1, K4 |
| **C9** | Voter votes yes/no once per recipe and day. | E02 | Voting / vote-service | K4 |
| **C10** | Everyone sees everyone's votes (refresh or polling). | E02 | Voting / vote-service | K4 |
| **C11** | One-hour vote window; User can close early; popularity shown. | E02 | Voting / vote-service | K3 |
| **C12** | User adds the chosen meal to a day; with no votes, chooses alone. | E01, E02 | Planning, Voting | K2, K3 |
| **C13** | Set how many people eat; scale ingredient amounts. | E03 | Productise / scaling-service | UJ-1 |
| **C14** | Generate a shopping list from the plan. | E03 | Productise / shopping-list-service | UJ-1 |
| **C15** | Match list items to the (mock) product catalogue. | E03 | shopping-list-service → Product API (BEES) | K5 |
| **C16** | Keep the list for a physical store (view/print). | E04 | Productise / shopping-list-service | UJ-1 |
| **C17** | Convert the list to a Collect and Go basket. | E04 | Basket hand-off → Collect and Go API (BEES) | UJ-1 |

```mermaid
flowchart LR
  subgraph E01["E01 Plan and propose · Planning"]
    C1 --> C3 --> C4
    C2 --> C3
    C5
    C6
    C12
  end
  subgraph E02["E02 Share and vote · Voting"]
    C7 --> C8 --> C9 --> C10
    C9 --> C11
  end
  subgraph E03["E03 Productise · Productise"]
    C13 --> C14 --> C15
  end
  subgraph E04["E04 List to basket · Basket hand-off"]
    C16
    C17
  end
  C4 --> C7
  C5 --> C7
  C11 --> C12
  C12 --> C13
  C4 --> C13
  C15 --> C16
  C15 --> C17
```

**Suggested first slice:** C1 to C4 end to end through the BFF, against the Recipe mock (proves the mock/real swap). The first collaborative slice is C7 to C10. `[ASSUMPTION: the PO decides slicing.]`

## Integration and data flows

**Happy path: share, vote, decide, productise**

```mermaid
sequenceDiagram
  actor U as User
  actor V as Voter
  participant BFF
  participant PS as plan-service
  participant SL as share-link-service
  participant VS as vote-service
  participant SC as scaling-service
  participant SH as shopping-list-service
  participant AD as BEES APIs (mock in dev)

  U->>BFF: share plan
  BFF->>SL: create link
  SL->>VS: open one-hour window
  SL-->>U: link
  U-->>V: sends link (outside the system)
  V->>BFF: open link, give name
  BFF->>SL: validate link, record voter
  V->>BFF: vote yes/no (recipe, day)
  BFF->>VS: record vote (one per voter, recipe, day)
  VS-->>V: all votes so far
  Note over VS: window ends after 1 hour (server clock)
  U->>BFF: see popularity, choose meal
  BFF->>PS: add chosen meal
  PS->>AD: recipe exists?
  U->>BFF: set people, productise
  BFF->>SC: scale amounts
  SC->>AD: read recipe
  BFF->>SH: build list
  SH->>AD: match products
  SH-->>U: shopping list
```

**Failure and edge paths**
- Invalid recipe, date outside the week, or storage failure: rejected with a message; nothing shown as saved; last saved plan intact (K8).
- A service or BEES API (or its mock) is down: the BFF returns a clear message for that capability only; other capabilities keep working. Calls to BEES use timeouts and limited retries `[ASSUMPTION]`.
- Link unknown or window closed: Voter sees a read-only view with a message.
- Same voter votes twice: one vote counts; whether a changed vote replaces it is open (Q4).
- No votes after the window: User chooses alone (K3).
- Collect and Go API fails: the list is kept; conversion can be retried.

**Consistency:** each context is the single source of truth for its data. Across contexts we accept **eventual consistency** (e.g. a plan references a recipe `@id` that is checked when saved and again when shown). Vote writes enforce the one-vote rule and the window on the server clock. No distributed transactions: a multi-step action (e.g. choose meal, then regenerate the list) is retried or shown as out of date, never half-applied silently.

## Operational and security posture

- **Identity (User):** from Xtra via BEES Identity (mocked in dev). `[ASSUMPTION]`
- **Voters (no login):** capability link with a long random token; anyone with the link can vote (accepted by the PM). Voters hold a name or device token only. The BFF enforces that Voters can never add meals or productise.
- **Service-to-service:** internal calls authenticated with a service token or network boundary `[ASSUMPTION; decide with the platform team]`; no service trusts a client-supplied role.
- **Abuse:** loose vote enforcement allows repeat voting; accepted for households. Rate-limit votes, cap names, validate all ids and dates, render names and recipe text as text only.
- **Privacy:** plans and votes reveal eating habits; link expiry and the one-hour window limit exposure. `[ASSUMPTION: no GDPR work for the exercise; flag before real use.]`
- **Observability:** a correlation id from the BFF through every service call and BEES call, structured logs per service, a health endpoint per service. Essential once there are several services.
- **Time:** window and week logic on the server in Europe/Brussels, in one place per context.
- **Interfaces:** API shapes, payloads and test approach per service are developer decisions, made when each context is built. The architecture only requires that a mock and the real BEES API are interchangeable, with only the BEES address changing.
- **No AI/probabilistic components.**

## Rollout and risks

**Rollout:** demo only. Order: mocks first, then E01 (Planning), E02 (Voting), E03 (Productise), E04 (Basket hand-off). Real BEES is wired in later by changing the BEES address in configuration. No production deployment.

| # | Risk | Mitigation |
|---|---|---|
| T1 | **Over-splitting.** Many microservices for a short workshop means many processes, ports and contracts to build and run. | Start with one deployable per context (with services as clear internal modules) and split a service out only when it earns it; or keep to the proposed 7 ARTX services at most. Same repo, one start script. |
| T2 | **Runtime and locked-down laptop.** Several services plus mocks may be blocked or heavy. | Check what is installed (Node and Python are present on this machine); one runtime for all services; in-memory or file storage per service; avoid containers unless already available. |
| T3 | **BEES capabilities unknown or changing.** Mocks may drift from the real API. | BEES is well defined and owned by the same team; developers keep mocks aligned with it and re-check when BEES changes. |
| T4 | **Scaling free-text ingredients.** Recipes are Dutch text strings ("300 g arborio- of carnarolirijst", "2 el geraspte pecorino", "pompoenpitolie" with no amount); yields vary ("4 personen", "25 stuks"). | Decide a scaling rule (scale parseable leading amounts; show the rest unscaled and flagged; define pieces vs persons). Needs PO and analyst rules. |
| T5 | **Product matching** from free text to a mock catalogue. | Mock catalogue covers the 11 recipes' ingredients; unmatched items stay on the list. |
| T6 | **Distributed failures and consistency** between contexts. | Timeouts, retries, idempotent writes, clear partial-failure messages; eventual consistency accepted where stated. |
| T7 | **One-hour window and clocks.** | Server clock only; store window start and end; define behaviour on service restart. |
| T8 | **Loose voter identity** allows repeat voting. | Accepted by PM; document; rate-limit. |
| T9 | **ISO week/year errors** around New Year (1 to 3 Jan 2027 = 2026-W53) and Brussels time. | One tested date routine in Planning; acceptance example on those dates. |
| T10 | **Scope risk:** large initiative for a short workshop, beyond the brief. | Thin slices; E01 then E02 first; confirm deviation with the facilitator. |
| T11 | **Rules decided silently** (several meals per day, double save, suggestions into someone's plan). | Keep as open questions (Q3, Q4); owners are PM/PO/analyst. |

| Approver | Area | Status |
|---|---|---|
| Anand (Architect) | Architecture | Draft |
| Rik (PM) | Scope, capability grouping, open PRD questions | Not yet reviewed |
| PO `[ASSUMPTION]` | Epic and story slicing | Not yet reviewed |
| BEES API owners `[ASSUMPTION]` | Which capabilities BEES offers | Not yet contacted |
| Facilitator | Scope deviation from brief | Not yet raised |

## Cost and effort

Moderate to high for a workshop. `[ASSUMPTION: a small team can deliver E01 and E02 in the workshop; E03 and E04 are stretch.]` Main drivers: the number of services and contracts (T1), mocks for four BEES capabilities (T3), the Vote logic (window, identity, tally), and ingredient scaling and matching (T4, T5). Infrastructure cost is nil for the demo (local runtimes, light storage). Real BEES integration would add effort and dependencies on BEES teams later; mocks keep that at zero for now.

## Open questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| Q1 | Which of identity, recipes, products and Collect and Go does BEES really offer? | Anand / BEES owners | Before epic design |
| Q2 | Is the scope deviation from the brief accepted? | Rik (PM) / facilitator | Before epics |
| Q3 | Can a user suggest a meal into someone else's plan (PRD OQ-1)? Approval rules? | Rik (PM) | Before E02 |
| Q4 | Vote rules: can a voter change their vote? Double submission? Several meals per day? Same recipe twice a day? | PM / PO / analyst | Before C9 story |
| Q5 | Are groups beyond a household users (PRD OQ-2)? | Rik (PM) | Before scope final |
| Q6 | Scaling rule for free-text ingredients and pieces vs persons (T4). | PO / analyst | Before E03 |
| Q7 | Is the User app a new app or inside an existing Xtra app? | Rik / facilitator | Before E01 |
| Q8 | Link lifetime and expiry after the window closes. | PM | Before E02 |
| Q9 | Service granularity: is one service per context enough for the workshop, or do we want the proposed 7 services? | Anand / team | Before story slicing |
| Q10 | Can the workstation run several local services (runtime, ports)? | Anand / facilitator | Before E01 build |
| Q11 | Who formally approves this design? | Anand | Before sharing |
