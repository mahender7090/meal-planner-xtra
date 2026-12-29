---
title: "Collaborative Meal Planner: High-Level Solution Design"
template: solution-design
version: 5.4.0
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
> Very high-level draft on the PM's PRD (v1.5.0, draft; OKR numbers still unreviewed). It shows **two views of one architecture**: the **target** view, where existing capabilities come from Xtra BEES, and the **exercise** view, where all backend data is exercise data served by mocks. The ARTX services are identical in both. Items tagged `[ASSUMPTION: ...]` are unconfirmed.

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

A User plans meals, optionally shares a link so Voters (no login) vote per meal and day, then decides, sets how many people eat, and gets a scaled shopping list that can go to the existing Collect and Go basket. The backend is split into **bounded contexts**, each owning its data and its own small set of microservices. Capabilities that already exist in Xtra (identity, recipes, products, basket) live in **Xtra BEES** and are called **directly** by ARTX services; there is no anti-corruption layer. **For this exercise all backend data is exercise data, so every BEES capability is replaced by a mock that serves the same kind of data**; switching to real BEES later is a configuration change. Capabilities C1 to C20 map to the PRD's CAP-1 to CAP-4 and epics E01 to E04. Insights, events and the dashboard were dropped by the PM (PRD "Never", 2026-12-29). Everything runs as six processes on one machine (D14), with durable storage per context and an injectable clock for demos and tests (D12). Main open item for the architect: how the list reaches the existing basket (PRD OQ-3), proposed below.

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
| K12 | *Dropped (PM, 2026-12-29).* No events are recorded for the OKRs; they are checked by the exercise checks in the PRD. | PRD OKRs |
| K13 | Reuse the **existing** Collect and Go basket; never build a new basket, checkout or payment. | PRD scope |
| K14 | *Dropped (PM, 2026-12-29).* There is no insights dashboard in the exercise (PRD "Never"). | PRD Scope |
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

**Decision D4 (2026-12-29, Anand; revised v5.0 and v5.2): a planned meal carries a meal slot and a state, held by Planning.** The **meal slot** is breakfast, lunch or dinner (INV-28): every planned meal has exactly one, and a slot may hold several different recipes (for example a dinner of starter, main and dessert). The same recipe may be on one day twice only in different slots; the same recipe twice in the same slot of the same day is refused and nothing is saved (INV-23). The **state** is suggested, proposed or chosen. Voting owns only votes, which point at a planned meal id. The planner adds a meal as **chosen** (no vote needed) or **proposed** (to be voted on); the client states which, and the BFF accepts `proposed` only from the planner. A User who is not the planner creates a **suggested** meal (D8). The planner marks a winner **chosen** and may add more meals to the day (INV-13). Voters see proposed meals (and meals chosen from a proposal, read-only); they never see suggested meals or meals the planner added directly as chosen. Productise uses chosen meals only. Several chosen meals per day are allowed. There is **no "solo plan" flag**: a meal is chosen or proposed because the planner said so when adding it (INV-29). Sharing never changes an existing meal's state, and a chosen meal never goes back to proposed; the planner removes it and adds it again (INV-37). A move may change the day and the slot (INV-23 still applies). Tied meals are shown in the order they were proposed (INV-37). `[ASSUMPTION: productising a plan with no chosen meal is refused with a message; PM and PO decide, analyst S3, Q21.]`

**Decision D5 (2026-12-29, Anand): the plan status (draft, shared, productised) is derived, never stored.** The BFF works it out on request: *shared* if a share link has **ever been created** for the plan (asked of Voting; the plan stays shared after the link ends, INV-37), *productised* if a shopping list exists for it (asked of Productise), otherwise *draft*. Each context stays the only owner of its own facts and there is no second write that could fail halfway. If a context is unreachable, the BFF shows the status as unknown rather than guessing. A stored copy in Planning can be added later only if listing plans becomes slow.

**Decision D6 (2026-12-29, Anand): the Voter sees proposed meals through a live, read-only read.** A share link points at a plan id. On each page load the BFF reads the proposed meals from plan-service through a **voter-only, read-only route** and the recipe names from the recipe catalogue; Voting stores no copy of plan data. That route returns only proposed meals (and meals chosen from a proposal) with the tally, never other planner data and never suggested meals (INV-5). If plan-service is unreachable, the Voter sees a clear message and cannot vote. If the planner removes a proposal, its votes are discarded and the Voter sees a notice that says why (D9, INV-17).

**Decision D7 (2026-12-29, Anand): withdrawn.** v4.2 proposed insights built from events. The PM dropped the insights dashboard, events and context on 2026-12-29 (PRD "Never", handoff SD-Q13), so no events are sent and there is no insights context. The OKRs are checked by the exercise checks in the PRD. The decision number is kept so references stay valid.

**Decision D8 (2026-12-29, Anand): suggestions live in Planning; the identity mock has two simulated Users.** A suggestion is a planned meal in state `suggested`, owned by the plan's planner and created by another logged-in User; there is no separate suggestion-service. The planner approves it, which makes it a `proposed` meal in a slot the planner picks (INV-36), and may do so after the window has closed, or rejects it (it is deleted). The BFF takes the User from identity, never from the client, and refuses `suggested` from the planner and `proposed` or `chosen` from anyone else. Suggested meals are invisible to Voters and to Productise. The identity mock serves **two** simulated Users (a planner and a second User) so the flow can be shown; Voters are not Users. Covers PRD INV-15, REQ-11, US-22 and US-23.

**Decision D9 (2026-12-29, Anand): a vote points at a planned meal id; removing discards, moving keeps.** A vote record holds plan id, planned meal id, recipe `@id`, voter token, voter display name, yes or no and a timestamp. The day is read through the planned meal, so the same recipe on two days, or in two slots of one day, has two planned meals and two separate sets of votes (INV-21, BR4, INV-23), and **moving** a proposed meal to another day keeps its votes without any rewrite (INV-17). **Removing** a proposed meal makes the BFF tell Voting to delete that meal's votes and store a short notice ("the planner removed *recipe name*"); the Voter page shows the notice until the window closes, so voters are told why (INV-17). Votes freeze when the window closes (INV-35). This replaces v4.2's "kept but void" rule.

**Decision D10 (2026-12-29, Anand): link and window lifecycle.** `[CONFIRMED by the PM, INV-24: the planner's decision closes voting for the whole plan]`
- **Link:** created by the planner for one plan (one ISO week, INV-20). The token is long and random, stored hashed, valid 7 days from creation, and the planner can turn it off at any time (INV-16). After expiry or turn-off the link shows "no longer active" and no plan data.
- **Window:** opens when the link is created and lasts one hour (configurable, D12) for the whole plan on the server clock. It closes when the hour ends, when the planner uses "close voting", or when the planner marks a proposed meal chosen (INV-3: "when the planner decides"). Voting stops for all days at once.
- **After the window, until the link expires:** the link shows a read-only view with all votes by name (INV-4) and a "voting has closed" message; a late vote is rejected with that message (REQ-8.5).
- **After the planner chooses:** the chosen meal is marked chosen; the other proposals of that day stay proposed (visible, read-only) until the planner removes them. Choosing never deletes votes.
- **Restart:** window start and end are stored as timestamps (D12), so a service restart does not lose or reset a window.
- The planner may **share the plan again** after a link has expired or been turned off: a new link and a **new** one-hour window (INV-37). The old window is never reopened. `[ASSUMPTION: one active link per plan at a time.]`
- **Boundaries (U-V6, INV-3, INV-37):** the window ends at the closing time and a vote at exactly that time is refused; a link works up to, but not including, 7 days after it was created. Window and link checks use the server clock (injectable, D12).

**Decision D11 (2026-12-29, Anand): voter identity is a device token plus a display name.** The token identifies the voter; the name is only a label (INV-31). On first open the Voter gives a name; the page stores a random voter token in the browser. One vote counts per (voter token, planned meal id) and a changed vote replaces it until the window closes (INV-2). Two different tokens using the same name in one plan are shown with a suffix ("Sam", "Sam (2)") so votes stay distinct. Enforcement is loose by design: a second browser or device is a second voter, accepted for household use (T8). OKR-1 counts distinct voter tokens.

**Decision D12 (2026-12-29, Anand): durable storage and injectable time.**
- Each context persists to its **own** durable store in a local data folder (an embedded database or atomically written files; the choice follows the stack decision, Q19). In-memory-only storage is **not** allowed for Planning, Voting and Productise, because INV-11 and INV-19 require data to survive a restart and windows must survive a service restart.
- "Today" comes from the **device** clock in Europe/Brussels in the user app (INV-19). The server never decides which week is current; it only validates that a meal's date lies in its plan's ISO week. The server clock is used only for the vote window and link expiry.
- For demos and tests, configuration can set: the vote-window length (default 3600 s), a fixed "today" for the user app, and a fake server clock. The end-to-end test (C19) uses a short window, so the household run does not wait an hour. The demo week (4 January 2027) is reached by week navigation or the "today" override, never hard-coded.

**Decision D13 (2026-12-29, Anand): the Productise seams.**
- **scaling-service** owns parsing the recipe's free-text ingredient lines and scaling them for the people count and the batches (INV-25, INV-6). It returns normalised lines: ingredient name, amount or "to taste", unit, source recipes. It never changes a recipe. All arithmetic goes through the quantity module (D17).
- **shopping-list-service** owns the list, product matching by Dutch ingredient name (INV-22) and the list/basket mode. Items with no matching product stay on the list, marked "no product found", and are **not** sent to the basket (the User is told). (decided by the PM and PO: INV-26, INV-27).
- **Pack quantities:** each mock product carries a pack size and unit; the basket line quantity is the number of packs, rounded up (needed amount divided by pack size). A unit that does not match the pack unit stays on the list unmatched. Decided: INV-27 and the PO's answer to SD-Q18. A draft catalogue is in `mock-product-catalogue.md` (pack sizes are placeholders).
- **List lifecycle:** a list is a snapshot of the plan's chosen meals at the moment of productising, with its people count and batches. Changing the people count recomputes the list (REQ-13.2). The plan carries a version number that changes on every edit; if it differs from the version the list was built from, the list shows **"plan changed, refresh"** and is never silently altered. "Productised" stays derived from the list's existence (D5).
- **Rules decided by the PM (INV-25, INV-26, INV-32 to INV-34):** a recipe yielded in persons scales by the people count (default 4, whole numbers 1 to 20, anything else refused with a message). A recipe yielded in pieces without persons ("25 stuks") is **not** scaled by people; the planner sets a number of batches (default 1). Countable lines (eggs, shallots, onions, "teentjes", "takjes") round up to whole units. Lines that match the same mock product merge, and merging happens **before** rounding; rounding is half up to one decimal; packs are counted from the exact amount. Units convert only within a family (ml, cl, dl, l; g, kg), never el or kl. A "to taste" line stays on the list without quantity, does not merge and does not go to the basket. Name matching drops a leading unit word ("takjes tijm" matches tijm), splits "X en Y" into two lines, ignores spaces around a hyphen, treats teentje and teentjes as one unit, and leaves water off the list. A line that cannot go to the basket stays on the list marked "no product found" or "unit does not match" (INV-30).

**Decision D14 (2026-12-29, Anand; revised v5.3): deployment shape.**
- **Deployables:** one process per context, with services as internal modules (T1, Q9): `planning`, `voting` (share-link and vote modules), `productise` (scaling and shopping-list modules), `basket-handoff`, plus the BFF (which also serves the user app and the voter page as static pages) and **one `mocks` process** that serves the four mock APIs (identity, recipes, products, basket) on separate paths. That is **6 processes**, not 11 or more. A module may be split out later only for a clear reason.
- **Basket stub:** the PRD calls E04 a stub screen. The `basket-handoff` module records the hand-off and the mock basket shows the lines; no further basket service is planned.
- **No insights context.** The insights service, the D7 events and the dashboard (C18, C20) were dropped by the PM on 2026-12-29. Nothing in the design depends on them.

**Decision D15 (2026-12-29, Anand): the stack.** TypeScript everywhere on Node 22.13 or newer; Fastify for the BFF and the services; React with Vite for the user app, the voter page and the optional dashboard (one project, separate entry points); the SQLite built into Node (`node:sqlite`), **one database file per context**; Vitest for tests. Confirmed after a check on the architect's laptop (Node v22.23.4, `node:sqlite` works, npm registry reachable). Conditions:
1. `node:sqlite` is still experimental: keep it behind a small repository module per context so it can be swapped; set `engines` to `>=22.13`; use WAL mode; silence the experimental warning in the start script.
2. Run TypeScript with `tsx` (or compile it); do not rely on Node's built-in type stripping.
3. The end-to-end test (C19) is a Vitest test against the HTTP APIs, with the injectable clock and a short vote window (D12). Playwright is optional, not required (its browser download may be blocked).
4. "No installs" (INV-19) means: one `npm install` from the registry is fine; no global tools, no Docker, no extra runtimes. Commit the lockfile and keep dependencies few.
5. One npm workspace for the repo and one start script. A small shared package holds the types and the ISO-week and Brussels date routine (T9); it is code, not data, so K11 still holds.
6. Layout `[ASSUMPTION, subject to Q7]`: the contexts and the `mocks` module under `backend/`, the BFF in `bff/`, the React user app in `mobile-app/`.

**Decision D16 (2026-12-29, Anand): rulings on the developer's first slices (US-01, US-03, US-05).** Olivier's result notes asked for confirmation:
- **A date outside the plan's week is refused in the storage module of Planning (confirmed).** The BFF also validates, but the store is the last line, so a wrong date can never be saved (BR1, K8).
- **The BFF may read the full recipe list for names (confirmed for the exercise).** The catalogue has 11 recipes. The design still says recipes are read **by `@id`**; before real BEES wiring the BFF must ask for single recipes.
- **A repeated save succeeds when the catalogue is down (confirmed).** The meal is already saved, so "not saved" would be false. The planned meal id is generated by the client in lower case and acts as the **idempotency key**: saving the same id twice creates one meal (INV-23).
- **The root `package.json` has no `"type": "module"` (confirmed).** It would break the scripts in `.claude/hooks/`; each program folder sets its own.
- **The same recipe twice in one slot is refused with a message and nothing is saved (INV-23).**
- **Node minimum.** D15 keeps `>=22.13`, but the tests have not run on 22.13, only on newer versions. Until someone runs `npm test` on 22.13, the verified minimum is the lowest version the developer actually tested; Olivier states it in `backend/README.md`. This architect laptop runs v22.23.4.

**Decision D17 (2026-12-29, Anand): all quantity arithmetic lives in one module of the Productise process.** Analyst questions U-P3 and U-P8 asked where unit conversion and rounding live, so two developers do not build two calculators. Productise is one deployable (D14), so scaling-service and shopping-list-service call **one pure `quantities` module** (no I/O, fully unit-tested) for: unit families and conversion (INV-33), scaling, round-up of countable lines, merging, half-up rounding to one decimal, and pack counts from the exact amount (INV-32). The two services keep their own jobs: scaling-service parses and scales recipe lines; shopping-list-service matches products (INV-33), merges by product and builds basket lines. Nothing else in the repo does quantity arithmetic. The module takes the matching and unit tables as data, so a rule change is a data change.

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
  end

  BFF --> PS
  BFF --> SL
  BFF --> VS
  BFF --> SC
  BFF --> SH
  BFF --> BH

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
  UA --> BFF
  VP --> BFF
  BFF["BFF / API gateway"]

  subgraph ARTX["ARTX bounded contexts (same as target)"]
    PS[plan-service]
    SL[share-link-service]
    VS[vote-service]
    SC[scaling-service]
    SH[shopping-list-service]
    BH[basket-handoff-service]
  end

  BFF --> PS
  BFF --> SL
  BFF --> VS
  BFF --> SC
  BFF --> SH
  BFF --> BH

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
- Services in different contexts talk only through published APIs, never another context's database (K11).
- ARTX services call BEES **directly**. BEES is well defined and will be managed by the same team, so there is no anti-corruption layer. The trade-off: ARTX code now depends on BEES's own concepts, accepted by the architect.
- In the exercise a mock serves the same kind of data at the BEES address. The mock/real swap is a configuration change, not a code change.
- `[ASSUMPTION: synchronous calls between services in the first slice. Developers decide.]`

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
| Plan status (draft, shared, productised) | **Derived by the BFF, not stored** (D5) | From Voting (a share link has ever been created) and Productise (list exists); draft otherwise. |
| Share link, vote, window, removal notice | Voting | Link is an unguessable token stored hashed, valid 7 days, can be turned off. Window: start and end timestamps. A vote holds plan id, planned meal id, recipe `@id`, voter token, display name, yes/no (D9, D11); no other recipe data. |
| People count, scaled list | Productise | Derived from recipe and people; recipes never changed. The list records the plan version it was built from. |
| Hand-off status | Basket hand-off | Points to the basket. |
| Product, basket | Product catalogue / Basket (BEES target; mocks in exercise) | External. |

### Numbered capabilities (proposed)

The PRD's four capabilities are **CAP-1 to CAP-4**. The numbered capabilities below (**C1 to C20**) break them into buildable pieces and name the context and service.

| # | Capability | PRD CAP / Epic | Context / services | Source |
|---|---|---|---|---|
| **C1** | Create a plan for **one ISO week** (INV-20), open on the week containing today (device clock, Brussels), step to the previous and next week, and show each day with its planned meals grouped by meal slot (INV-28). A plan crossing a week boundary is two plans. | CAP-1 / E01 | Planning / plan-service, user app | UJ-1, R1, INV-19, INV-20 |
| **C2** | Browse recipes; open a planned meal to see its recipe's details (name, category, yield, ingredients, steps), read from the recipe `@id` at display time and never copied into the plan. A recipe's source is shown as text only and is never followed or fetched. | CAP-1 / E01 | Recipe catalogue (BEES; mock) | R2, R5 |
| **C3** | Add a meal to a day **in a meal slot** (breakfast, lunch or dinner; required) as **chosen** or **proposed** (to be voted on); several different recipes per slot and the same recipe in different slots allowed; the same recipe twice in one slot, a missing slot, an invalid recipe or a date outside the week is rejected with a message and nothing saved; saving the same meal twice creates one meal; empty days valid. | CAP-1 / E01 | Planning / plan-service | UJ-1, BR1 to BR5, INV-13, INV-23, INV-28 |
| **C4** | Persist the plan and restore it on return. | CAP-1 / E01 | Planning / plan-service | R3, K8 |
| **C5** | A User who is not the planner suggests a meal into someone else's plan; the planner approves (becomes proposed, in a slot the planner picks, INV-36) or rejects it (D8). | CAP-2 / E02 | Planning / plan-service, identity mock | INV-15, REQ-11 |
| **C6** | Move (within the same week) or remove a planned meal without touching the recipe. Removing a proposed meal discards its votes and leaves a notice; moving keeps them (D9). | CAP-1 / E01 | Planning / plan-service, Voting | R4, BR6, INV-12, INV-17 |
| **C7** | Create a share link for one plan (one week), valid 7 days, unguessable; the planner can turn it off (D10). | CAP-2 / E02 | Voting / share-link-service | UJ-2, INV-16, INV-20 |
| **C8** | Voter opens the link, gives a name and gets a device token (no login); voting only (D11). | CAP-2 / E02 | Voting / share-link-service, BFF | INV-5, INV-21 |
| **C9** | Voter votes yes/no once per recipe and day (per planned meal) and may change the vote until the window closes; a late vote is refused with a message. | CAP-2 / E02 | Voting / vote-service | INV-2, REQ-8.5 |
| **C10** | Everyone with the link sees everyone's votes by name, also after the window closes until the link expires. | CAP-2 / E02 | Voting / vote-service | INV-4, INV-16 |
| **C11** | One-hour window for the whole plan from link creation; closes after the hour, on "close voting" or when the planner chooses (D10); popularity = yes minus no, ties shown as tied. | CAP-2 / E02 | Voting / vote-service | INV-3, INV-14 |
| **C12** | User marks a proposed meal **chosen** (state change in Planning, which closes the window) whatever the votes are; with no votes, chooses alone; may add more meals to the day. | CAP-1, CAP-2 / E01, E02 | Planning, Voting | INV-1, INV-3a, INV-13 |
| **C13** | Set how many people eat (default 4, 1 to 20) and, for piece-yield recipes, the number of batches (default 1); scale ingredient amounts (recipe unchanged) by the rules in D13 and D17. | CAP-3 / E03 | Productise / scaling-service | INV-6, INV-18 |
| **C14** | Generate a shopping list from the plan's **chosen** meals only (INV-29; a plan with none is refused with a message, Q21); recompute when the people count changes; show "plan changed, refresh" if the plan changed afterwards (D13). | CAP-3 / E03 | Productise / shopping-list-service | UJ-1 |
| **C15** | Match list items to the (mock) product catalogue by Dutch ingredient name using the matching rules of INV-33; merge lines that match the same product; unmatched items stay on the list, marked; English labels (INV-22). | CAP-3 / E03 | shopping-list-service → Product catalogue | K5, INV-22 |
| **C16** | Keep the list for a physical store (list mode). | CAP-4 / E04 | Productise / shopping-list-service | UJ-1 |
| **C17** | Send the matched lines of the list (product id, packs) to the existing Collect and Go basket (stub in the exercise, shown on a basket screen). | CAP-4 / E04 | Basket hand-off / basket-handoff-service | K13, D13 |
| **C18** | *Dropped (PM, 2026-12-29).* Record insight events. | – | – | – |
| **C19** | End-to-end test of the whole flow, plan to basket: the solo run (UJ-1) and the household run (UJ-2), using a short vote window (D12). | CAP-4 / E04 | all contexts (with mocks) | PRD scope, REQ-17 |
| **C20** | *Dropped (PM, 2026-12-29).* Insights dashboard. | – | – | – |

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
- Planner approves or rejects a suggestion: approved becomes proposed and the planner picks the slot; rejected is deleted (D8, INV-36). Voters never see suggestions.
- Vote window start (PM decision, PO question 5): it opens when the share link is created and runs one hour on the server clock; start and end times are stored, so a restart does not reset it (D12).
- Plan edited after the list was built: the list shows "plan changed, refresh" and is not altered silently (D13).
- Basket line with no matching product: it stays on the list, marked, and is not sent (D13).
- No votes after the window: User chooses alone (INV-3a).
- Basket unavailable: the list is kept; hand-off can be retried.

**Consistency:** each context is the single source of truth for its data. Across contexts we accept **eventual consistency** (e.g. a plan references a recipe `@id` checked when saved and again when shown). Vote writes enforce the one-vote rule and window on the server clock. No distributed transactions: multi-step actions are retried or shown out of date, never half-applied silently.

## Operational and security posture

- **Identity (User):** BEES identity in the target; two simulated Users from the identity mock in the exercise (a planner and a second User who can suggest, D8). `[ASSUMPTION]`
- **Voters (no login):** capability link with a long random token; anyone with the link can vote (accepted by the PM). Voters hold a name or device token only. The BFF enforces that Voters can never add meals or productise (INV-5), not just the UI.
- **Service-to-service:** internal calls authenticated by a service token or network boundary `[ASSUMPTION; decide with the platform team]`; no service trusts a client-supplied role.
- **Abuse:** loose vote enforcement allows repeat voting; accepted for households. Rate-limit votes, cap names, validate ids and dates, render names and recipe text as text only.
- **Privacy:** plans and votes reveal eating habits; link expiry and the one-hour window limit exposure. `[ASSUMPTION: no GDPR work for the exercise; flag before real use.]`
- **No dashboard or telemetry.** OKRs are checked by the exercise checks in the PRD, not by recorded events (K12 and K14 dropped).
- **Observability:** a correlation id from the BFF through every service call and external call, structured logs per service, a health endpoint per service.
- **Time:** "today" and the opening week come from the device clock in Europe/Brussels (INV-19); the server validates dates against the plan's ISO week and owns only the vote window and link expiry (server clock). Week and window logic live in one tested place per context. Window length, server clock and "today" can be overridden by configuration for tests and demos (D12, K16).
- **Persistence:** each context writes to its own durable store; no context depends on in-memory state across a restart (D12).
- **Link security:** share-link tokens are random, stored hashed, expire after 7 days and can be revoked; the voter page and the voter route never reveal planner-only data (INV-5, INV-16).
- **Interfaces:** API shapes, payloads and test approach per service are developer decisions made when each context is built. The architecture requires only that a mock and the real BEES API are interchangeable, with only the address changing.
- **No AI/probabilistic components.**

## Rollout and risks

**Rollout:** exercise only. Order: mocks first, then E01 (Planning), then E03 (Productise) and E02 (Voting) in the order the PO confirms (the PO suggests E03 before E02; the capability dependencies allow either, since C13 needs only C4), then E04 (Basket hand-off and end-to-end test). Real BEES is wired in later by changing the BEES address in configuration. No production deployment.

| # | Risk | Mitigation |
|---|---|---|
| T1 | **Over-splitting.** Many microservices for a short workshop mean many processes and ports. | Per D14: one deployable per context with services as internal modules, and one `mocks` process: 6 processes in total (BFF, planning, voting, productise, basket-handoff, mocks). Split out only when it earns it. Same repo, one start script. |
| T2 | **Runtime and locked-down laptop.** Several services plus mocks may be blocked or heavy. | Per D1, everything runs on localhost from one start script. Node 22 and Python 3.12 are installed; Docker is not. One runtime for all services (stack: D15); **durable** embedded or file storage per context (D12); avoid containers unless already available. |
| T3 | **BEES unknown or changing; mocks drift.** | BEES is well defined and owned by the same team; developers keep mocks aligned and re-check when BEES changes. |
| T4 | **Scaling free-text ingredients.** Recipes are Dutch text strings ("300 g arborio- of carnarolirijst", "2 el geraspte pecorino", "pompoenpitolie" with no amount); yields vary ("4 personen", "25 stuks"). INV-6 forbids changing the recipe. | Decide a scaling rule (scale parseable leading amounts; show the rest unscaled and flagged; define pieces vs persons). Needs PO and analyst rules. |
| T5 | **Product matching** from free text to the mock catalogue. | Mock covers the 11 recipes' ingredients; unmatched items stay on the list. |
| T6 | **Distributed failures and consistency** between contexts. | Timeouts, retries, idempotent writes, clear partial-failure messages. |
| T7 | **One-hour window and clocks.** A real hour makes demos and the household end-to-end test slow. | Server clock for the window; start and end stored durably so a restart keeps it; window length and clock configurable for tests and demos (D12). |
| T8 | **Loose voter identity** allows repeat voting. | Accepted by PM; document; rate-limit. |
| T9 | **ISO week/year errors** around New Year (1 to 3 Jan 2027 = 2026-W53) and Brussels time. | One tested date routine in Planning; acceptance example on those dates. |
| T10 | **Scope risk:** large initiative for a short workshop; beyond the brief. | Thin slices in the order E01, E03, E02, E04; confirm deviation with the facilitator (OQ-4). |
| T11 | **Rules decided silently.** Several meals per day, vote changes, the same recipe twice on a day and double save are now decided by the PM and PO (INV-2, INV-13, INV-23, INV-28). Architect defaults (D8 to D14) could still be mistaken for product decisions. | Each default is marked as an assumption and listed in the open questions. |
| T13 | **Free-text ingredients cannot be merged reliably.** | Rules decided (INV-25, INV-26): merge by matching mock product; piece yields by pieces per person; unmatched lines stay separate and marked. Unparseable amounts stay unscaled and flagged. |
| T14 | **Suggestions need a second identity** and one more meal state. | Two mock Users and the `suggested` state in Planning (D8); if cut, only C5 is dropped. |
| T12 | *Dropped.* There is no insights dashboard; the OKRs are checked by the exercise checks in the PRD. | – |

| Approver | Area | Status |
|---|---|---|
| Anand (Architect) | Architecture, OQ-3 | Draft |
| Rik (PM) | Scope, OKR numbers, open PRD questions | Not yet reviewed |
| PO (Suresh) | Epic and story slicing | Not yet reviewed |
| BEES owners | Which capabilities BEES offers; basket hand-off | Not needed for the exercise (D3) |
| Facilitator | Scope deviation from brief | Confirmed by Rik (PM) at the facilitator's request, 2026-12-29 |

## Cost and effort

Moderate to high for a workshop. `[ASSUMPTION: a small team can deliver E01 and E02 in the workshop; E03 and E04 are stretch.]` Main drivers: the number of services (T1), mocks for four external capabilities (T3), vote logic (window, identity, tally), ingredient scaling and matching (T4, T5), and the end-to-end test. Infrastructure cost is nil for the exercise. Real BEES integration adds effort later; mocks keep that at zero for now.

## Open questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| Q1 | **Closed for the exercise (D3).** Which of identity, recipes, products and Collect and Go does BEES really offer in the target view? BEES appears in the target diagram only; no BEES contact is needed now. Revisit before any real BEES wiring. | Anand / BEES owners | Not needed for the exercise |
| Q2 | **Closed (2026-12-29).** The scope deviation is confirmed by the PM at the facilitator's request (PRD OQ-4). | Rik (PM) / facilitator | Done |
| Q3 | **Closed (PRD v1.5.0, INV-15).** Suggestions into someone else's plan are in scope; the planner approves. Design: D8. | Rik (PM) | Done |
| Q4 | **Closed (PRD INV-23, INV-28).** A voter may change a vote until the window closes (INV-2); several meals per day are allowed (INV-13); the same recipe twice on a day only in different meal slots; saving twice creates one meal. | PM / PO | Done |
| Q5 | **Closed (PRD).** Household only. | Rik (PM) | Done |
| Q6 | Scaling rule for free-text ingredients and pieces vs persons: see Q16 and Q17. | PO / PM | Before E03 |
| Q7 | **Closed for the exercise (PM, 2026-12-29).** The user app is a new standalone app; the target view can later sit inside an existing Xtra app. The screens are not designed yet (UX). | Rik (PM) | Done |
| Q8 | **Closed (PRD INV-16, D10).** Link expires after 7 days; planner can turn it off. | PM | Done |
| Q9 | **Default adopted in D14:** one deployable per context with services as internal modules, plus one `mocks` process. Confirm with the team. | Anand / team | Before story slicing |
| Q10 | Narrowed by D1: confirm localhost ports are allowed, and optionally whether a phone on the same network can reach the laptop (nice to have). Runtime: Node 22 and Python 3.12 present, no Docker. | Anand / facilitator | Before E01 build |
| Q11 | **Closed for the exercise (D3).** The basket hand-off proposal (PRD OQ-3) stands as the architect's proposal; the exercise uses the basket mock. Confirm with the BEES owner before real wiring. | Anand | Not needed for the exercise |
| Q12 | **Closed (2026-12-29).** Who formally approves this design? Anand (architecture), Rik (scope and OKR numbers) and the PO (epic and story slicing), as in the approver table. | Anand | Done |
| Q14 | **Draft delivered.** The PM generated the mock product catalogue from the 11 recipes: `initiative-collaborative-meal-planner/mock-product-catalogue.md`. Pack sizes are placeholders. Architect owns only the interface. | Rik (PM) | Review before E03 |
| Q13 | **Closed (PM, 2026-12-29).** The insights context, events and dashboard are dropped (PRD "Never"). | Rik (PM) | Done |
| Q15 | **Closed (PM, INV-24).** The planner's decision closes voting for the whole plan, as in D10. | Rik (PM) | Done |
| Q16 | **Closed (PM, INV-25).** Piece yields scale by pieces per person; with no persons stated, the people count multiplies the recipe, rounded up (D13). | PO / PM | Done |
| Q17 | **Closed (PM, INV-26).** Lines matching the same mock product merge; no match stays separate and marked (D13). | PO / PM | Done |
| Q18 | **Closed (PO and PM, INV-26, INV-27).** Each mock product carries a pack size and unit; basket quantities are packs rounded up; unmatched items stay on the list marked "no product found" (D13). | Rik (PM) / PO | Done |
| Q19 | **Closed (D15, 2026-12-29).** TypeScript on Node 22.13+, Fastify, React with Vite, `node:sqlite` (one file per context), Vitest. | Anand / team | Done |
| Q21 | What makes a plan "solo" (analyst U-V9 / S7), and what happens when a plan with **no chosen meal** is productised (S3)? Architect's suggestion: no solo flag (D4); refuse with a message. | Rik (PM) / PO | Before E03 stories |
| Q20 | The PO workbook still lists OQ-3 as open and blocking E02 and E04 (US-14, US-31, REQ-7.4, REQ-16.2, INV-3 "Unknown"). OQ-3 is settled by D1 and D3. The PO should update it; OQ-4 (facilitator) is still open. | PO (Suresh) | Before E02 stories |

## Change log

| Version | Date | Change |
|---|---|---|
| 5.4.0 | 2026-12-29 | Aligned with PRD INV-25 to INV-37 and the analyst's questions: plan stays shared after the link ends (D5); approved suggestion becomes proposed (D8); votes freeze at window close (D9); share again with a new window and exact boundaries (D10); voter token is the identity (D11); scaling by people and batches, rounding, matching and "to taste" rules (D13); no solo flag, chosen never returns to proposed (D4); new D17 puts all quantity arithmetic in one module; new Q21. |
| 5.3.0 | 2026-12-29 | Applied the PM and PO answers: insights context, events and dashboard dropped (D7 withdrawn, K12, K14, C18, C20, T12; 6 processes, D14); rules decided for scaling and merging, pack sizes, and decision-closes-voting (D10, D13); added D16 (rulings on the developer's first slices, Node minimum); closed Q2, Q7, Q13, Q15 to Q18; Q14 has a draft; scope deviation confirmed. Open for the architect: Q9, Q10. |
| 5.2.0 | 2026-12-29 | Added the **meal slot** (breakfast, lunch, dinner) to the planned meal (D4, data ownership, C1, C3, D9), after the PM's INV-23 and INV-28 and the developer's US-05. Closed Q4 and rewrote T11. Other PM and PO answers (Q2, Q7, Q13 to Q17, dropping insights) are not yet applied. |
| 5.1.0 | 2026-12-29 | Added D15 (the stack: TypeScript on Node 22.13+, Fastify, React with Vite, `node:sqlite`, Vitest, with six conditions) and closed Q19. |
| 5.0.0 | 2026-12-29 | Aligned with PRD v1.5.0 and the PO handoff answers. Fixed: suggestions now in scope (C5, D8); removing a proposed meal discards votes, moving keeps them (D9, replaces "kept but void"); a plan is exactly one ISO week (C1); "today" from the device clock (K7, D12); link expiry and turn-off (C7, D10). Added D8 to D14 (suggestions, vote record, link and window lifecycle, voter identity, durable storage and injectable time, Productise seams, deployment shape with insights optional), K15, K16, T13, T14 and questions Q15 to Q20. Closed Q3, Q5, Q8; narrowed Q4. |
| 4.2.0 | 2026-12-29 | Previous draft (D1 to D7, C1 to C20). |
