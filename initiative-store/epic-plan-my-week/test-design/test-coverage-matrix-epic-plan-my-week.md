# Test Coverage Matrix — Epic "Plan my week"

Author: Sudhakar (Tester) · Date: 2026-12-30 · Status: draft for review (phase 1)
"Coverage" means **designed** coverage by the existing 85 cases in `test-cases-epic-plan-my-week.md`. It does not mean executed. Executed evidence reported by the developer (result files) is noted separately.
Values: Covered · Partial · Not covered · Blocked · Not testable.

| Requirement ID | Source | Scenario IDs | Test Case IDs | Coverage | Gap / Notes |
|---|---|---|---|---|---|
| REQ-01 | Epic; S1 | TS-001, 002, 003, 037 | TC-S1-001, S1-002, S1-011 | Partial | Midnight rollover not designed (GAP-03). Hermes + changed zone NOT VERIFIED by dev (S1 result). Suite breaks after 3 Jan 2027 (OQ-11) |
| REQ-02 | Epic; S1 | TS-004, 037 | TC-S1-003, S1-004, S1-005 | Covered | No limit rules stated (OQ-04) so no boundary cases |
| REQ-03 | Epic; S1 | TS-005 | TC-S1-006, S1-007 | Covered | List order unspecified |
| REQ-04 | Epic; S1, S2 | TS-006, 016, 024 | TC-S1-009, S1-010, S1-012, S2-009..013, E2E-001 | Covered | Adding in week of 11 Jan only via TC-S4-018 |
| REQ-05 | Epic; S1 | TS-007 | TC-S1-011, S1-012, S1-013 | Covered | |
| REQ-06 | Epic; S1, S2 | TS-008, 035 | TC-S1-014..017, S2-014, E2E-005 | Partial | Reason text on + path not fixed (OQ-05); forced-save only; move in a later week not designed (TS-035) |
| REQ-07 | Epic; S1 | TS-009 | TC-S1-018 | Partial | Message wording not fixed (OQ-05) |
| REQ-08 | Epic; S3 | TS-017, 018 | TC-S3-001..008, S3-015, S4-007 | Covered | Strong. Double tap depends on delayed-write harness |
| REQ-09 | Epic; S3 | TS-019 | TC-S3-009..014, S3-016, E2E-003 | Covered | Back button Android only (OQ-08) |
| REQ-10 | Epic; S1–S4 | TS-010 | TC-S1-019..021, S1-024, S2-015, S3-013, S4-010, S4-014, E2E-004 | Covered | Banner lifetime unspecified (OQ-10) |
| REQ-11 | Epic; S1 | TS-011, 032 | TC-S1-022..024, S3-016, S4-006, S4-015, E2E-001 | Partial | Unreadable / empty storage not designed (GAP-05, OQ-06). Real force-quit proven by dev for S1 only |
| REQ-12 | Epic; S2 | TS-012, 013, 033 | TC-S2-001..005, E2E-002, S4-002 | Partial | Week-view row for a meal with a missing recipe not designed (GAP-06, OQ-07) |
| REQ-13 | Epic; S2 | TS-014 | TC-S2-006, S2-007 | Covered | |
| REQ-14 | Epic; S4 | TS-020, 021, 023, 030, 031, 034, 035 | TC-S4-001..010, S4-017, S4-019 | Partial | Dismissal (GAP-02), double tap on Move here (GAP-04), no-day-chosen (GAP-07) not designed. "Add again" label on a move (OQ-01). **No live app check by dev** |
| REQ-15 | Epic; S4 | TS-022, 023, 030, 031 | TC-S4-011..017 | Partial | Dialog dismissal and double tap on Remove not designed (GAP-02, GAP-04). No live app check by dev |
| REQ-16 | Epic; S1, S3 | TS-025 | TC-S1-025, S3-017 | Partial | Observed task; two near-duplicate cases (same intent, split by story). Participants undefined (OQ-09). Not executed |
| REQ-17 | Epic; S1, S2 | TS-026 | TC-S1-026 | Partial | As above |
| REQ-18 | Epic; S4 | TS-024 | TC-S4-018 | Covered | OKR-3 itself needs a two-week pilot (not a test) |
| INV-1 | Epic | TS-006, 012, 027 | TC-S1-010, S2-003, S2-013, S2-016, S4-005 | Covered | Needs stored-data inspection (unit level) |
| INV-2 | Epic | TS-001, 002, 003, 008 | TC-S1-002, E2E-001, E2E-005 | Partial | Same as REQ-01 |
| INV-3 | Epic | TS-010, 018, 031 | TC-S1-020, S3-005..007, S3-013 | Covered | Move/remove double tap (GAP-04) |
| INV-4 | Epic | TS-005, 012, 017 | TC-S1-008, S3-015, S2-001 | Covered | |
| INV-5 | Epic | TS-015 | TC-S2-008, E2E-007 | Covered | Manual network observation |
| UX-A11Y | EXPERIENCE.md | TS-029 | none | Not covered | GAP-01. No epic REQ owns this; team has not opted into a standard |

## Coverage gaps

| Gap ID | Gap | Linked | Proposed action (phase 2) |
|---|---|---|---|
| GAP-01 | Accessibility floor has no test case | UX-A11Y, TS-029 | New manual cases: labels, announcements, 44 px targets, focus order, dynamic type. Decide with PO whether it is a release gate |
| GAP-02 | S4 sheet / Remove dialog / move-confirm dismissal by tap outside or Back | REQ-14, REQ-15, TS-030 | 3 new cases; Back is Android only |
| GAP-03 | Brussels midnight rollover with app left open | REQ-01, INV-2, TS-003 | 1 case (device clock control needed) |
| GAP-04 | Double tap on "Move here" / "Remove" | REQ-14, REQ-15, TS-031 | 2 cases using the delayed-write harness; ASSUMPTION on expected result |
| GAP-05 | Unreadable / empty storage at start | REQ-11, TS-032 | Blocked on OQ-06 |
| GAP-06 | Missing-recipe meal on the week view | REQ-12, TS-033 | Blocked on OQ-07 (expected result) |
| GAP-07 | "Move here" inactive until a day is chosen | REQ-14, TS-034 | 1 case; a unit test already exists per S4 result |
| GAP-08 | Android / physical device smoke | TS-036 | Blocked on OQ-08 |

## Case-level observations (existing suite)

- Count: 85 cases (S1 26, S2 16, S3 17, S4 19, E2E 7); the test architecture says 96 (OQ-02).
- Near-duplicates: TC-S1-025 and TC-S3-017 (OKR-1 task); TC-S1-009 / TC-S2-012 / TC-E2E-001 are different entry points or journeys, so kept.
- Steps are numbered and expected results observable, but cases have no Preconditions, Test Data or Scenario ID columns and no automation flag. Phase 2 would add those without renumbering.
- Priority labels in the cases use P1/P2/P3 (no P0); this analysis uses P0 for the six release-blocking items. Not propagated to cases until agreed.

## Executed evidence (developer-reported, not re-run by QA)

- S1–S3 and S4: 102 Jest tests, `tsc --noEmit` exit 0 (per result files).
- Live Maestro runs: S1 only (iPhone 15 Pro simulator, iOS 17.5). S4 has none. 13 Maestro flows exist in `mobile-app/e2e/`; their pass status is not recorded in the repository.
- Not verified per result files: Hermes with a changed device time zone, physical device, Android, OKR tasks, system Back button, independent code review.
- No manual `TC-*` execution record exists.

## Totals

- Items traced: 24 (18 REQ + 5 INV + UX-A11Y).
- Covered 13 · Partial 10 · Not covered 1 · Blocked 0 (blocked gaps are noted per gap) · Not testable 0.
