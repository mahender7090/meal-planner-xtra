---
title: "Collaborative Meal Planner: High-Level Solution Design"
template: solution-design
version: 5.2.0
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

> **v5.0 (2026-12-29):** aligned with the PM's decisions in PRD v1.5.0 and the PO's handoff answers (suggestions in scope, vote and link rules, one ISO week per plan, device-clock "today"). New decisions D8 to D14 record what the design had left open; each is an architect default that the PM, PO or team can overturn. See [Change log](#change-log).
>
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
- [Change log](#change-log)

## Executive summary

A User plans meals, optionally shares a link so Voters (no login) vote per meal and day, then decides, sets how many people eat, and gets a scaled shopping list that can go to the existing Collect and Go basket. The backend is split into **bounded contexts**, each owning its data and its own small set of microservices. Capabilities that already exist in Xtra (identity, recipes, products, basket) live in **Xtra BEES** and are called **directly** by ARTX services; there is no anti-corruption layer. **For this exercise all backend data is exercise data, so every BEES capability is replaced by a mock that serves the same kind of data**; switching to real BEES later is a configuration change. Capabilities C1 to C20 map to the PRD's CAP-1 to CAP-4 and epics E01 to E04. An **optional** insights context (not yet in the PRD or PO backlog) would record the events the PRD's OKRs need and show them to the PM and PO on a web page. Everything runs as seven processes on one machine (D14), with durable storage per context and an injectable clock for demos and tests (D12). Main open item for the architect: how the list reaches the existing basket (PRD OQ-3), proposed below.

## Problem and constraints

**Problem:** Deciding what to cook and buying the ingredients are separate jobs, and people who cook for others lack input from the household and have no easy path from plan to shopping list or basket (PRD).

**Binding constraints**

| ID | Constraint | Source |
|---|---|---|
| K1 | Two roles. **User** (Xtra app user) plans, adds meals, productises; a User who is not the planner may **suggest** a meal into someone else's plan, and it enters the plan only after the planner approves (INV-15). **Voter** (anyone with the link, no account) only votes yes/no and sees all votes. | PRD, INV-5, INV-15 |
| K2 | Votes advise; the planner keeps the final choice. | INV-1 |
| K3 | One vote window of one hour for the whole plan, opened when the link is shared; it closes after the hour or when the planner decides; with no votes the planner chooses alone. | INV-3, INV-3a |
| K4 | One vote per person per recipe and day, loosely enforced (name or device); a voter may change a vote until the window closes; all votes visible, by name, to everyone with the link. | INV-2, INV-4, INV-16 |
| K5 | Productise uses a **mock** product catalogue. Scaling never changes a recipe. | PRD, INV-6 |
| K6 | A planned meal stores a recipe `@id`, never a copy of the recipe. | Information model |
| K7 | A plan is exactly one ISO week (Monday to Sunday; 1 to 3 January 2027 are 2026-W53). "Today" is read from the **device** clock in Europe/Brussels and the app opens on the week containing it. A meal's date belongs to its week; empty days valid; several meals per day allowed. | Brief, BR1, BR3, INV-13, INV-19, INV-20 |
| K8 | A failed save is never shown as saved; invalid input is rejected with a clear message. | BR2, BR5 |
| K9 | Screen text English, recipe text Dutch. Locked-down workstation: prefer what is already installed. | Brief |
| K10 | **Target:** existing Xtra capabilities come from BEES; new capabilities are built by ARTX. **Exercise:** all backend data is exercise data, served by mocks. | Architect direction |
| K11 | Each bounded context owns its data and its microservices; no shared database between contexts. | Architect direction |
| K12 | The PRD's OKRs are measured in production (weekly), so the system must record the events behind them. | PRD OKR-1 to OKR-3 |
| K13 | Reuse the **existing** Collect and Go basket; never build a new basket, checkout or payment. | PRD scope |
| K14 | **Exercise only, optional:** a read-only web page shows the insights the PM and PO want to see (OKR progress and the plan-to-basket funnel). It is an architect addition with no PRD requirement yet (see D14). | Architect direction |
| K15 | Data survives a restart of the browser **and of the services**: each context persists to durable storage (D12). | INV-11, INV-19 |
| K16 | Time is injectable: the server clock, the vote-window length and "today" on the device can be overridden by configuration for demos and tests. | Architect direction (D12) |

**Scope deviation (PM-flagged):** the brief excludes sharing, real login and shopping lists and assumes one simulated customer; this initiative deliberately includes them. `[ASSUMPTION: the facilitator accepts this deviation.]`

**Out of scope (PRD "Never"):** checkout or payment and a real basket in this exercise; groups outside a household (OQ-2, closed); real login for voters. **In scope since PRD v1.5.0:** users suggesting meals into someone else's plan, planner approves (OQ-1, closed; D8). **Later:** the real Collect and Go handoff.

## Options considered

| Option | Strengths | Costs and risks | Fit |
|---|---|---|---|
| **0. Do nothing / original single-user brief** | Smallest effort. | Ignores the PM's chosen scope. | Fails K1 to K5. |
| **A. Browser-only app** | No server. | No shared state or clock for voting. | Fails K1, K3, K4. Ruled out. |
| **B. One modular monolith** | Simplest to run on a laptop. | Contexts share a deployable; does not match the architect's direction. | Works functionally, not K11 as a deployment rule. |
| **C. Bounded contexts, each with its own microservices** (chosen) | Clear ownership per context; contexts evolve and scale independently; BEES is called directly, mocks stand in during the exercise. | More processes to run, test and observe; network failures between services; harder on a locked-down laptop; risk of over-splitting for a workshop. | Meets K1 to K13 with mitigations below. |
| **D. Backend-as-a-service** | Fast realtime and auth. | External accounts; data leaves the laptop. | Risky for K9. Ruled out. |

**Decision D1 (2026-12-29, Anand): sharing is simulated in deployment, real in logic.** The vote, share-link and role logic is built for real (one-hour window on the **server clock**, one vote per person per recipe and day, link token validation, Voter refused planner actions in the BFF). Everything runs on **one machine, on localhost, from one start script**. The Voter is shown in a second browser profile or tab on a real `/vote/<token>` page; a phone on the same network works if the network allows it, but it is not promised. Nothing is hard-coded or faked in the UI. Moving to a shared host later changes an address, not code. Consequences: the vote clock is the same for everyone because there is one server; Q9 and Q10 are narrowed below; the deviation from the brief's "one customer, local storage" remains (Q2).

**Decision D4 (2026-12-29, Anand; revised v5.0 and v5.2): a planned meal carries a meal slot and a state, held by Planning.** The **meal slot** is breakfast, lunch or dinner (INV-28): every planned meal has exactly one, and a slot may hold several different recipes (for example a dinner of starter, main and dessert). The same recipe may be on one day twice only in different slots; the same recipe twice in the same slot of the same day is refused and nothing is saved (INV-23). The **state** is suggested, proposed or chosen. Voting owns only votes, which point at a planned meal id. The planner adds a meal as **chosen** (no vote needed) or **proposed** (to be voted on); the client states which, and the BFF accepts `proposed` only from the planner. A User who is not the planner creates a **suggested** meal (D8). The planner marks a winner **chosen** and may add more meals to the day (INV-13). Voters see proposed meals (and meals chosen from a proposal, read-only); they never see suggested meals or meals the planner added directly as chosen. Productise uses chosen meals only. Several chosen meals per day are allowed.

**Decision D5 (2026-12-29, Anand): the plan status (draft, shared, productised) is derived, never stored.** The BFF works it out on request: *shared* if a share link exists for the plan (asked of Voting), *productised* if a shopping list exists for it (asked of Productise), otherwise *draft*. Each context stays the only owner of its own facts and there is no second write that could fail halfway. If a context is unreachable, the BFF shows the status as unknown rather than guessing. A stored copy in Planning can be added later only if listing plans becomes slow.

**Decision D6 (2026-12-29, Anand): the Voter sees proposed meals through a live, read-only read.** A share link points at a plan id. On each page load the BFF reads the proposed meals from plan-service through a **voter-only, read-only route** and the recipe names from the recipe catalogue; Voting stores no copy of plan data. That route returns only proposed meals (and meals chosen from a proposal) with the tally, never other planner data and never suggested meals (INV-5). If plan-service is unreachable, the Voter sees a clear message and cannot vote. If the planner removes a proposal, its votes are discarded and the Voter sees a notice that says why (D9, INV-17).

**Decision D7 (2026-12-29, Anand): insights are built from small events sent by each context, not by querying the contexts.** Events carry ids only, never names. They are best effort and must never block or fail a user action; lost events are accepted in the exercise (T12).

| Event | Sent by | Used for |
|---|---|---|
| plan created (plan id, opaque planner id) | plan-service | funnel start, weekly trend, CM-3 repeat planning (same planner id, next week) |
| meal chosen / meal removed (plan id, planned meal id) | plan-service | OKR-2 denominator: plans with 3 or more chosen meals |
| plan shared (plan id) | share-link-service | OKR-1 denominator, funnel |
| vote cast (plan id, anonymous voter token id, planned meal id) | vote-service | OKR-1 numerator: shared plans with 2 or more distinct voter token ids |
| plan productised (plan id, list id) | shopping-list-service | OKR-2 numerator, OKR-3 denominator |
| list sent to basket (plan id, list id) | basket-handoff-service | OKR-3 numerator |

**Decision D8 (2026-12-29, Anand): suggestions live in Planning; the identity mock has two simulated Users.** A suggestion is a planned meal in state `suggested`, owned by the plan's planner and created by another logged-in User; there is no separate suggestion-service. The planner approves it (it becomes `proposed` or `chosen`, the planner picks) or rejects it (it is deleted). The BFF takes the User from identity, never from the client, and refuses `suggested` from the planner and `proposed` or `chosen` from anyone else. Suggested meals are invisible to Voters and to Productise. The identity mock serves **two** simulated Users (a planner and a second User) so the flow can be shown; Voters are not Users. Covers PRD INV-15, REQ-11, US-22 and US-23.

**Decision D9 (2026-12-29, Anand): a vote points at a planned meal id; removing discards, moving keeps.** A vote record holds plan id, planned meal id, recipe `@id`, voter token, voter display name, yes or no and a timestamp. The day is read through the planned meal, so the same recipe on two days, or in two slots of one day, has two planned meals and two separate sets of votes (INV-21, BR4, INV-23), and **moving** a proposed meal to another day keeps its votes without any rewrite (INV-17). **Removing** a proposed meal makes the BFF tell Voting to delete that meal's votes and store a short notice ("the planner removed *recipe name*"); the Voter page shows the notice until the window closes, so voters are told why (INV-17). This replaces v4.2's "kept but void" rule.

**Decision D10 (2026-12-29, Anand): link and window lifecycle.** `[ASSUMPTION: the PM confirms the closing rule, Q15]`
- **Link:** created by the planner for one plan (one ISO week, INV-20). The token is long and random, stored hashed, valid 7 days from creation, and the planner can turn it off at any time (INV-16). After expiry or turn-off the link shows "no longer active" and no plan data.
- **Window:** opens when the link is created and lasts one hour (configurable, D12) for the whole plan on the server clock. It closes when the hour ends, when the planner uses "close voting", or when the planner marks a proposed meal chosen (INV-3: "when the planner decides"). Voting stops for all days at once. `[ASSUMPTION: literal reading of INV-3; the PM may prefer per-day closing.]`
- **After the window, until the link expires:** the link shows a read-only view with all votes by name (INV-4) and a "voting has closed" message; a late vote is rejected with that message (REQ-8.5).
- **After the planner chooses:** the chosen meal is marked chosen; the other proposals of that day stay proposed (visible, read-only) until the planner removes them. Choosing never deletes votes.
- **Restart:** window start and end are stored as timestamps (D12), so a service restart does not lose or reset a window.
- A new link for the same plan opens a **new** window only if no active link exists; the planner cannot reopen a closed window `[ASSUMPTION]`.

**Decision D11 (2026-12-29, Anand): voter identity is a device token plus a display name.** On first open the Voter gives a name; the page stores a random voter token in the browser. One vote counts per (voter token, planned meal id) and a changed vote replaces it until the window closes (INV-2). Two different tokens using the same name in one plan are shown with a suffix ("Sam", "Sam (2)") so votes stay distinct. Enforcement is loose by design: a second browser or device is a second voter, accepted for household use (T8). OKR-1 counts distinct voter tokens.

**Decision D12 (2026-12-29, Anand): durable storage and injectable time.**
- Each context persists to its **own** durable store in a local data folder (an embedded database or atomically written files; the choice follows the stack decision, Q19). In-memory-only storage is **not** allowed for Planning, Voting and Productise, because INV-11 and INV-19 require data to survive a restart and windows must survive a service restart. Insights may use a simple log file.
- "Today" comes from the **device** clock in Europe/Brussels in the user app (INV-19). The server never decides which week is current; it only validates that a meal's date lies in its plan's ISO week. The server clock is used only for the vote window and link expiry.
- For demos and tests, configuration can set: the vote-window length (default 3600 s), a fixed "today" for the user app, and a fake server clock. The end-to-end test (C19) uses a short window, so the household run does not wait an hour. The demo week (4 January 2027) is reached by week navigation or the "today" override, never hard-coded.

**Decision D13 (2026-12-29, Anand): the Productise seams.**
- **scaling-service** owns parsing and scaling the recipe's free-text ingredient lines for a people count, and merging identical units across recipes (INV-18, INV-6). It returns normalised lines: ingredient name, amount or "to taste", unit, source recipes. It never changes a recipe.
- **shopping-list-service** owns the list, product matching by Dutch ingredient name (INV-22) and the list/basket mode. Items with no matching product stay on the list, marked "no product found", and are **not** sent to the basket (the User is told). `[ASSUMPTION: PO question REQ-15.1 is still open.]`
- **Pack quantities:** each mock product carries a pack size and unit; the basket line quantity is the number of packs, rounded up (needed amount divided by pack size). A unit that does not match the pack unit stays on the list unmatched. `[ASSUMPTION: the PM adds pack size to the mock catalogue, Q18.]`
- **List lifecycle:** a list is a snapshot of the plan's chosen meals at the moment of productising, with its people count. Changing the people count recomputes the list (REQ-13.2). The plan carries a version number that changes on every edit; if it differs from the version the list was built from, the list shows **"plan changed, refresh"** and is never silently altered. "Productised" stays derived from the list's existence (D5).
- **Still open (PO/PM, not architecture):** how a people count maps to a recipe yielded in pieces ("25 stuks") and how the same ingredient written differently in two recipes is recognised (Q16, Q17).

**Decision D14 (2026-12-29, Anand): deployment shape and the insights scope.**
- **Deployables:** one process per context, with services as internal modules (T1, Q9): `planning`, `voting` (share-link and vote modules), `productise` (scaling and shopping-list modules), `basket-handoff`, `insights`, plus the BFF (which also serves the user app, the voter page and the dashboard as static pages) and **one `mocks` process** that serves the four mock APIs (identity, recipes, products, basket) on separate paths. That is 7 processes, not 11 or more. A module may be split out later only for a clear reason.
- **Basket stub:** the PRD calls E04 a stub screen. The `basket-handoff` module records the hand-off and the mock basket shows the lines; no further basket service is planned.
- **Insights is optional and last in the build order.** The insights context, D7 events and the dashboard (C18, C20) are architect additions with **no PRD requirement and no PO story yet**. They are built only after E04 and only if the PM and PO say yes (Q13); the system must work without them, and events never block a user action.

**Decision D15 (2026-12-29, Anand): the stack.** TypeScript everywhere on Node 22.13 or newer; Fastify for the BFF and the services; React with Vite for the user app, the voter page and the optional dashboard (one project, separate entry points); the SQLite built into Node (`node:sqlite`), **one database file per context**; Vitest for tests. Confirmed after a check on the architect's laptop (Node v22.23.4, `node:sqlite` works, npm registry reachable). Conditions:
1. `node:sqlite` is still experimental: keep it behind a small repository module per context so it can be swapped; set `engines` to `>=22.13`; use WAL mode; silence the experimental warning in the start script.
2. Run TypeScript with `tsx` (or compile it); do not rely on Node's built-in type stripping.
3. The end-to-end test (C19) is a Vitest test against the HTTP APIs, with the injectable clock and a short vote window (D12). Playwright is optional, not required (its browser download may be blocked).
4. "No installs" (INV-19) means: one `npm install` from the registry is fine; no global tools, no Docker, no extra runtimes. Commit the lockfile and keep dependencies few.
5. One npm workspace for the repo and one start script. A small shared package holds the types and the ISO-week and Brussels date routine (T9); it is code, not data, so K11 still holds.
6. Layout `[ASSUMPTION, subject to Q7]`: the contexts and the `mocks` module under `backend/`, the BFF in `bff/`, the React user app in `mobile-app/`.

**Decision D3 (2026-12-29, Anand): BEES is shown in the target diagram only.** For the exercise, developers may use any mock APIs for identity, recipes, products and the basket. No BEES owner is contacted and BEES capabilities are not verified now (Q1, Q11 closed for the exercise).

**Recommendation:** Option C, as directed. Split by **context first**; add services inside a context only when a clear reason exists (T1). Keep everything in one repository with one start script and light per-service storage in development.

## Proposed solution

### Bounded contexts

| Context | Owner | Purpose | Services (proposed) | Owns data |
|---|---|---|---|---|
| **Planning** | ARTX | Weeks, plans, planned meals (suggested, proposed, chosen), suggestions and their approval, final choice. | `plan-service` | Plans, planned meals (recipe `@id`, date, state), plan version |
| **Voting** | ARTX | Share link (7-day expiry, can be turned off), one-hour window, votes, removal notices, popularity. | `share-link-service`, `vote-service` | Share links, voter tokens, votes, window times |
| **Productise** | ARTX | People count, scaling, shopping list, product matching. | `scaling-service`, `shopping-list-service` | People count, scaled list, plan version it was built from |
| **Basket hand-off** | ARTX | Send a list to the existing basket, or keep it as a list. | `basket-handoff-service` | Hand-off status |
| **Insights** *(optional, D14)* | ARTX | Record the events behind OKR-1 to OKR-3 and weekly measures; serve them to the dashboard. | `insights-service`, plus the **insights dashboard** web page (exercise) | Event log, weekly measures |
| **Identity** | Target: BEES · Exercise: mock (two simulated Users, D8) | Who the Xtra User is. | existing BEES / identity mock | External |
| **Recipe catalogue** | Target: BEES `[ASSUMPTION]` · Exercise: mock with the 11 JSON-LD recipes | List recipes, details by `@id`. | existing BEES / recipe mock | External |
| **Product catalogue** | Target: BEES `[ASSUMPTION]` · Exercise: mock | Products for matching list items (PRD: mock catalogue). | existing BEES / product mock | External |
| **Collect and Go basket** | Target: BEES (existing) · Exercise: basket mock | Receive product lines and quantities. | existing BEES / basket mock | External |

For the exercise, all four external contexts are **exercise data behind mocks**, run as one `mocks` process (D14). Mocks serve the same kind of data as BEES so ARTX services call them exactly as they will call BEES, with only the address changing. API and payload design is left to the developers of each context.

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
    MID["Identity mock<br/>two simulated Users"]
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
| What is sent? | Matched products only, as product id and number of packs (rounded up, D13). Unmatched items stay on the list and the User is told. |
| Failure | Basket unavailable: the list is kept and the hand-off can be retried. |

### Data ownership

| Data | Owner | Notes |
|---|---|---|
| Recipe | Recipe catalogue (BEES target; mock in exercise) | Read-only; never copied into a plan (K6, INV-6). |
| Planned meal (own id, date, **meal slot: breakfast, lunch or dinner**, recipe `@id`, **state: suggested, proposed or chosen**, creator) | Planning | Same recipe on two dates = two planned meals (BR4); on one day it is allowed only in different slots, never twice in the same slot (INV-23). Saving the same meal id twice creates one meal only. A move keeps the meal's slot unless the planner changes it. The planner adds meals as **chosen** or **proposed**; another User creates **suggested** meals that the planner approves or rejects (D4, D8). Voters see proposed meals (and meals chosen from a proposal); Productise uses chosen meals only. |
| Plan version | Planning | A number that changes on every edit; Productise compares it to detect a stale list (D13). |
| Plan status (draft, shared, productised) | **Derived by the BFF, not stored** (D5) | From Voting (an active share link exists) and Productise (list exists); draft otherwise. |
| Share link, vote, window, removal notice | Voting | Link is an unguessable token stored hashed, valid 7 days, can be turned off. Window: start and end timestamps. A vote holds plan id, planned meal id, recipe `@id`, voter token, display name, yes/no (D9, D11); no other recipe data. |
| People count, scaled list | Productise | Derived from recipe and people; recipes never changed. The list records the plan version it was built from. |
| Hand-off status | Basket hand-off | Points to the basket. |
| Event log, weekly measures | Insights | Feeds OKR-1 to OKR-3. |
| Product, basket | Product catalogue / Basket (BEES target; mocks in exercise) | External. |

### Numbered capabilities (proposed)

The PRD's four capabilities are **CAP-1 to CAP-4**. The numbered capabilities below (**C1 to C20**) break them into buildable pieces and name the context and service.

| # | Capability | PRD CAP / Epic | Context / services | Source |
|---|---|---|---|---|
| **C1** | Create a plan for **one ISO week** (INV-20), open on the week containing today (device clock, Brussels), step to the previous and next week, and show each day with its planned meals grouped by meal slot (INV-28). A plan crossing a week boundary is two plans. | CAP-1 / E01 | Planning / plan-service, user app | UJ-1, R1, INV-19, INV-20 |
| **C2** | Browse recipes; open a planned meal to see its recipe's details (name, category, yield, ingredients, steps), read from the recipe `@id` at display time and never copied into the plan. A recipe's source is shown as text only and is never followed or fetched. | CAP-1 / E01 | Recipe catalogue (BEES; mock) | R2, R5 |
| **C3** | Add a meal to a day **in a meal slot** (breakfast, lunch or dinner; required) as **chosen** or **proposed** (to be voted on); several different recipes per slot and the same recipe in different slots allowed; the same recipe twice in one slot, a missing slot, an invalid recipe or a date outside the week is rejected with a message and nothing saved; saving the same meal twice creates one meal; empty days valid. | CAP-1 / E01 | Planning / plan-service | UJ-1, BR1 to BR5, INV-13, INV-23, INV-28 |
| **C4** | Persist the plan and restore it on return. | CAP-1 / E01 | Planning / plan-service | R3, K8 |
| **C5** | A User who is not the planner suggests a meal into someone else's plan; the planner approves (becomes proposed or chosen) or rejects it (D8). | CAP-2 / E02 | Planning / plan-service, identity mock | INV-15, REQ-11 |
| **C6** | Move (within the same week) or remove a planned meal without touching the recipe. Removing a proposed meal discards its votes and leaves a notice; moving keeps them (D9). | CAP-1 / E01 | Planning / plan-service, Voting | R4, BR6, INV-12, INV-17 |
| **C7** | Create a share link for one plan (one week), valid 7 days, unguessable; the planner can turn it off (D10). | CAP-2 / E02 | Voting / share-link-service | UJ-2, INV-16, INV-20 |
| **C8** | Voter opens the link, gives a name and gets a device token (no login); voting only (D11). | CAP-2 / E02 | Voting / share-link-service, BFF | INV-5, INV-21 |
| **C9** | Voter votes yes/no once per recipe and day (per planned meal) and may change the vote until the window closes; a late vote is refused with a message. | CAP-2 / E02 | Voting / vote-service | INV-2, REQ-8.5 |
| **C10** | Everyone with the link sees everyone's votes by name, also after the window closes until the link expires. | CAP-2 / E02 | Voting / vote-service | INV-4, INV-16 |
| **C11** | One-hour window for the whole plan from link creation; closes after the hour, on "close voting" or when the planner chooses (D10); popularity = yes minus no, ties shown as tied. | CAP-2 / E02 | Voting / vote-service | INV-3, INV-14 |
| **C12** | User marks a proposed meal **chosen** (state change in Planning, which closes the window) whatever the votes are; with no votes, chooses alone; may add more meals to the day. | CAP-1, CAP-2 / E01, E02 | Planning, Voting | INV-1, INV-3a, INV-13 |
| **C13** | Set how many people eat; scale ingredient amounts (recipe unchanged), "to taste" items unscaled, piece yields rounded up, same units merged, one decimal (D13). | CAP-3 / E03 | Productise / scaling-service | INV-6, INV-18 |
| **C14** | Generate a shopping list from the plan's **chosen** meals only; recompute when the people count changes; show "plan changed, refresh" if the plan changed afterwards (D13). | CAP-3 / E03 | Productise / shopping-list-service | UJ-1 |
| **C15** | Match list items to the (mock) product catalogue by Dutch ingredient name; unmatched items stay on the list, marked; English labels (INV-22). | CAP-3 / E03 | shopping-list-service → Product catalogue | K5, INV-22 |
| **C16** | Keep the list for a physical store (list mode). | CAP-4 / E04 | Productise / shopping-list-service | UJ-1 |
| **C17** | Send the matched lines of the list (product id, packs) to the existing Collect and Go basket (stub in the exercise, shown on a basket screen). | CAP-4 / E04 | Basket hand-off / basket-handoff-service | K13, D13 |
| **C18** | **Optional (D14):** record the events behind OKR-1 to OKR-3 and CM-3 (plan created, meal chosen or removed, plan shared, vote cast with an anonymous voter token id, plan productised, list sent to basket; see D7) and show weekly measures. Not in the PRD or PO backlog yet; needs a PM/PO yes (Q13). | all | Insights / insights-service | K12 |
| **C19** | End-to-end test of the whole flow, plan to basket: the solo run (UJ-1) and the household run (UJ-2), using a short vote window (D12). | CAP-4 / E04 | all contexts (with mocks) | PRD scope, REQ-17 |
| **C20** | **Exercise, optional (D14):** insights dashboard, a read-only web page for the PM and PO: OKR-1 to OKR-3 against Passable / Good / Excellent, the plan-to-basket funnel (plans, shared, voted, productised, sent to basket) and the weekly trend. | all | Insights / dashboard page, insights-service | K14 |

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
    C5
  end
  subgraph E03["E03 Productise · CAP-3"]
    C13 --> C14 --> C15
  end
  subgraph E04["E04 List to basket · CAP-4"]
    C16
    C17
    C19
  end
  C18["C18 Record insight events (optional)"]
  C20["C20 Insights dashboard (optional)"]
  C18 --> C20
  C4 --> C5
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
  BFF-->>V: read-only view with votes and a "voting has closed" message
  U->>BFF: see popularity, choose meal
  BFF->>PS: mark meal chosen (also closes voting, D10)

  Note over U,SH: Path 2: nobody votes (INV-3a)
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
- Link unknown, expired (7 days) or turned off: the page says the link is no longer active and shows no plan data (D10).
- Window closed (hour over, "close voting", or the planner chose): Voter sees a read-only view with all votes by name and a "voting has closed" message; a late vote is refused (D10).
- Same voter votes twice: one vote counts per voter token and planned meal; a changed vote replaces the earlier one until the window closes (INV-2, D11).
- Planner removes a proposed meal while voting is open (INV-17): its votes are discarded and voters see a notice saying why. Planner moves it to another day: its votes stay (D9).
- Planner approves or rejects a suggestion: approved becomes proposed or chosen; rejected is deleted (D8). Voters never see suggestions.
- Vote window start (PM decision, PO question 5): it opens when the share link is created and runs one hour on the server clock; start and end times are stored, so a restart does not reset it (D12).
- Plan edited after the list was built: the list shows "plan changed, refresh" and is not altered silently (D13).
- Basket line with no matching product: it stays on the list, marked, and is not sent (D13).
- No votes after the window: User chooses alone (INV-3a).
- Basket unavailable: the list is kept; hand-off can be retried.

**Consistency:** each context is the single source of truth for its data. Across contexts we accept **eventual consistency** (e.g. a plan references a recipe `@id` checked when saved and again when shown). Vote writes enforce the one-vote rule and window on the server clock. No distributed transactions: multi-step actions are retried or shown out of date, never half-applied silently. Insights events are best effort and must never block or fail a user action.

## Operational and security posture

- **Identity (User):** BEES identity in the target; two simulated Users from the identity mock in the exercise (a planner and a second User who can suggest, D8). `[ASSUMPTION]`
- **Voters (no login):** capability link with a long random token; anyone with the link can vote (accepted by the PM). Voters hold a name or device token only. The BFF enforces that Voters can never add meals or productise (INV-5), not just the UI.
- **Service-to-service:** internal calls authenticated by a service token or network boundary `[ASSUMPTION; decide with the platform team]`; no service trusts a client-supplied role.
- **Abuse:** loose vote enforcement allows repeat voting; accepted for households. Rate-limit votes, cap names, validate ids and dates, render names and recipe text as text only.
- **Privacy:** plans and votes reveal eating habits; link expiry and the one-hour window limit exposure. Insights stores counts and ids, not names. `[ASSUMPTION: no GDPR work for the exercise; flag before real use.]`
- **Insights dashboard (exercise, K14):** one read-only web page served through the BFF. It shows counts and ratios only (no names), so it can be opened by the PM and PO without a login in the exercise. `[ASSUMPTION: the exercise needs no real access control; a real release would restrict it to the PM and PO.]` Which charts it shows is a PM/PO decision (Q13); the starting set is in C20.
- **Telemetry for OKRs (K12):** insights-service records the events listed in D7 and computes OKR-1 (shared plans with at least 2 distinct voters), OKR-2 (plans with 3 or more meals that are productised) and OKR-3 (lists sent to the basket) weekly. CM-1 (first plan stays fast) is measured by a first-use task, not in production.
- **Observability:** a correlation id from the BFF through every service call and external call, structured logs per service, a health endpoint per service.
- **Time:** "today" and the opening week come from the device clock in Europe/Brussels (INV-19); the server validates dates against the plan's ISO week and owns only the vote window and link expiry (server clock). Week and window logic live in one tested place per context. Window length, server clock and "today" can be overridden by configuration for tests and demos (D12, K16).
- **Persistence:** each context writes to its own durable store; no context depends on in-memory state across a restart (D12).
- **Link security:** share-link tokens are random, stored hashed, expire after 7 days and can be revoked; the voter page and the voter route never reveal planner-only data (INV-5, INV-16).
- **Interfaces:** API shapes, payloads and test approach per service are developer decisions made when each context is built. The architecture requires only that a mock and the real BEES API are interchangeable, with only the address changing.
- **No AI/probabilistic components.**

## Rollout and risks

**Rollout:** exercise only. Order: mocks first, then E01 (Planning), then E03 (Productise) and E02 (Voting) in the order the PO confirms (the PO suggests E03 before E02; the capability dependencies allow either, since C13 needs only C4), then E04 (Basket hand-off and end-to-end test). Insight events and the dashboard are **optional and come last** (D14), added only if the PM and PO ask for them. Real BEES is wired in later by changing the BEES address in configuration. No production deployment.

| # | Risk | Mitigation |
|---|---|---|
| T1 | **Over-splitting.** Many microservices for a short workshop mean many processes and ports. | Per D14: one deployable per context with services as internal modules, and one `mocks` process: 7 processes in total (BFF, planning, voting, productise, basket-handoff, insights, mocks). Split out only when it earns it. Same repo, one start script. |
| T2 | **Runtime and locked-down laptop.** Several services plus mocks may be blocked or heavy. | Per D1, everything runs on localhost from one start script. Node 22 and Python 3.12 are installed; Docker is not. One runtime for all services (stack: D15); **durable** embedded or file storage per context (D12); avoid containers unless already available. |
| T3 | **BEES unknown or changing; mocks drift.** | BEES is well defined and owned by the same team; developers keep mocks aligned and re-check when BEES changes. |
| T4 | **Scaling free-text ingredients.** Recipes are Dutch text strings ("300 g arborio- of carnarolirijst", "2 el geraspte pecorino", "pompoenpitolie" with no amount); yields vary ("4 personen", "25 stuks"). INV-6 forbids changing the recipe. | Decide a scaling rule (scale parseable leading amounts; show the rest unscaled and flagged; define pieces vs persons). Needs PO and analyst rules. |
| T5 | **Product matching** from free text to the mock catalogue. | Mock covers the 11 recipes' ingredients; unmatched items stay on the list. |
| T6 | **Distributed failures and consistency** between contexts. | Timeouts, retries, idempotent writes, clear partial-failure messages. |
| T7 | **One-hour window and clocks.** A real hour makes demos and the household end-to-end test slow. | Server clock for the window; start and end stored durably so a restart keeps it; window length and clock configurable for tests and demos (D12). |
| T8 | **Loose voter identity** allows repeat voting. | Accepted by PM; document; rate-limit. |
| T9 | **ISO week/year errors** around New Year (1 to 3 Jan 2027 = 2026-W53) and Brussels time. | One tested date routine in Planning; acceptance example on those dates. |
| T10 | **Scope risk:** large initiative for a short workshop; beyond the brief. | Thin slices in the order E01, E03, E02, E04; confirm deviation with the facilitator (OQ-4). Insights is optional (D14). |
| T11 | **Rules decided silently.** Several meals per day, vote changes, the same recipe twice on a day and double save are now decided by the PM and PO (INV-2, INV-13, INV-23, INV-28). Architect defaults (D8 to D14) could still be mistaken for product decisions. | Each default is marked as an assumption and listed in the open questions. |
| T13 | **Free-text ingredients cannot be merged reliably** and a people count does not map to piece yields. | Rules come from the PO/PM (Q16, Q17); until then unparseable lines stay unscaled and flagged. |
| T14 | **Suggestions need a second identity** and one more meal state. | Two mock Users and the `suggested` state in Planning (D8); if cut, only C5 is dropped. |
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
| Q3 | **Closed (PRD v1.5.0, INV-15).** Suggestions into someone else's plan are in scope; the planner approves. Design: D8. | Rik (PM) | Done |
| Q4 | **Closed (PRD INV-23, INV-28).** A voter may change a vote until the window closes (INV-2); several meals per day are allowed (INV-13); the same recipe twice on a day only in different meal slots; saving twice creates one meal. | PM / PO | Done |
| Q5 | **Closed (PRD).** Household only. | Rik (PM) | Done |
| Q6 | Scaling rule for free-text ingredients and pieces vs persons: see Q16 and Q17. | PO / PM | Before E03 |
| Q7 | Is the User app a new app or inside an existing Xtra app? Also needed: the screens (week view, recipe browse and details, propose and choose, share and tally, people count and list, basket stub, voter page); UX has not produced them yet. | Rik / facilitator / UX | Before E01 |
| Q8 | **Closed (PRD INV-16, D10).** Link expires after 7 days; planner can turn it off. | PM | Done |
| Q9 | **Default adopted in D14:** one deployable per context with services as internal modules, plus one `mocks` process. Confirm with the team. | Anand / team | Before story slicing |
| Q10 | Narrowed by D1: confirm localhost ports are allowed, and optionally whether a phone on the same network can reach the laptop (nice to have). Runtime: Node 22 and Python 3.12 present, no Docker. | Anand / facilitator | Before E01 build |
| Q11 | **Closed for the exercise (D3).** The basket hand-off proposal (PRD OQ-3) stands as the architect's proposal; the exercise uses the basket mock. Confirm with the BEES owner before real wiring. | Anand | Not needed for the exercise |
| Q12 | **Closed (2026-12-29).** Who formally approves this design? Anand (architecture), Rik (scope and OKR numbers) and the PO (epic and story slicing), as in the approver table. | Anand | Done |
| Q14 | The handoff says the **PM** defines the mock product catalogue (Dutch names, matched by name lookup). It does not exist yet in `initiative-store/`. Architect owns only the interface (a mock and the real BEES API stay interchangeable). | Rik (PM) | Before E03 |
| Q13 | Are the insights context, events and dashboard (C18, C20) wanted at all? They have no PRD requirement or PO story. If yes: which charts, and is the dashboard needed in the target view? | Rik (PM) / PO | Before E01 build |
| Q15 | Does the planner's decision close voting for the **whole plan** (literal INV-3, my default in D10) or only for the day decided? | Rik (PM) | Before E02 |
| Q16 | How does the people count map to a recipe yielded in pieces ("25 stuks", "6 stuks")? INV-18 says "in proportion", but to what? | PO / PM | Before E03 |
| Q17 | How is the same ingredient written differently in two recipes recognised so the list merges it (PO REQ-14.5)? | PO / PM | Before E03 |
| Q18 | Does the mock product catalogue carry a **pack size and unit**, so basket quantities become packs (D13)? What is shown for an item with no matching product (PO REQ-15.1)? | Rik (PM) / PO | Before E03 |
| Q19 | **Closed (D15, 2026-12-29).** TypeScript on Node 22.13+, Fastify, React with Vite, `node:sqlite` (one file per context), Vitest. | Anand / team | Done |
| Q20 | The PO workbook still lists OQ-3 as open and blocking E02 and E04 (US-14, US-31, REQ-7.4, REQ-16.2, INV-3 "Unknown"). OQ-3 is settled by D1 and D3. The PO should update it; OQ-4 (facilitator) is still open. | PO (Suresh) | Before E02 stories |

## Change log

| Version | Date | Change |
|---|---|---|
| 5.2.0 | 2026-12-29 | Added the **meal slot** (breakfast, lunch, dinner) to the planned meal (D4, data ownership, C1, C3, D9), after the PM's INV-23 and INV-28 and the developer's US-05. Closed Q4 and rewrote T11. Other PM and PO answers (Q2, Q7, Q13 to Q17, dropping insights) are not yet applied. |
| 5.1.0 | 2026-12-29 | Added D15 (the stack: TypeScript on Node 22.13+, Fastify, React with Vite, `node:sqlite`, Vitest, with six conditions) and closed Q19. |
| 5.0.0 | 2026-12-29 | Aligned with PRD v1.5.0 and the PO handoff answers. Fixed: suggestions now in scope (C5, D8); removing a proposed meal discards votes, moving keeps them (D9, replaces "kept but void"); a plan is exactly one ISO week (C1); "today" from the device clock (K7, D12); link expiry and turn-off (C7, D10). Added D8 to D14 (suggestions, vote record, link and window lifecycle, voter identity, durable storage and injectable time, Productise seams, deployment shape with insights optional), K15, K16, T13, T14 and questions Q15 to Q20. Closed Q3, Q5, Q8; narrowed Q4. |
| 4.2.0 | 2026-12-29 | Previous draft (D1 to D7, C1 to C20). |
