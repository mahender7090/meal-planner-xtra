# Architect answers to the analyst's questions

**From:** Anand (Architect, team Santa)
**To:** Wim Luyckx (Analyst), with Mary; copy to Rik (PM) and Suresh (PO)
**Date:** 2026-12-29
**Source:** [handoff-analyst-open-questions-for-pm-po-architect.md](handoff-analyst-open-questions-for-pm-po-architect.md), section "Architect (Anand)"
**Design:** [solution design v5.4](../solution-design-meal-planner/solution-design-meal-planner.md)

| Question | Answer |
|---|---|
| U-V2, vote key | Confirmed. Votes are keyed by the planned meal id (D9), so the same recipe in two slots of one day has two separate sets of votes. The design agrees with the reworded INV-2 and INV-21. |
| U-P9, list contents | Confirmed. D13 and C14 use chosen meals only (INV-29). Only the story US-26 is out of line, and that is the PO's to reword. |
| U-P3, unit conversion, and U-P8, rounding: where do the rules live? | **Decision D17:** one pure `quantities` module inside the Productise process, called by both scaling-service and shopping-list-service. It owns unit families (ml, cl, dl, l; g, kg), scaling, round-up of countable lines, merging, half-up rounding to one decimal and pack counts from the exact amount (INV-32, INV-33). Matching rules and unit tables are data, so a change in a rule is a data change. |
| U-V9 / S7, what makes a plan "solo"? (for Rik and Suresh) | Architect's suggestion, not a decision: there is no solo flag. A meal is chosen or proposed because the planner said so when adding it (INV-29). Sharing does not change existing meals, and a chosen meal never goes back to proposed (INV-37). |
| S3 remainder, productising with no chosen meal (for Rik and Suresh) | Architect's suggestion: refuse with a clear message rather than build an empty list. Recorded as Q21 in the design. |

## Where the PM's defaults changed the design (v5.4)

- Plan status: a plan stays "shared" after its link ends (D5, INV-37).
- Approved suggestion becomes proposed; the planner picks its slot and may approve after the window closed (D8, INV-36).
- Votes freeze when the window closes (D9, INV-35).
- The planner may share again with a new link and a new one-hour window; a vote at exactly the closing time is refused; a link works up to, but not including, 7 days (D10).
- People count defaults to 4 (1 to 20), piece-yield recipes without persons use batches (default 1), "to taste" lines do not merge or go to the basket, matching rules as in INV-33 (D13).
