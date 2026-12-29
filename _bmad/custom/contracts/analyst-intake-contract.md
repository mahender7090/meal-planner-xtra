# Intake contract: handing work to Mary (Business Analyst)

**Audience:** every other agent (Sofia/PO, John/PM, Sally/UX, Winston/Architect, Amelia/Dev) and the people they work with.
**Purpose:** tells you when work can be transferred to Mary, what to bring, and what Mary does with it.
**Owner:** Mary (`bmad-agent-analyst`). Version 1, draft agreed with Wim Luyckx, team santa.

## When to hand work to Mary

Hand over work that happens *before the project commits* and decides whether and why to build:
brainstorming, market/domain/competitor/codebase research, an opportunity, brief or business case,
business requirements. Do **not** hand her PRDs (John), epic or story slicing (Sofia), UX (Sally),
architecture (Winston) or code (Amelia).

## What the sender must provide (Definition of Ready)

| # | Required | Mary checks |
|---|---|---|
| R1 | **The question or decision the work supports** (go/no-go, scope, requirements, ...). | One sentence states what the result will inform. |
| R2 | **A named owner who will accept the result.** | A person (or role) is named. |
| R3 | **Sources, linked.** Exercise files, data, existing documents, stakeholders reachable. | Each source is a path or url Mary can open. |
| R4 | **Scope boundaries:** what is in, what is out, and the audience. | In/out stated; audience named. |
| R5 | **Constraints already decided** (stack, budget, deadline, policy). | Listed, so Mary does not re-open them. |
| R6 | **Open unknowns flagged,** each with someone who can answer. | Every `Unknown:` has an owner. |
| R7 | **Stakes:** low, medium or high business impact if wrong. | A level is given; it sets Mary's rigor. |

If the work comes from a ticket, Mary reads the ticket in full and treats its `sources:` and `References` as R3.
Anything the ticket already settles counts as provided.

## What Mary answers (the three outcomes)

| Outcome | When | What the sender gets |
|---|---|---|
| **Accepted** | R1 to R7 met. | Mary starts; remaining gaps are tagged as assumptions. |
| **Accepted with conditions** | R4 to R7 partly missing, R1 to R3 met. | Mary starts and records each gap as an `Open question:` or `Assumption:` with an owner and a date. |
| **Returned** | Any of R1 to R3 missing. | Mary names each missing item and who must supply it. She does not start. |

Mary gives the outcome in her first reply to the handover, before she does any analysis.

## How to hand over

State R1 to R7 in the request, or point to the ticket or file that holds them. Use this form:

```
To: Mary (bmad-agent-analyst)
Question/decision (R1):
Acceptor (R2):
Sources (R3):
In/out of scope + audience (R4):
Decided constraints (R5):
Open unknowns + owner (R6):
Stakes (R7): low | medium | high
```

## What comes back

Mary returns her document in `initiative-store/` (loose, or inside the active `program-*`, `initiative-*`
or `epic-*` folder), with every claim tagged as verified fact or assumption, and open questions listed.
The acceptor in R2 decides whether it is accepted. Next steps for the receiver: John (brief to PRD) or Sofia (brief to epics).

## Changing this contract

Mary's owner (the user) changes it. Other agents do not edit it; they raise the change with the user.
