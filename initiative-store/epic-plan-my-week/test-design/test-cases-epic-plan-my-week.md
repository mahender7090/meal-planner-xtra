# Test Cases — Epic "Plan my week"

Sources: `epic-plan-my-week.md` and the four story tickets (S1–S4) in `tickets/`.
Demo week: Mon 4 Jan 2027 – Sun 10 Jan 2027 (ISO week starting 4 Jan). Recipe ids start `urn:xtra:mealplanner:fixture:`.
Test data: Risotto = `libelle-lekker-1991` (Pompoenrisotto met pecorino, Hoofdgerecht, "4 personen"); Stew = `libelle-lekker-79605` (Hindestoofpot met vijgen en chocolade).
"Failure switch" = the dev-only switch that makes the storage write fail (AD-9).
Priority: P1 = critical / release gate, P2 = important, P3 = nice to have.

## S1 — Customer plans a meal and finds it again

| Test case ID | Test Case Name | Priority | Test Steps | Expected Result |
| --- | --- | --- | --- | --- |
| TC-S1-001 | Planner opens on the current ISO week (REQ-01) | P1 | 1. Set device date to Tue 29 Dec 2026.<br>2. Open the planner. | Week 2026-W53 is shown, Mon 28 Dec – Sun 3 Jan, with 7 empty days and no error. |
| TC-S1-002 | Current week uses Europe/Brussels, not device time zone (REQ-01, INV-2) | P1 | 1. Set device time zone to another zone (e.g. Pacific) while the Brussels date is Tue 29 Dec 2026.<br>2. Open the planner. | The same week (2026-W53) is shown. |
| TC-S1-003 | Step to the next week (REQ-02) | P1 | 1. Open the planner on 2026-W53.<br>2. Select "next week". | Week Mon 4 Jan – Sun 10 Jan 2027 is shown. |
| TC-S1-004 | Step to the previous week (REQ-02) | P2 | 1. Open the week of 4 Jan 2027.<br>2. Select "previous week". | Week Mon 28 Dec – Sun 3 Jan is shown with its saved meals (if any). |
| TC-S1-005 | Week shows saved meals when stepping between weeks (REQ-02) | P2 | 1. Add a meal to Tue 5 Jan.<br>2. Step to previous week, then back to next week. | The meal is still shown on Tue 5 Jan; the other week does not show it. |
| TC-S1-006 | Recipe list shows exactly the 11 catalogue recipes (REQ-03) | P1 | 1. Open the week of 4 Jan.<br>2. Tap "Add meal" on Tue 5 Jan.<br>3. Count the recipes. | Exactly 11 recipes are listed by name and category, including "Pompoenrisotto met pecorino" (Hoofdgerecht) and "Rudolfjes" (Dessert). |
| TC-S1-007 | Pending recipe is not listed (REQ-03) | P1 | 1. Open the recipe list via "Add meal".<br>2. Search the list for "Buche met kerstboompjes van marsepein". | The recipe is absent from the list. |
| TC-S1-008 | Recipe names and categories shown in Dutch, screen text in English (INV-4) | P2 | 1. Open the week view and recipe list.<br>2. Read screen labels and recipe names. | Labels/buttons are English; recipe names and categories are exactly as the catalogue holds them (Dutch). |
| TC-S1-009 | Add one recipe to a day (REQ-04) | P1 | 1. In the week of 4 Jan, tap "Add meal" on Tue 5 Jan.<br>2. Tap + on Pompoenrisotto met pecorino. | The meal is saved and appears on Tue 5 Jan. |
| TC-S1-010 | Stored record holds only identity, date and recipe id (REQ-04, INV-1) | P1 | 1. Perform TC-S1-009.<br>2. Inspect the stored data. | The record has its own identity, `2027-01-05` and `urn:xtra:mealplanner:fixture:libelle-lekker-1991` only; no time, time zone or recipe copy. |
| TC-S1-011 | Empty days show no error (REQ-05) | P2 | 1. Open a week with no saved meals. | All 7 days are shown as empty days with no error message. |
| TC-S1-012 | Several meals on one day (REQ-05) | P1 | 1. Add the Risotto to Tue 5 Jan.<br>2. Add the Stew to Tue 5 Jan. | Tue 5 Jan shows both meals; the other six days stay empty with no error. |
| TC-S1-013 | Same meal on different days (REQ-05) | P3 | 1. Add the Risotto to Tue 5 Jan.<br>2. Add the Risotto to Wed 6 Jan. | Both days show the Risotto; no confirmation dialog appears. |
| TC-S1-014 | Date at start of week is accepted (REQ-06) | P1 | 1. In the week of 4 Jan add a recipe to Mon 4 Jan. | Saved and shown on Mon 4 Jan. |
| TC-S1-015 | Date at end of week is accepted (REQ-06) | P1 | 1. In the week of 4 Jan add a recipe to Sun 10 Jan. | Saved and shown on Sun 10 Jan. |
| TC-S1-016 | Date before the week is rejected (REQ-06) | P1 | 1. With the week of 4 Jan shown, force a save with date Sun 3 Jan 2027 (negative test at the save step). | Nothing is saved; a message explains the date is outside the week (Sun 3 Jan belongs to 2026-W53). |
| TC-S1-017 | Date after the week is rejected (REQ-06) | P1 | 1. With the week of 4 Jan shown, force a save with date Mon 11 Jan 2027. | Nothing is saved; a message explains the date is outside the week. |
| TC-S1-018 | Recipe not in the catalogue is rejected (REQ-07) | P1 | 1. Force a save with recipe `urn:xtra:mealplanner:fixture:libelle-lekker-buche-met-kerstboompjes-van-marsepein`. | Nothing is saved; a message says the recipe is not in the catalogue. |
| TC-S1-019 | Save failure shows message and saves nothing (REQ-10, INV-3) | P1 | 1. Save the Risotto on Tue 5 Jan once (success).<br>2. Turn the failure switch on.<br>3. Add the Stew to Tue 5 Jan. | "Problem saving the Meal. Please try again" is shown; Tue 5 Jan shows no new meal; the earlier Risotto is still there. |
| TC-S1-020 | Meal is not shown as saved before the save succeeds (INV-3) | P2 | 1. Slow down the storage write (delayed write).<br>2. Tap + on a recipe.<br>3. Observe the week view before the write completes. | The meal is not shown as saved until the save has succeeded. |
| TC-S1-021 | Retry after failure succeeds (REQ-10) | P2 | 1. With the failure switch on, add a meal and see the message.<br>2. Turn the switch off and add the same meal again. | The meal is saved and shown once, with no confirmation dialog (nothing was saved before). |
| TC-S1-022 | Saved meal survives force-quit (REQ-11) | P1 | 1. Add the Risotto to Tue 5 Jan.<br>2. Force-quit the app and open it again.<br>3. Step to the week of 4 Jan. | The Risotto is on Tue 5 Jan. |
| TC-S1-023 | Multiple meals and dates persist (REQ-11) | P2 | 1. Add the Risotto to Tue 5 Jan, the Stew to Tue 5 Jan, a third recipe to Sun 10 Jan.<br>2. Force-quit and reopen.<br>3. Open the week of 4 Jan. | All three meals are on their saved dates. |
| TC-S1-024 | Failed save does not persist after restart (REQ-10, REQ-11) | P2 | 1. With the failure switch on, try to add a meal.<br>2. Force-quit and reopen with the switch off. | The failed meal is not in the plan. |
| TC-S1-025 | First-use planning of three meals (REQ-16, OKR-1) | P2 | 1. Give a first-time tester no help.<br>2. Ask them to schedule three meals on three different days of the week of 4 Jan.<br>3. Time the task. | All three meals are saved within 3 minutes. Target 8 of 10 testers. |
| TC-S1-026 | Retrieval of the plan (REQ-17, OKR-2) | P2 | 1. After a restart, ask a first-time tester what is planned for Tuesday.<br>2. Time the answer. | The tester names Pompoenrisotto met pecorino within 30 seconds without help. Target 9 of 10 testers. |

## S2 — Customer opens a recipe, reads it and adds it to a day

| Test case ID | Test Case Name | Priority | Test Steps | Expected Result |
| --- | --- | --- | --- | --- |
| TC-S2-001 | Open recipe from a planned meal (REQ-12) | P1 | 1. Add the Risotto to Tue 5 Jan.<br>2. Open the planned meal from the week view. | Name "Pompoenrisotto met pecorino", category "Hoofdgerecht", yield, 13 ingredients and 3 steps are shown as text in Dutch, matching the recipe file. |
| TC-S2-002 | Open recipe from the recipe list (REQ-12) | P1 | 1. Tap "Add meal" on Tue 5 Jan.<br>2. Open the Risotto from the list. | The same content as TC-S2-001 is shown. |
| TC-S2-003 | Recipe is read from the catalogue at open time (REQ-12, INV-1) | P2 | 1. Open a planned meal.<br>2. Inspect the stored planned meal and the recipe displayed. | Stored record holds only id, date and recipe id; the recipe content is read from the catalogue, not from storage. |
| TC-S2-004 | Recipe cannot be loaded (REQ-12) | P1 | 1. Use a fake catalogue / unknown `recipeId` in storage.<br>2. Open that planned meal. | "This recipe could not be loaded." and a "Try again" button are shown; no day chips, no "Add to plan"; no crash. |
| TC-S2-005 | "Try again" after a read failure (REQ-12) | P3 | 1. Reproduce TC-S2-004.<br>2. Make the catalogue readable.<br>3. Tap "Try again". | The recipe loads and the day chips and "Add to plan" appear. |
| TC-S2-006 | Yield shown as written, persons (REQ-13) | P1 | 1. Open the Risotto. | Yield shows "4 personen"; no persons dropdown or other number-of-persons control. |
| TC-S2-007 | Yield shown as written, pieces (REQ-13) | P2 | 1. Open a recipe whose yield is "25 stuks". | Yield shows "25 stuks"; no persons control; ingredient amounts are not scaled. |
| TC-S2-008 | Source link is plain text (INV-5) | P1 | 1. Open a recipe that has `isBasedOn`.<br>2. Tap the address.<br>3. Monitor network calls. | The address is plain text; tapping does nothing; no network call is made. |
| TC-S2-009 | Day preselected from Add meal (REQ-04) | P2 | 1. Tap "Add meal" on Tue 5 Jan.<br>2. Open a recipe. | Tuesday is preselected in the day chips. |
| TC-S2-010 | Day preselected and marked from a planned meal (REQ-04) | P2 | 1. Open the planned Risotto on Tue 5 Jan. | Tuesday is preselected and has a mark showing the recipe is already planned there. |
| TC-S2-011 | Day chips mark days already holding the recipe (REQ-04) | P3 | 1. Plan the Risotto on Tue 5 Jan and Thu 7 Jan.<br>2. Open the Risotto. | Tuesday and Thursday chips are marked; others are not. |
| TC-S2-012 | Add to plan from recipe screen (REQ-04) | P1 | 1. Open the Risotto.<br>2. Pick Thu 7 Jan.<br>3. Tap "Add to plan". | Toast "Added to Thursday 7 Jan" shows for 2 seconds; the app stays on the recipe screen; going back shows the meal on Thursday. |
| TC-S2-013 | Stored record from Add to plan (REQ-04, INV-1) | P1 | 1. Perform TC-S2-012.<br>2. Inspect stored data. | Record holds identity, `2027-01-07` and the recipe id only. |
| TC-S2-014 | Date outside the week rejected on recipe screen (REQ-06) | P1 | 1. With the week of 4 Jan shown, force a save with date Mon 11 Jan 2027 from the recipe screen. | Nothing saved; message "That day is not in this week. Choose a day from 4 to 10 January." (names 4 to 10 January). |
| TC-S2-015 | Save failure on recipe screen (REQ-10) | P1 | 1. Turn the failure switch on.<br>2. Open the Risotto, pick a day, tap "Add to plan". | Banner "Problem saving the Meal. Please try again" under the top bar; no toast; week view unchanged; earlier meals still there. |
| TC-S2-016 | Recipe content is not modified (INV-1) | P3 | 1. Open and plan several recipes.<br>2. Compare recipe files before and after. | Recipe files in the catalogue are unchanged. |

## S3 — Customer plans several meals and confirms repeats

| Test case ID | Test Case Name | Priority | Test Steps | Expected Result |
| --- | --- | --- | --- | --- |
| TC-S3-001 | Dialog appears for a repeat on the same day (REQ-08) | P1 | 1. Tue 5 Jan already holds the Risotto.<br>2. In the recipe list for Tue 5 Jan tap + on the Risotto. | Dialog "Already planned": "Pompoenrisotto met pecorino is already planned on Tuesday 5 January. Add it again?" with buttons "Cancel" and "Add again"; the plan still holds one meal. |
| TC-S3-002 | No dialog for a different recipe (REQ-08) | P1 | 1. Tue 5 Jan holds the Risotto.<br>2. Tap + on the Stew for Tue 5 Jan. | Saved without a dialog; Tuesday shows two different meals. |
| TC-S3-003 | No dialog for the same recipe on another day (REQ-08) | P1 | 1. Tue 5 Jan holds the Risotto.<br>2. Tap + on the Risotto for Wed 6 Jan. | Saved without a dialog. |
| TC-S3-004 | Dialog from the recipe screen (REQ-08) | P1 | 1. Tue 5 Jan holds the Risotto.<br>2. Open the Risotto, select Tuesday, tap "Add to plan". | The same "Already planned" dialog is shown. |
| TC-S3-005 | Double tap on + for a repeat shows one dialog (REQ-08) | P1 | 1. Tue 5 Jan holds the Risotto.<br>2. Using a delayed storage write, tap + twice quickly on the Risotto for Tuesday. | One dialog only; no meal saved before a choice is made. |
| TC-S3-006 | Double tap for a new recipe (REQ-08) | P2 | 1. Tue 5 Jan is empty.<br>2. Using a delayed storage write, tap + twice quickly on the Risotto for Tuesday. | One meal is saved, then the dialog is shown for the second tap. |
| TC-S3-007 | Double tap on "Add to plan" shows one dialog (REQ-08) | P2 | 1. Tue 5 Jan holds the Risotto.<br>2. On the recipe screen tap "Add to plan" twice quickly. | One dialog only. |
| TC-S3-008 | Nothing saved while the dialog is open (REQ-08) | P2 | 1. Trigger the dialog (TC-S3-001).<br>2. Inspect stored data while it is open. | No new planned meal exists for that selection. |
| TC-S3-009 | "Add again" saves an extra meal (REQ-09) | P1 | 1. Trigger the dialog on Tuesday.<br>2. Select "Add again". | Toast "Added to Tuesday 5 Jan" (day and date) is shown; Tuesday shows two Risotto rows; two stored records have different identities and the same date and recipe. |
| TC-S3-010 | "Cancel" leaves the plan unchanged (REQ-09) | P1 | 1. Trigger the dialog.<br>2. Select "Cancel". | Dialog closes; same screen stays; plan unchanged. |
| TC-S3-011 | Back button acts as Cancel (REQ-09) | P2 | 1. Trigger the dialog.<br>2. Press Back. | Dialog closes; plan unchanged; same screen. |
| TC-S3-012 | Tap outside acts as Cancel (REQ-09) | P2 | 1. Trigger the dialog.<br>2. Tap outside the dialog. | Dialog closes; plan unchanged; same screen. |
| TC-S3-013 | Failure after "Add again" (REQ-09, INV-3) | P1 | 1. Trigger the dialog.<br>2. Turn the failure switch on.<br>3. Select "Add again". | Banner "Problem saving the Meal. Please try again"; no extra meal is shown or stored. |
| TC-S3-014 | Third add of the same recipe asks again (REQ-08) | P3 | 1. Add the Risotto twice to Tuesday via "Add again".<br>2. Tap + on the Risotto for Tuesday a third time. | The dialog is shown again; Cancel keeps two meals. |
| TC-S3-015 | Dialog recipe name stays in Dutch, text in English (INV-4) | P3 | 1. Trigger the dialog. | Title/buttons are English; the recipe name is Dutch as in the catalogue. |
| TC-S3-016 | Repeat meals persist after restart (REQ-09, REQ-11) | P2 | 1. Add the Risotto twice on Tuesday.<br>2. Force-quit and reopen; open the week of 4 Jan. | Two Risotto rows on Tue 5 Jan. |
| TC-S3-017 | First-use planning of three meals (REQ-16, OKR-1) | P2 | 1. A first-time tester adds three meals on three different days of the week of 4 Jan, without help.<br>2. Time the task. | Done within 3 minutes without help. Target 8 of 10 testers. |

## S4 — Customer changes plans by moving or removing a meal

| Test case ID | Test Case Name | Priority | Test Steps | Expected Result |
| --- | --- | --- | --- | --- |
| TC-S4-001 | Meal actions sheet (REQ-14) | P1 | 1. Plan the Risotto and the Stew on Tue 5 Jan.<br>2. Tap the three-dots button on the Risotto row. | Sheet shows "View recipe", "Move to another day" and "Remove from plan". |
| TC-S4-002 | "View recipe" from the sheet (REQ-14, REQ-12) | P3 | 1. Open the meal actions sheet.<br>2. Choose "View recipe". | The recipe details screen opens. |
| TC-S4-003 | Day choice excludes the current day (REQ-14) | P1 | 1. Open the sheet on the Tuesday Risotto.<br>2. Choose "Move to another day". | Seven day chips for 4–10 Jan are shown; Tuesday is dimmed and not selectable. |
| TC-S4-004 | Move a meal to another day (REQ-14) | P1 | 1. In the day choice pick Thu 7 Jan.<br>2. Tap "Move here". | Risotto is on Thursday; the Stew is still on Tuesday; stored date is `2027-01-07` with the same identity and recipe id. |
| TC-S4-005 | Move changes only the date (REQ-14, INV-1) | P1 | 1. Note the stored record of the Risotto before the move.<br>2. Perform TC-S4-004.<br>3. Compare. | Only the date changed; identity and recipe id are unchanged; other meals unchanged. |
| TC-S4-006 | Moved meal persists after restart (REQ-14) | P1 | 1. Perform TC-S4-004.<br>2. Force-quit and reopen; open the week of 4 Jan. | Risotto is still on Thursday. |
| TC-S4-007 | Move onto a day with the same recipe asks for confirmation (REQ-14, REQ-08) | P1 | 1. Thu 7 Jan holds the Risotto; Tue 5 Jan holds a second Risotto.<br>2. Move the Tuesday Risotto to Thursday. | "Already planned" dialog is shown before the move. |
| TC-S4-008 | Cancel the move confirmation (REQ-14) | P1 | 1. Trigger the dialog in TC-S4-007.<br>2. Select "Cancel". | The meal stays on its original day (Tuesday); plan unchanged. |
| TC-S4-009 | "Add again" on move confirmation (REQ-14, REQ-08) | P2 | 1. Trigger the dialog in TC-S4-007.<br>2. Select "Add again". | The meal moves to Thursday; Thursday shows two Risotto rows; Tuesday no longer holds it. |
| TC-S4-010 | Move failure keeps original day (REQ-14) | P1 | 1. Turn the failure switch on.<br>2. Move a meal to another day. | Banner "Problem saving the change. Please try again"; the meal stays on its original day. |
| TC-S4-011 | Remove shows a confirmation dialog (REQ-15) | P1 | 1. Open the sheet on the Stew.<br>2. Choose "Remove from plan". | Dialog with buttons "Remove" and "Cancel" is shown. |
| TC-S4-012 | Remove deletes only that meal (REQ-15) | P1 | 1. Tue 5 Jan holds the Risotto and the Stew.<br>2. Remove the Stew and select "Remove". | Only the Stew disappears; the Risotto is unchanged; recipe files are unchanged; stored data has no Stew record. |
| TC-S4-013 | Cancel the removal (REQ-15) | P1 | 1. Choose "Remove from plan".<br>2. Select "Cancel". | Plan is unchanged. |
| TC-S4-014 | Remove failure keeps the meal (REQ-15) | P1 | 1. Turn the failure switch on.<br>2. Remove a meal and select "Remove". | Banner "Problem saving the change. Please try again"; the meal is still shown. |
| TC-S4-015 | Removal persists after restart (REQ-15) | P2 | 1. Remove a meal.<br>2. Force-quit and reopen; open the week. | The removed meal does not return. |
| TC-S4-016 | Remove one of two identical meals (REQ-15) | P2 | 1. Tuesday holds two Risotto rows.<br>2. Remove one. | Only that row is removed; one Risotto remains. |
| TC-S4-017 | Move and remove in one session (S4 verify) | P1 | 1. Tue 5 Jan holds two meals.<br>2. Move one to Thu 7 Jan; remove the other.<br>3. Force-quit and reopen. | Recipes and all other meals are unchanged, also after restart. |
| TC-S4-018 | Plan a meal in the following week (REQ-18, OKR-3) | P2 | 1. Plan a meal in the week of 4 Jan.<br>2. Step to Mon 11 Jan.<br>3. Add a meal. | Saved and shown in the week of 11 Jan. Pilot target 4 of 10 (early signal). |
| TC-S4-019 | Cannot move to another week (boundary) | P3 | 1. Open "Move to another day". | Only the seven days of the shown week are offered. |

## Cross-cutting / end-to-end

| Test case ID | Test Case Name | Priority | Test Steps | Expected Result |
| --- | --- | --- | --- | --- |
| TC-E2E-001 | Epic "Done when": add, restart, find (REQ-04, REQ-11, INV-2) | P1 | 1. Add Pompoenrisotto met pecorino to Tue 5 Jan 2027.<br>2. Force-quit and reopen.<br>3. Step to the week of 4 Jan. | The meal is on Tuesday. |
| TC-E2E-002 | Epic "Done when": details of a planned meal (REQ-12, INV-1) | P1 | 1. Open the planned meal from TC-E2E-001. | Name, category, yield, ingredients and steps from the catalogue are shown. |
| TC-E2E-003 | Epic "Done when": duplicate confirmation (REQ-08, REQ-09) | P1 | 1. Add the same recipe twice on one day.<br>2. Select "Add again", then repeat and select "Cancel". | Confirmation shows "Add again" and "Cancel"; two meals after "Add again", still two after "Cancel". |
| TC-E2E-004 | Epic "Done when": forced failed save (REQ-10, INV-3) | P1 | 1. Turn on the failure switch.<br>2. Try to add a meal. | "Problem saving the Meal. Please try again" and no new meal. |
| TC-E2E-005 | Epic "Done when": week-edge dates (REQ-06) | P1 | 1. Try Sun 3 Jan, Mon 4 Jan, Sun 10 Jan and Mon 11 Jan in the week of 4 Jan. | Sun 3 Jan rejected; Mon 4 Jan accepted; Sun 10 Jan accepted; Mon 11 Jan rejected. |
| TC-E2E-006 | Planner stands alone (Boundaries) | P3 | 1. Use the planner end to end. | No login, shopping list or checkout is required or shown; no recipe images; no time of day on meals. |
| TC-E2E-007 | Planner makes no live network calls (INV-5) | P2 | 1. Monitor the network while browsing, planning and opening recipes. | No call fetches or follows any recipe source link. |
