# Unit test results: Plan my week (story 1)

Run: 2026-12-29T08:41:07.188Z · Node v24.18.0 · 432 ms
Command: `node tests/run-unit-tests.mjs` (tests in `tests/unit/`, run by Node's built-in test runner)

**Result: 83 passed, 0 failed, 83 total.**

## catalogue.test.js

| Result | Test |
| --- | --- |
| PASS | E01-REQ-04: the real catalogue has 11 recipes and no pending buche |
| PASS | E01-REQ-11: the risotto record reads as name, category, yield, 13 ingredients, 3 steps and a source |
| PASS | every recipe has a stable id, a name, a category and a yield |
| PASS | toRecipe accepts plain-string steps and missing optional fields |
| PASS | loadCatalogue reads index.json then each file and sorts by name |

## planner-change.test.js

| Result | Test |
| --- | --- |
| PASS | E02-REQ-02: moving changes only the date, keeps id and recipe, and the meal leaves the old day |
| PASS | E02-REQ-02: the first and last day of the week are valid targets, in both directions |
| PASS | E02-REQ-04 / INV-1: the days just outside the meal's week are refused and nothing changes |
| PASS | week 2026-W53: a meal on 2 January 2027 can go to 28 December but not to 4 January |
| PASS | assumption: choosing the day the meal is already on changes nothing and saves nothing |
| PASS | assumption: a moved meal goes to the end of the target day's list |
| PASS | E02-REQ-08 / INV-6: moving one of two same-recipe meals on a day leaves the other, other days and the recipe alone |
| PASS | E02-REQ-11 / INV-5: a failed move leaves the plan as it was and says so |
| PASS | moving a meal that is gone (removed in another tab) is refused clearly |
| PASS | E02-REQ-06: removing deletes only that meal and returns it with its place |
| PASS | E02-REQ-09 / INV-3: removing the only meal leaves an empty, valid day |
| PASS | E02-REQ-07: restore puts the meal back with the same id, date, recipe and place |
| PASS | restore twice does not duplicate the meal |
| PASS | E02-REQ-11: a failed removal keeps the meal; a failed undo keeps the plan and Undo can be tried again |
| PASS | removing an unknown meal is refused |
| PASS | E02-REQ-10: after a move, a removal and an undo, a new planner over the same store shows the final plan |
| PASS | two tabs: a move keeps meals another tab added |
| PASS | two tabs: when another tab already removed or moved the meal, this tab shows what is really saved |

## planner.test.js

| Result | Test |
| --- | --- |
| PASS | E01-REQ-05: scheduling saves a meal with its own id, the date and the recipe id |
| PASS | E01-REQ-05: the first day (Monday) and the last day (Sunday) of the week are accepted |
| PASS | E01-REQ-08 / BR1: days just outside the open week are refused and nothing is saved |
| PASS | E01-REQ-08: an impossible calendar date is refused |
| PASS | E01-REQ-08 / BR2: a recipe that is not in the catalogue is refused |
| PASS | E01-REQ-06: a day can hold several meals, in the order they were added |
| PASS | E01-REQ-07 / BR4: the same recipe twice on one day gives two meals with different ids |
| PASS | BR4: the same recipe on different days is allowed |
| PASS | E01-REQ-09 / BR5: when saving fails the meal is not shown as saved and earlier meals stay |
| PASS | E01-REQ-02 / BR3: an empty week and empty days are valid |
| PASS | E01-REQ-03: meals only show in their own week (2026-W53 versus 2027-W01) |
| PASS | E01-REQ-10: a new planner over the same store shows the saved meals on their saved dates |
| PASS | E01-REQ-13 / INV-7: a stored meal holds only id, date and recipe id |
| PASS | E01-REQ-10: meals saved from another tab are kept when this tab saves |

## pwa.test.js

| Result | Test |
| --- | --- |
| PASS | manifest: installable basics |
| PASS | manifest: every icon exists and has the size it claims; a maskable one is present |
| PASS | index.html links the manifest, theme colour and iOS icon, and the app registers the service worker |
| PASS | service worker: every precached file exists, and every source module is precached |
| PASS | build.py: dist is self-contained, with a catalogue index that matches the recipes |

## recipe-details.test.js

| Result | Test |
| --- | --- |
| PASS | E01-REQ-11: every one of the 11 recipes shows all its ingredients and steps, in order |
| PASS | E01-REQ-11: details come from the recipe passed in at display time, not from the stored meal |
| PASS | E01-REQ-11: the details name the planned day and the Dutch text carries lang="nl" |
| PASS | E01-REQ-12: all 11 recipes show their source as plain text with no link |
| PASS | E01-REQ-12: a recipe without a source shows no Source heading |
| PASS | E01-REQ-13 / INV-7: after planning every recipe, storage holds only id, date and recipe id |
| PASS | E01-REQ-11 failure path: a stored recipe id that is not in the catalogue shows a clear message and a way back |

## store.test.js

| Result | Test |
| --- | --- |
| PASS | E01-REQ-10: saved meals load back unchanged |
| PASS | an empty store loads as an empty plan |
| PASS | unreadable or wrong-shape data loads as an empty plan instead of crashing |
| PASS | entries missing an id, date or recipe id are dropped |
| PASS | E01-REQ-09: save throws when the storage refuses the write |
| PASS | storage that throws on read counts as an empty plan |
| PASS | E01-REQ-09: blocked site data does not crash start-up; saving then fails with an error |

## view.test.js

| Result | Test |
| --- | --- |
| PASS | E01-REQ-01: the week view shows seven day cards Monday to Sunday with the range and ISO week |
| PASS | E01-REQ-01: today is tagged only in the week that holds it |
| PASS | E01-REQ-02: an empty week shows "No meal yet" on all seven days and "Nothing planned yet." |
| PASS | E01-REQ-03: week 2026-W53 is labelled and "Back to this week" appears off the current week |
| PASS | E01-REQ-05 / 06 / 07: a day shows every meal, including the same recipe twice |
| PASS | a meal row shows name, category and yield, and a new meal is marked |
| PASS | loading state: summary says loading and no day cards show |
| PASS | E01-REQ-04: the add sheet lists every recipe; the confirm button names the day once a recipe is chosen |
| PASS | E01-REQ-09: the confirm button is disabled while saving and an error message is shown after a failure |
| PASS | a recipe already on the chosen day is labelled but still selectable |
| PASS | E01-REQ-11 / 12: details show category, yield, all ingredients and steps, and the source as text, not a link |
| PASS | E01-REQ-11: a recipe missing from the catalogue shows "We couldn't load this recipe." and a way back |
| PASS | recipe text is escaped so catalogue content cannot inject markup |
| PASS | E02-REQ-01 / 05: each meal row has a Change button named after the meal and day; the open button is unchanged |
| PASS | E02-REQ-01 / 05: the change sheet offers Move and Remove and names the planned day |
| PASS | E02-REQ-03: the move sheet offers exactly the seven days of the meal's own week and marks the current day |
| PASS | E02-REQ-02: choosing another day enables a button that names the new day; saving and error states show |

## week.test.js

| Result | Test |
| --- | --- |
| PASS | mondayOf: any day of 2027-W01 maps to Monday 4 January 2027 |
| PASS | weekDates: the week of 4 January 2027 runs Monday 4 to Sunday 10 |
| PASS | 1, 2 and 3 January 2027 belong to week 2026-W53, not 2027-W01 |
| PASS | isoWeek: known weeks of other years |
| PASS | previous and next week step by seven days across the year boundary |
| PASS | weekdayIndex: Monday is 0 and Sunday is 6 |
| PASS | isInWeek: first and last day are in, the days just outside are not |
| PASS | parseDate rejects text that only looks like a date |
| PASS | brusselsToday reads the calendar date in Europe/Brussels, not UTC |
| PASS | formatLong gives weekday and day month |
