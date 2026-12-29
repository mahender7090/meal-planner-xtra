---
title: "Collaborative Meal Planner: High-Level Solution Design"
template: solution-design
version: 4.2.0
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

> Very high-level draft on the PM's PRD (v1.5.0, draft; OKR numbers still unreviewed). It shows **two views of one architecture**: the **target** view, where existing capabilities come from Xtra BEES, and the **exercise** view, where all backend data is exercise data served by mocks. The ARTX services are identical in both; the exercise adds an **insights dashboard** web page for the PM and PO. Items tagged `[ASSUMPTION: ...]` are unconfirmed.

## Table of Contents

- [Executive summary](#executive-summary)
- [Problem and constraints](#problem-and-constraints)
- [Options considered](#options-considered)
- [Proposed solution](#proposed-solution) (bounded contexts, target and exercise diagrams, numbered capabilities)
- [Integration and data flows](#integration-and-data-flows)
- [Operational and security posture](#operational-and-security-posture)
- [Rollout and risks](#rollout-and-risks)
- [Cost and effort](#cost-and-effort)
- [Open questions](#open-questions)

## Executive summary

A User plans meals, optionally shares a link so Voters (no login) vote per meal and day, then decides, sets how many people eat, and gets a scaled shopping list that can go to the existing Collect and Go basket. The backend is split into **bounded contexts**, each owning its data and its own small set of microservices. Capabilities that already exist in Xtra (identity, recipes, products, basket) live in **Xtra BEES** and are called **directly** by ARTX services; there is no anti-corruption layer. **For this exercise all backend data is exercise data, so every BEES capability is replaced by a mock that serves the same kind of data**; switching to real BEES later is a configuration change. Capabilities C1 to C20 map to the PRD's CAP-1 to CAP-4 and epics E01 to E04. A small insights context records the events the PRD's OKRs need, and in the exercise a **web page** shows them to the PM and PO. Main open item for the architect: how the list reaches the existing basket (PRD OQ-3), proposed below.

## Problem and constraints

**Problem:** Deciding what to cook and buying the ingredients are separate jobs, and people who cook for others lack input from the household and have no easy path from plan to shopping list or basket (PRD).

**Binding constraints**

| ID | Constraint | Source |
|---|---|---|
| K1 | Two roles. **User** (Xtra app user) plans, adds meals, productises. **Voter** (anyone with the link, no account) only votes yes/no and sees all votes. | PRD, INV-5 |
| K2 | Votes advise; the planner keeps the final choice. | INV-1 |
| K3 | One-hour vote window; with no votes the planner chooses alone. | INV-3 |
| K4 | One vote per person per recipe and day, loosely enforced (name or device); all votes visible to everyone with the link. | INV-2, INV-4 |
| K5 | Productise uses a **mock** product catalogue. Scaling never changes a recipe. | PRD, INV-6 |
| K6 | A planned meal stores a recipe `@id`, never a copy of the recipe. | Information model |
| K7 | ISO weeks Monday to Sunday; "today" in Europe/Brussels; a meal's date belongs to its week; empty days valid. | Brief, BR1, BR3 |
| K8 | A failed save is never shown as saved; invalid input is rejected with a clear message. | BR2, BR5 |
| K9 | Screen text English, recipe text Dutch. Locked-down workstation: prefer what is already installed. | Brief |
| K10 | **Target:** existing Xtra capabilities come from BEES; new capabilities are built by ARTX. **Exercise:** all backend data is exercise data, served by mocks. | Architect direction |
| K11 | Each bounded context owns its data and its microservices; no shared database between contexts. | Architect direction |
| K12 | The PRD's OKRs are measured in production (weekly), so the system must record the events behind them. | PRD OKR-1 to OKR-3 |
| K13 | Reuse the **existing** Collect and Go basket; never build a new basket, checkout or payment. | PRD scope |
| K14 | **Exercise only:** a read-only web page shows the insights the PM and PO want to see (OKR progress and the plan-to-basket funnel). | Architect direction |

**Scope deviation (PM-flagged):** the brief excludes sharing, real login and shopping lists and assumes one simulated customer; this initiative deliberately includes them. `[ASSUMPTION: the facilitator accepts this deviation.]`

**Out of scope (PRD "Never", not yet confirmed by the PM):** a new basket, checkout or payment; groups outside a household; real login for voters. **Later:** users suggesting meals into someone else's plan (OQ-1).

## Options considered

| Option | Strengths | Costs and risks | Fit |
|---|---|---|---|
| **0. Do nothing / original single-user brief** | Smallest effort. | Ignores the PM's chosen scope. | Fails K1 to K5. |
| **A. Browser-only app** | No server. | No shared state or clock for voting. | Fails K1, K3, K4. Ruled out. |
| **B. One modular monolith** | Simplest to run on a laptop. | Contexts share a deployable; does not match the architect's direction. | Works functionally, not K11 as a deployment rule. |
| **C. Bounded contexts, each with its own microservices** (chosen) | Clear ownership per context; contexts evolve and scale independently; BEES is called directly, mocks stand in during the exercise. | More processes to run, test and observe; network failures between services; harder on a locked-down laptop; risk of over-splitting for a workshop. | Meets K1 to K13 with mitigations below. |
| **D. Backend-as-a-service** | Fast realtime and auth. | External accounts; data leaves the laptop. | Risky for K9. Ruled out. |

**Decision D1 (2026-12-29, Anand): sharing is simulated in deployment, real in logic.** The vote, share-link and role logic is built for real (one-hour window on the **server clock**, one vote per person per recipe and day, link token validation, Voter refused planner actions in the BFF). Everything runs on **one machine, on localhost, from one start script**. The Voter is shown in a second browser profile or tab on a real `/vote/<token>` page; a phone on the same network works if the network allows it, but it is not promised. Nothing is hard-coded or faked in the UI. Moving to a shared host later changes an address, not code. Consequences: the vote clock is the same for everyone because there is one server; Q9 and Q10 are narrowed below; the deviation from the brief's "one customer, local storage" remains (Q2).

**Decision D4 (2026-12-29, Anand): a planned meal carries a state, proposed or chosen, held by Planning.** Voting owns only votes, which point at a planned meal id. Solo meals are chosen from the start; in a shared plan meals start proposed and the User marks the winner chosen. Voters see proposed meals; Productise uses chosen meals only. This supports one or several chosen meals per day, so it does not pre-empt Q4.

**Decision D5 (2026-12-29, Anand): the plan status (draft, shared, productised) is derived, never stored.** The BFF works it out on request: *shared* if a share link exists for the plan (asked of Voting), *productised* if a shopping list exists for it (asked of Productise), otherwise *draft*. Each context stays the only owner of its own facts and there is no second write that could fail halfway. If a context is unreachable, the BFF shows the status as unknown rather than guessing. A stored copy in Planning can be added later only if listing plans becomes slow.

**Decision D6 (2026-12-29, Anand): the Voter sees proposed meals through a live, read-only read.** A share link points at a plan id. On each page load the BFF reads the proposed meals from plan-service through a **voter-only, read-only route** and the recipe names from the recipe catalogue; Voting stores no copy of plan data. That route returns only proposed meals and the tally, never planner data (INV-5). If plan-service is unreachable, the Voter sees a clear message and cannot vote. If the User removes a proposal, the Voter sees it gone and its votes are void (see the edge paths).

**Decision D7 (2026-12-29, Anand): insights are built from small events sent by each context, not by querying the contexts.** Events carry ids only, never names. They are best effort and must never block or fail a user action; lost events are accepted in the exercise (T12).

| Event | Sent by | Used for |
|---|---|---|
| plan created (plan id) | plan-service | funnel start, weekly trend |
| meal chosen / meal removed (plan id, planned meal id) | plan-service | OKR-2 denominator: plans with 3 or more chosen meals |
| plan shared (plan id) | share-link-service | OKR-1 denominator, funnel |
| vote cast (plan id, anonymous voter token id, planned meal id) | vote-service | OKR-1 numerator: shared plans with 2 or more distinct voter token ids |
| plan productised (plan id, list id) | shopping-list-service | OKR-2 numerator, OKR-3 denominator |
| list sent to basket (plan id, list id) | basket-handoff-service | OKR-3 numerator |

**Decision D3 (2026-12-29, Anand): BEES is shown in the target diagram only.** For the exercise, developers may use any mock APIs for identity, recipes, products and the basket. No BEES owner is contacted and BEES capabilities are not verified now (Q1, Q11 closed for the exercise).

**Recommendation:** Option C, as directed. Split by **context first**; add services inside a context only when a clear reason exists (T1). Keep everything in one repository with one start script and light per-service storage in development.

## Proposed solution

### Bounded contexts

| Context | Owner | Purpose | Services (proposed) | Owns data |
|---|---|---|---|---|
| **Planning** | ARTX | Weeks, plans, planned meals, final choice. | `plan-service` | Plans, planned meals (recipe `@id` + date) |
| **Voting** | ARTX | Share link, one-hour window, votes, popularity. | `share-link-service`, `vote-service` | Share links, voter tokens, votes, window times |
| **Productise** | ARTX | People count, scaling, shopping list, product matching. | `scaling-service`, `shopping-list-service` | People count, scaled list |
| **Basket hand-off** | ARTX | Send a list to the existing basket, or keep it as a list. | `basket-handoff-service` | Hand-off status |
| **Insights** | ARTX | Record the events behind OKR-1 to OKR-3 and weekly measures; serve them to the dashboard. | `insights-service`, plus the **insights dashboard** web page (exercise) | Event log, weekly measures |
| *Later:* suggestions | ARTX | Suggest meals into another's plan (OQ-1). | `suggestion-service` | Suggestions |
| **Identity** | Target: BEES · Exercise: mock | Who the Xtra User is. | existing BEES / identity mock | External |
| **Recipe catalogue** | Target: BEES `[ASSUMPTION]` · Exercise: mock with the 11 JSON-LD recipes | List recipes, details by `@id`. | existing BEES / recipe mock | External |
| **Product catalogue** | Target: BEES `[ASSUMPTION]` · Exercise: mock | Products for matching list items (PRD: mock catalogue). | existing BEES / product mock | External |
| **Collect and Go basket** | Target: BEES (existing) · Exercise: basket mock | Receive product lines and quantities. | existing BEES / basket mock | External |

For the exercise, all four external contexts are **exercise data behind mocks**. Mocks serve the same kind of data as BEES so ARTX services call them exactly as they will call BEES, with only the address changing. API and payload design is left to the developers of each context.

### Target architecture (Xtra BEES)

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
    subgraph INS["Insights"]
      IS[insights-service]
    end
  end

  BFF --> PS
  BFF --> SL
  BFF --> VS
  BFF --> SC
  BFF --> SH
  BFF --> BH
  PS -. events .-> IS
  VS -. events .-> IS
  SL -. events .-> IS
  SH -. events .-> IS
  BH -. events .-> IS

  subgraph BEES["Xtra BEES APIs (existing, same team eventually)"]
    BID[Identity]
    BREC[Recipe catalogue]
    BPRO[Product catalogue]
    BBAS[Collect and Go basket]
  end

  BFF --> BID
  PS --> BREC
  SC --> BREC
  SH --> BPRO
  BH --> BBAS
```

### Exercise architecture (all backend data is exercise data)

```mermaid
flowchart TB
  User([User]) --> UA["User app"]
  Voter([Voter, link]) --> VP["Voter page"]
  PMPO([PM / PO]) --> DASH["Insights dashboard<br/>web page, read-only"]
  UA --> BFF
  VP --> BFF
  DASH --> BFF
  BFF["BFF / API gateway"]

  subgraph ARTX["ARTX bounded contexts (same as target)"]
    PS[plan-service]
    SL[share-link-service]
    VS[vote-service]
    SC[scaling-service]
    SH[shopping-list-service]
    BH[basket-handoff-service]
    IS[insights-service]
  end

  BFF --> PS
  BFF --> SL
  BFF --> VS
  BFF --> SC
  BFF --> SH
  BFF --> BH
  BFF --> IS
  PS -. events .-> IS
  VS -. events .-> IS
  SL -. events .-> IS
  SH -. events .-> IS
  BH -. events .-> IS

  subgraph EX["Exercise data, served by mocks"]
    MID["Identity mock<br/>one simulated User"]
    MREC["Recipe mock<br/>11 JSON-LD recipes, read-only"]
    MPRO["Product mock<br/>covers the 11 recipes"]
    MBAS["Basket mock<br/>records product lines"]
  end

  BFF --> MID
  PS --> MREC
  SC --> MREC
  SH --> MPRO
  BH --> MBAS
```

**How the pieces talk**
- Clients only call the BFF. The BFF checks the role (User, or Voter by link) and routes to the context's services (INV-5).
- Services in different contexts talk only through published APIs or events, never another context's database (K11).
- ARTX services call BEES **directly**. BEES is well defined and will be managed by the same team, so there is no anti-corruption layer. The trade-off: ARTX code now depends on BEES's own concepts, accepted by the architect.
- In the exercise a mock serves the same kind of data at the BEES address. The mock/real swap is a configuration change, not a code change.
- `[ASSUMPTION: synchronous calls for the first slice; "events" to insights-service may be simple fire-and-forget messages or log lines. Developers decide.]`

### Basket hand-off proposal (PRD OQ-3, architect's question)

| Question | Proposal `[ASSUMPTION: to confirm with the BEES owner]` |
|---|---|
| How does the list reach the existing basket? | `basket-handoff-service` sends the product lines and quantities of a productised list to the Collect and Go basket (PRD seam). The exercise uses the basket mock. |
| Who owns the basket? | BEES owns the basket; ARTX only sends lines and records the hand-off status. |
| Keep as a list? | Yes: "list mode" stays in `shopping-list-service`; no basket call. |
| Failure | Basket unavailable: the list is kept and the hand-off can be retried. |

### Data ownership

| Data | Owner | Notes |
|---|---|---|
| Recipe | Recipe catalogue (BEES target; mock in exercise) | Read-only; never copied into a plan (K6, INV-6). |
| Planned meal (own id, date, recipe `@id`, **state: proposed or chosen**) | Planning | Same recipe on two dates = two planned meals (BR4). A solo user's meals are **chosen** from the start. In a shared plan, meals start **proposed**; the User marks a winner **chosen** (D4). Voters see proposed meals only; Productise uses chosen meals only. |
| Plan status (draft, shared, productised) | **Derived by the BFF, not stored** (D5) | From Voting (share link exists) and Productise (list exists); draft otherwise. |
| Share link, vote, window | Voting | Link is an unguessable token. States: active, closed after the window. A vote points at a planned meal id and holds no recipe data. |
| People count, scaled list | Productise | Derived from recipe and people; recipes never changed. |
| Hand-off status | Basket hand-off | Points to the basket. |
| Event log, weekly measures | Insights | Feeds OKR-1 to OKR-3. |
| Product, basket | Product catalogue / Basket (BEES target; mocks in exercise) | External. |

### Numbered capabilities (proposed)

The PRD's four capabilities are **CAP-1 to CAP-4**. The numbered capabilities below (**C1 to C20**) break them into buildable pieces and name the context and service.

| # | Capability | PRD CAP / Epic | Context / services | Source |
|---|---|---|---|---|
| **C1** | Create a plan for a few days or a week (ISO week, Brussels today, week navigation) and show each day of the week with its planned meals. | CAP-1 / E01 | Planning / plan-service | UJ-1, R1 |
| **C2** | Browse recipes; open a planned meal to see its recipe's details (name, category, yield, ingredients, steps), read from the recipe `@id` at display time and never copied into the plan. A recipe's source is shown as text only and is never followed or fetched. | CAP-1 / E01 | Recipe catalogue (BEES; mock) | R2, R5 |
| **C3** | Add a meal to a day as **chosen** (solo) or **proposed** (to be voted on); invalid rejected; empty days valid. | CAP-1 / E01 | Planning / plan-service | UJ-1, BR1 to BR5 |
| **C4** | Persist the plan and restore it on return. | CAP-1 / E01 | Planning / plan-service | R3, K8 |
| **C5** | Suggest meals into someone else's plan. **Later.** | (OQ-1) | Suggestions / suggestion-service | OQ-1 |
| **C6** | Move or remove a planned meal without touching the recipe. | CAP-1 / E01 | Planning / plan-service | R4, BR6 |
| **C7** | Create and share a link to the plan. | CAP-2 / E02 | Voting / share-link-service | UJ-2 |
| **C8** | Voter opens the link and identifies by name or device (no login). | CAP-2 / E02 | Voting / share-link-service, BFF | INV-5 |
| **C9** | Voter votes yes/no once per recipe and day. | CAP-2 / E02 | Voting / vote-service | INV-2 |
| **C10** | Everyone with the link sees everyone's votes. | CAP-2 / E02 | Voting / vote-service | INV-4 |
| **C11** | One-hour vote window; User can close early; popularity shown. | CAP-2 / E02 | Voting / vote-service | INV-3 |
| **C12** | User marks a proposed meal **chosen** (state change in Planning); with no votes, chooses alone. | CAP-1, CAP-2 / E01, E02 | Planning, Voting | INV-1, INV-3 |
| **C13** | Set how many people eat; scale ingredient amounts (recipe unchanged). | CAP-3 / E03 | Productise / scaling-service | INV-6 |
| **C14** | Generate a shopping list from the plan's **chosen** meals only. | CAP-3 / E03 | Productise / shopping-list-service | UJ-1 |
| **C15** | Match list items to the (mock) product catalogue. | CAP-3 / E03 | shopping-list-service → Product catalogue | K5 |
| **C16** | Keep the list for a physical store (list mode). | CAP-4 / E04 | Productise / shopping-list-service | UJ-1 |
| **C17** | Send the list to the existing Collect and Go basket. | CAP-4 / E04 | Basket hand-off / basket-handoff-service | K13 |
| **C18** | Record the events behind OKR-1 to OKR-3 (plan created, meal chosen or removed, plan shared, vote cast with an anonymous voter token id, plan productised, list sent to basket; see D7) and show weekly measures. | all | Insights / insights-service | K12 |
| **C19** | End-to-end test of the whole flow, plan to basket. | CAP-4 / E04 | all contexts (with mocks) | PRD scope |
| **C20** | **Exercise:** insights dashboard, a read-only web page for the PM and PO: OKR-1 to OKR-3 against Passable / Good / Excellent, the plan-to-basket funnel (plans, shared, voted, productised, sent to basket) and the weekly trend. | all | Insights / dashboard page, insights-service | K14 |

```mermaid
flowchart LR
  subgraph E01["E01 Plan and propose · CAP-1"]
    C1 --> C3 --> C4
    C2 --> C3
    C6
    C12
  end
  subgraph E02["E02 Share and vote · CAP-2"]
    C7 --> C8 --> C9 --> C10
    C9 --> C11
  end
  subgraph E03["E03 Productise · CAP-3"]
    C13 --> C14 --> C15
  end
  subgraph E04["E04 List to basket · CAP-4"]
    C16
    C17
    C19
  end
  C18["C18 Record insight events (all epics)"]
  C20["C20 Insights dashboard (exercise)"]
  C18 --> C20
  C4 --> C7
  C11 --> C12
  C4 --> C13
  C15 --> C16
  C15 --> C17
  C17 --> C19
```

**Dependencies:** Productise (C13) needs only a saved plan with chosen meals (C4), as the PRD says E03 needs only E01. A shared plan reaches Productise through C12 at run time, not as a build dependency, so E03 can be built before E02.

**First slice (PRD: first epic is E01):** C1 to C4 end to end through the BFF, against the recipe and identity mocks. The PM is least sure of E02 and E04, so those depend on OQ-1 to OQ-3 and the basket. `[ASSUMPTION: the PO decides slicing.]`

## Integration and data flows

**Happy path: share, vote, decide, productise, send to basket**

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
  participant BH as basket-handoff-service
  participant EXT as External APIs (BEES target, mocks in exercise)

  U->>BFF: propose meals for days
  BFF->>PS: add planned meals (state: proposed)
  PS->>EXT: recipe exists?
  U->>BFF: share plan
  BFF->>SL: create link
  SL->>VS: open one-hour window
  SL-->>U: link
  U-->>V: sends link (outside the system)
  V->>BFF: open link, give name
  BFF->>SL: validate link, record voter
  BFF->>PS: read proposed meals of the link's plan (voter route, read-only)
  BFF->>EXT: read recipe names
  BFF-->>V: proposed meals and votes so far
  V->>BFF: vote yes/no (on a proposed meal)
  BFF->>VS: record vote (one per voter and planned meal id)
  VS-->>V: all votes so far
  Note over VS: window ends after 1 hour (server clock)
  U->>BFF: see popularity, choose meal
  BFF->>PS: mark meal chosen (proposed becomes chosen)
  U->>BFF: set people, productise (chosen meals only)
  BFF->>SC: scale amounts
  SC->>EXT: read recipe
  BFF->>SH: build list
  SH->>EXT: match products
  SH-->>U: shopping list
  U->>BFF: send to basket
  BFF->>BH: hand off lines and quantities
  BH->>EXT: create basket
```

**Alternative paths: close early, nobody votes, keep as a list**

```mermaid
sequenceDiagram
  actor U as User
  actor V as Voter
  participant BFF
  participant PS as plan-service
  participant VS as vote-service
  participant SH as shopping-list-service

  Note over U,SH: Path 1: the User closes voting early (UJ-2)
  U->>BFF: close voting now
  BFF->>VS: close the window
  V->>BFF: opens the link later
  BFF-->>V: read-only view with a message
  U->>BFF: see popularity, choose meal
  BFF->>PS: mark meal chosen

  Note over U,SH: Path 2: nobody votes (INV-3)
  Note over VS: window ends after 1 hour with no votes
  U->>BFF: choose meal without votes
  BFF->>PS: mark meal chosen

  Note over U,SH: Path 3: keep the list for a physical store (UJ-1, C16)
  U->>BFF: keep as list
  BFF->>SH: keep list in list mode
  SH-->>U: list kept, no basket call
```

**Failure and edge paths**
- Invalid recipe, date outside the week, or storage failure: rejected with a message; nothing shown as saved; last saved plan intact (K8).
- A service or external API (or its mock) is down: the BFF returns a clear message for that capability only; others keep working. Calls to external APIs use timeouts and limited retries `[ASSUMPTION]`.
- Link unknown or window closed: Voter sees a read-only view with a message.
- Same voter votes twice: one vote counts; whether a changed vote replaces it is open (Q4).
- User removes or changes a proposed meal while voting is open `[ASSUMPTION, architect's working default; PM decides (PO question 12)]`: its votes are kept, marked void and not counted; a changed meal is treated as a new proposal.
- Vote window start `[ASSUMPTION, PM decides (PO question 5)]`: the window opens when the share link is created and runs one hour on the server clock; the design stores start and end times, so another rule changes only the trigger.
- No votes after the window: User chooses alone (INV-3).
- Basket unavailable: the list is kept; hand-off can be retried.

**Consistency:** each context is the single source of truth for its data. Across contexts we accept **eventual consistency** (e.g. a plan references a recipe `@id` checked when saved and again when shown). Vote writes enforce the one-vote rule and window on the server clock. No distributed transactions: multi-step actions are retried or shown out of date, never half-applied silently. Insights events are best effort and must never block or fail a user action.

## Operational and security posture

- **Identity (User):** BEES identity in the target; one simulated User from the identity mock in the exercise. `[ASSUMPTION]`
- **Voters (no login):** capability link with a long random token; anyone with the link can vote (accepted by the PM). Voters hold a name or device token only. The BFF enforces that Voters can never add meals or productise (INV-5), not just the UI.
- **Service-to-service:** internal calls authenticated by a service token or network boundary `[ASSUMPTION; decide with the platform team]`; no service trusts a client-supplied role.
- **Abuse:** loose vote enforcement allows repeat voting; accepted for households. Rate-limit votes, cap names, validate ids and dates, render names and recipe text as text only.
- **Privacy:** plans and votes reveal eating habits; link expiry and the one-hour window limit exposure. Insights stores counts and ids, not names. `[ASSUMPTION: no GDPR work for the exercise; flag before real use.]`
- **Insights dashboard (exercise, K14):** one read-only web page served through the BFF. It shows counts and ratios only (no names), so it can be opened by the PM and PO without a login in the exercise. `[ASSUMPTION: the exercise needs no real access control; a real release would restrict it to the PM and PO.]` Which charts it shows is a PM/PO decision (Q13); the starting set is in C20.
- **Telemetry for OKRs (K12):** insights-service records the events listed in D7 and computes OKR-1 (shared plans with at least 2 distinct voters), OKR-2 (plans with 3 or more meals that are productised) and OKR-3 (lists sent to the basket) weekly. CM-1 (first plan stays fast) is measured by a first-use task, not in production.
- **Observability:** a correlation id from the BFF through every service call and external call, structured logs per service, a health endpoint per service.
- **Time:** window and week logic on the server in Europe/Brussels, in one place per context.
- **Interfaces:** API shapes, payloads and test approach per service are developer decisions made when each context is built. The architecture requires only that a mock and the real BEES API are interchangeable, with only the address changing.
- **No AI/probabilistic components.**

## Rollout and risks

**Rollout:** exercise only. Order: mocks first, then E01 (Planning), then E03 (Productise) and E02 (Voting) in the order the PO confirms (the PO suggests E03 before E02; the capability dependencies allow either, since C13 needs only C4), then E04 (Basket hand-off and end-to-end test), with insight events added as each epic lands and the dashboard page growing with them. Real BEES is wired in later by changing the BEES address in configuration. No production deployment.

| # | Risk | Mitigation |
|---|---|---|
| T1 | **Over-splitting.** Many microservices for a short workshop mean many processes and ports. | Start with one deployable per context (services as clear internal modules) and split out only when it earns it; otherwise stay within the 7 ARTX services shown (8 with the later suggestion-service). Same repo, one start script. |
| T2 | **Runtime and locked-down laptop.** Several services plus mocks may be blocked or heavy. | Per D1, everything runs on localhost from one start script. Node 22 and Python 3.12 are installed; Docker is not. One runtime for all services (stack not yet chosen; Node is the default candidate); in-memory or file storage per service; avoid containers unless already available. |
| T3 | **BEES unknown or changing; mocks drift.** | BEES is well defined and owned by the same team; developers keep mocks aligned and re-check when BEES changes. |
| T4 | **Scaling free-text ingredients.** Recipes are Dutch text strings ("300 g arborio- of carnarolirijst", "2 el geraspte pecorino", "pompoenpitolie" with no amount); yields vary ("4 personen", "25 stuks"). INV-6 forbids changing the recipe. | Decide a scaling rule (scale parseable leading amounts; show the rest unscaled and flagged; define pieces vs persons). Needs PO and analyst rules. |
| T5 | **Product matching** from free text to the mock catalogue. | Mock covers the 11 recipes' ingredients; unmatched items stay on the list. |
| T6 | **Distributed failures and consistency** between contexts. | Timeouts, retries, idempotent writes, clear partial-failure messages. |
| T7 | **One-hour window and clocks.** | Server clock only; store window start and end; define behaviour on restart. |
| T8 | **Loose voter identity** allows repeat voting. | Accepted by PM; document; rate-limit. |
| T9 | **ISO week/year errors** around New Year (1 to 3 Jan 2027 = 2026-W53) and Brussels time. | One tested date routine in Planning; acceptance example on those dates. |
| T10 | **Scope risk:** large initiative for a short workshop; beyond the brief. | Thin slices; E01 then E02; confirm deviation with the facilitator. |
| T11 | **Rules decided silently** (several meals per day, double save, vote changes). | Keep as open questions (Q3, Q4). |
| T12 | **OKRs measured in production, but the exercise has no production.** | Insights records and computes measures in the exercise; numbers come from test runs only, not real usage. |

| Approver | Area | Status |
|---|---|---|
| Anand (Architect) | Architecture, OQ-3 | Draft |
| Rik (PM) | Scope, OKR numbers, open PRD questions | Not yet reviewed |
| PO (Suresh) | Epic and story slicing | Not yet reviewed |
| BEES owners | Which capabilities BEES offers; basket hand-off | Not needed for the exercise (D3) |
| Facilitator | Scope deviation from brief | Not yet raised |

## Cost and effort

Moderate to high for a workshop. `[ASSUMPTION: a small team can deliver E01 and E02 in the workshop; E03 and E04 are stretch.]` Main drivers: the number of services (T1), mocks for four external capabilities (T3), vote logic (window, identity, tally), ingredient scaling and matching (T4, T5), insights events, and the end-to-end test. Infrastructure cost is nil for the exercise. Real BEES integration adds effort later; mocks keep that at zero for now.

## Open questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| Q1 | **Closed for the exercise (D3).** Which of identity, recipes, products and Collect and Go does BEES really offer in the target view? BEES appears in the target diagram only; no BEES contact is needed now. Revisit before any real BEES wiring. | Anand / BEES owners | Not needed for the exercise |
| Q2 | Is the scope deviation from the brief accepted? | Rik (PM) / facilitator | Before epics |
| Q3 | Suggest meals into someone else's plan (PRD OQ-1): later, and which approval rules? | Rik (PM) | Before E02 |
| Q4 | Vote rules: can a voter change their vote? Double submission? Several meals per day? Same recipe twice a day? | PM / PO / analyst | Before C9 story |
| Q5 | Groups beyond a household (PRD OQ-2)? | Rik (PM) | Before scope final |
| Q6 | Scaling rule for free-text ingredients and pieces vs persons (T4). | PO / analyst | Before E03 |
| Q7 | Is the User app a new app or inside an existing Xtra app? | Rik / facilitator | Before E01 |
| Q8 | Link lifetime and expiry after the window closes. | PM | Before E02 |
| Q9 | Service granularity: working default is **one deployable per context** with services as internal modules (D1, T1); confirm with the team. | Anand / team | Before story slicing |
| Q10 | Narrowed by D1: confirm localhost ports are allowed, and optionally whether a phone on the same network can reach the laptop (nice to have). Runtime: Node 22 and Python 3.12 present, no Docker. | Anand / facilitator | Before E01 build |
| Q11 | **Closed for the exercise (D3).** The basket hand-off proposal (PRD OQ-3) stands as the architect's proposal; the exercise uses the basket mock. Confirm with the BEES owner before real wiring. | Anand | Not needed for the exercise |
| Q12 | **Closed (2026-12-29).** Who formally approves this design? Anand (architecture), Rik (scope and OKR numbers) and the PO (epic and story slicing), as in the approver table. | Anand | Done |
| Q14 | Who defines the mock product catalogue and the ingredient-to-product matching rule (PO question 14)? Architect owns only the interface (a mock and the real BEES API stay interchangeable). | PO / analyst | Before E03 |
| Q13 | Which insights do the PM and PO want on the dashboard (OKR progress, funnel, trend, anything else)? Is the dashboard also needed in the target view? | Rik (PM) / PO | Before E01 build |
