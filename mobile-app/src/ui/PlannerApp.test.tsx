import React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { createServices } from "../services";
import { PLAN_KEY } from "../store/planStore";
import { withWriteFailureSwitch } from "../store/storage";
import { createFakeStorage, makeGate } from "../testing/fakeStorage";
import { PlannerApp } from "./PlannerApp";

const RISOTTO = "urn:xtra:mealplanner:fixture:libelle-lekker-1991";
const STEW = "urn:xtra:mealplanner:fixture:libelle-lekker-79605";
const TODAY = () => new Date("2026-12-29T10:00:00Z"); // Tue 29 Dec 2026, week 2026-W53

async function open(disk = createFakeStorage(), clock: () => Date = TODAY) {
  const failable = withWriteFailureSwitch(disk);
  const services = createServices(failable, { clock });
  const view = await render(<PlannerApp services={services} failSwitch={failable} />);
  return { disk, view };
}

async function goToDemoWeek() {
  await fireEvent.press(await screen.findByLabelText("Next week, button"));
  await screen.findByText("4 – 10 Jan");
}

async function addToTuesday(recipeId: string) {
  await fireEvent.press(screen.getByLabelText("Add meal on Tuesday 5 January, button"));
  await screen.findByText("Add to Tuesday 5 Jan");
  await fireEvent.press(screen.getByTestId(`add-${recipeId}`));
}

describe("Week view (REQ-01, REQ-02, REQ-05)", () => {
  it("opens on the week that contains today, with 7 empty days", async () => {
    await open();
    expect(await screen.findByText("28 Dec – 3 Jan")).toBeTruthy();
    expect(screen.getByText("Week 53 · 2026")).toBeTruthy();
    expect(await screen.findAllByText("Nothing planned")).toHaveLength(7);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("opens on the Brussels week even when the UTC date is already the next day", async () => {
    // 23:30 UTC on Sun 3 Jan 2027 is Mon 4 Jan, 00:30 in Brussels.
    await open(createFakeStorage(), () => new Date("2027-01-03T23:30:00Z"));
    expect(await screen.findByText("4 – 10 Jan")).toBeTruthy();
  });

  it("steps to the demo week with the next arrow, and back again", async () => {
    await open();
    await goToDemoWeek();
    expect(screen.getByText("Week 1 · 2027")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Previous week, button"));
    expect(await screen.findByText("28 Dec – 3 Jan")).toBeTruthy();
  });

  it("marks only today's header with \"· Today\", as in the mockup", async () => {
    await open();
    expect(await screen.findByText("29 Dec · Today")).toBeTruthy();
    expect(screen.getAllByText(/· Today/)).toHaveLength(1);
    expect(screen.getByText("30 Dec")).toBeTruthy();
    expect(screen.getByText("My week")).toBeTruthy();
  });

  it("labels today for screen readers", async () => {
    await open();
    expect(await screen.findByLabelText("Tuesday 29 December, today")).toBeTruthy();
  });
});

describe("Choose a recipe (REQ-03)", () => {
  it("lists exactly the 11 catalogue recipes with their category, and not the Buche", async () => {
    await open();
    await goToDemoWeek();
    await fireEvent.press(screen.getByLabelText("Add meal on Tuesday 5 January, button"));
    await screen.findByText("Add to Tuesday 5 Jan");
    expect(screen.getAllByTestId(/^recipe-urn:/)).toHaveLength(11);
    const risotto = screen.getByTestId(`recipe-${RISOTTO}`);
    expect(within(risotto).getByText("Pompoenrisotto met pecorino")).toBeTruthy();
    expect(within(risotto).getByText("Hoofdgerecht · 4 personen")).toBeTruthy();
    expect(screen.getByText("Rudolfjes")).toBeTruthy();
    expect(screen.queryByText(/Buche/)).toBeNull();
  });

  it("filters by category without changing the plan", async () => {
    const { disk } = await open();
    await goToDemoWeek();
    await fireEvent.press(screen.getByLabelText("Add meal on Tuesday 5 January, button"));
    await screen.findByText("Add to Tuesday 5 Jan");
    await fireEvent.press(screen.getByLabelText("Dessert, button"));
    expect(screen.getAllByTestId(/^recipe-urn:/)).toHaveLength(3);
    expect(disk.data.has(PLAN_KEY)).toBe(false);
  });
});

describe("Add a meal and find it again (REQ-04, REQ-11)", () => {
  it("saves Pompoenrisotto on Tue 5 Jan, shows a toast, and shows it on Tuesday after going back", async () => {
    const { disk } = await open();
    await goToDemoWeek();
    await addToTuesday(RISOTTO);

    expect(await screen.findByText("Added to Tuesday 5 Jan")).toBeTruthy();
    expect(JSON.parse(disk.data.get(PLAN_KEY) as string).meals).toEqual([
      { id: expect.any(String), date: "2027-01-05", recipeId: RISOTTO },
    ]);

    await fireEvent.press(screen.getByLabelText("Back, button"));
    const tuesday = await screen.findByTestId("day-2027-01-05");
    expect(await within(tuesday).findByText("Pompoenrisotto met pecorino")).toBeTruthy();
    expect(within(tuesday).getByText("Hoofdgerecht")).toBeTruthy();
    expect(within(screen.getByTestId("day-2027-01-04")).getByText("Nothing planned")).toBeTruthy();
  });

  it("shows two meals on one day and leaves the other six days empty (REQ-05)", async () => {
    await open();
    await goToDemoWeek();
    await addToTuesday(RISOTTO);
    await screen.findByText("Added to Tuesday 5 Jan");
    await fireEvent.press(screen.getByTestId(`add-${STEW}`));
    await waitFor(() => expect(screen.getByTestId(`add-${STEW}`)).toBeTruthy());
    await fireEvent.press(screen.getByLabelText("Back, button"));

    const tuesday = await screen.findByTestId("day-2027-01-05");
    await within(tuesday).findByText("Pompoenrisotto met pecorino");
    expect(within(tuesday).getByText("Hindestoofpot met vijgen en chocolade")).toBeTruthy();
    expect(screen.getAllByText("Nothing planned")).toHaveLength(6);
  });

  it("shows the saved meal on its day after a restart (a new app on the same storage)", async () => {
    const disk = createFakeStorage();
    const first = await open(disk);
    await goToDemoWeek();
    await addToTuesday(RISOTTO);
    await screen.findByText("Added to Tuesday 5 Jan");
    await first.view.unmount();

    // Restart: fresh services and a fresh component tree over the same stored data.
    await open(disk);
    await goToDemoWeek();
    const tuesday = await screen.findByTestId("day-2027-01-05");
    expect(await within(tuesday).findByText("Pompoenrisotto met pecorino")).toBeTruthy();
  });
});

describe("Failed save (REQ-10, INV-3)", () => {
  it("shows the problem message, leaves the week unchanged and keeps earlier meals", async () => {
    const { disk } = await open();
    await goToDemoWeek();
    await addToTuesday(STEW); // saved while writes still work
    await screen.findByText("Added to Tuesday 5 Jan");
    const saved = disk.data.get(PLAN_KEY);

    await fireEvent(screen.getByTestId("dev-fail-switch"), "valueChange", true);
    await fireEvent.press(screen.getByTestId(`add-${RISOTTO}`));

    expect(await screen.findByText("Problem saving the Meal. Please try again")).toBeTruthy();
    expect(disk.data.get(PLAN_KEY)).toBe(saved);

    await fireEvent.press(screen.getByLabelText("Back, button"));
    const tuesday = await screen.findByTestId("day-2027-01-05");
    await within(tuesday).findByText("Hindestoofpot met vijgen en chocolade");
    expect(within(tuesday).queryByText("Pompoenrisotto met pecorino")).toBeNull();
  });

  it("clears the problem message when the customer taps + again after the failure is gone", async () => {
    await open();
    await goToDemoWeek();
    await fireEvent.press(screen.getByLabelText("Add meal on Tuesday 5 January, button"));
    await screen.findByText("Add to Tuesday 5 Jan");
    await fireEvent(screen.getByTestId("dev-fail-switch"), "valueChange", true);
    await fireEvent.press(screen.getByTestId(`add-${RISOTTO}`));
    await screen.findByText("Problem saving the Meal. Please try again");

    await fireEvent(screen.getByTestId("dev-fail-switch"), "valueChange", false);
    await fireEvent.press(screen.getByTestId(`add-${RISOTTO}`));
    expect(await screen.findByText("Added to Tuesday 5 Jan")).toBeTruthy();
    expect(screen.queryByText("Problem saving the Meal. Please try again")).toBeNull();
  });
});

describe("Unreadable saved plan", () => {
  it("shows an error with Try again and does not overwrite the stored plan", async () => {
    const future = JSON.stringify({ version: 2, meals: [] });
    const { disk } = await open(createFakeStorage({ [PLAN_KEY]: future }));
    expect(await screen.findByText("Your saved plan could not be loaded.")).toBeTruthy();
    expect(screen.getByLabelText("Try again, button")).toBeTruthy();
    await act(async () => {});
    expect(disk.data.get(PLAN_KEY)).toBe(future);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// S2, S3 and S4
// ---------------------------------------------------------------------------------------------------------------

type Seed = { id: string; date: string; recipeId: string };
const planOf = (...meals: Seed[]) => JSON.stringify({ version: 1, meals });
const storedMeals = (disk: { data: Map<string, string> }): Seed[] => JSON.parse(disk.data.get(PLAN_KEY) as string).meals;
const FAIL_ADD = "Problem saving the Meal. Please try again";
const FAIL_CHANGE = "Problem saving the change. Please try again";

const TUE_RISOTTO: Seed = { id: "m1", date: "2027-01-05", recipeId: RISOTTO };
const TUE_STEW: Seed = { id: "m2", date: "2027-01-05", recipeId: STEW };

async function openDemoWeek(...meals: Seed[]) {
  const opened = await open(createFakeStorage(meals.length ? { [PLAN_KEY]: planOf(...meals) } : {}));
  await goToDemoWeek();
  return opened;
}

async function openRecipeFromList(recipeId: string) {
  await fireEvent.press(screen.getByLabelText("Add meal on Tuesday 5 January, button"));
  await screen.findByText("Add to Tuesday 5 Jan");
  await fireEvent.press(screen.getByTestId(`open-${recipeId}`));
  await screen.findByText("Recipe");
}

describe("S2: read the recipe, then add it (REQ-05, REQ-06)", () => {
  it("opens a recipe from the list and shows name, category, yield, ingredients and steps", async () => {
    const { catalogue } = createServices(createFakeStorage());
    const recipe = catalogue.get(RISOTTO)!;
    await openDemoWeek();
    await openRecipeFromList(RISOTTO);

    expect(screen.getByText("Pompoenrisotto met pecorino")).toBeTruthy();
    expect(screen.getByText("Hoofdgerecht · 4 personen")).toBeTruthy();
    expect(screen.getByText("Ingrediënten")).toBeTruthy();
    expect(screen.getByText("Bereiding")).toBeTruthy();
    expect(recipe.ingredients.length).toBeGreaterThan(0);
    expect(recipe.steps.length).toBeGreaterThan(0);
    expect(screen.getAllByText(recipe.ingredients[0]).length).toBeGreaterThan(0);
    expect(screen.getAllByText(recipe.steps[0]).length).toBeGreaterThan(0);
  });

  it("has no control to change the number of persons", async () => {
    await openDemoWeek();
    await openRecipeFromList(RISOTTO);
    expect(screen.queryByLabelText(/person|serving|portion/i)).toBeNull();
  });

  it("shows the source as plain text that cannot be pressed", async () => {
    await openDemoWeek();
    await openRecipeFromList(RISOTTO);
    const source = screen.getByTestId("recipe-source");
    expect(source.props.onPress).toBeUndefined();
    expect(source.props.onPressIn).toBeUndefined();
  });

  it("opens from a planned meal with that meal's day preselected and marked as already planned", async () => {
    await openDemoWeek(TUE_RISOTTO);
    await fireEvent.press(await screen.findByTestId("open-meal-m1"));
    await screen.findByText("Recipe");
    expect(screen.getByLabelText("Tuesday 5 January, already planned, selected")).toBeTruthy();
    expect(screen.getByLabelText("Monday 4 January")).toBeTruthy();
  });

  it("adds the recipe to another day of the week from the recipe screen", async () => {
    const { disk } = await openDemoWeek();
    await openRecipeFromList(RISOTTO);
    await fireEvent.press(screen.getByTestId("day-chip-2027-01-07"));
    await fireEvent.press(screen.getByTestId("add-to-plan"));

    expect(await screen.findByText("Added to Thursday 7 Jan")).toBeTruthy();
    expect(storedMeals(disk)).toEqual([{ id: expect.any(String), date: "2027-01-07", recipeId: RISOTTO }]);

    await fireEvent.press(screen.getByLabelText("Back, button")); // back to the recipe list
    await fireEvent.press(await screen.findByLabelText("Back, button")); // back to the week
    const thursday = await screen.findByTestId("day-2027-01-07");
    expect(await within(thursday).findByText("Pompoenrisotto met pecorino")).toBeTruthy();
  });

  it("shows an error and no add button when the recipe cannot be read, and keeps the plan", async () => {
    const lost: Seed = { id: "m9", date: "2027-01-05", recipeId: "urn:xtra:mealplanner:fixture:gone" };
    const { disk } = await openDemoWeek(lost);
    const before = disk.data.get(PLAN_KEY);
    await fireEvent.press(await screen.findByTestId("open-meal-m9"));

    expect(await screen.findByText("This recipe could not be loaded.")).toBeTruthy();
    expect(screen.getByLabelText("Try again, button")).toBeTruthy();
    expect(screen.queryByTestId("add-to-plan")).toBeNull();
    expect(screen.queryByTestId("day-chip-2027-01-05")).toBeNull();
    expect(disk.data.get(PLAN_KEY)).toBe(before);
  });

  it("shows the problem message when the save fails, and leaves the plan unchanged", async () => {
    const { disk } = await openDemoWeek();
    await openRecipeFromList(RISOTTO);
    await fireEvent(screen.getByTestId("dev-fail-switch"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("add-to-plan"));
    expect(await screen.findByText(FAIL_ADD)).toBeTruthy();
    expect(disk.data.has(PLAN_KEY)).toBe(false);
  });
});

describe("S3: repeats are confirmed first (REQ-07, REQ-08)", () => {
  async function openRepeatDialog() {
    const opened = await openDemoWeek(TUE_RISOTTO);
    await addToTuesday(RISOTTO);
    await screen.findByText("Already planned");
    return opened;
  }

  it("asks before adding a recipe that is already planned on that day", async () => {
    await openRepeatDialog();
    expect(screen.getByText(/is already planned on Tuesday 5 January\. Add it again\?/)).toBeTruthy();
    expect(screen.getByLabelText("Cancel, button")).toBeTruthy();
    expect(screen.getByLabelText("Add again, button")).toBeTruthy();
  });

  it("leaves the plan unchanged on Cancel", async () => {
    const { disk } = await openRepeatDialog();
    const before = disk.data.get(PLAN_KEY);
    await fireEvent.press(screen.getByTestId("dialog-cancel"));
    await waitFor(() => expect(screen.queryByText("Already planned")).toBeNull());
    expect(disk.data.get(PLAN_KEY)).toBe(before);
    expect(screen.queryByText("Added to Tuesday 5 Jan")).toBeNull();
  });

  it("leaves the plan unchanged when the customer taps outside the dialog", async () => {
    const { disk } = await openRepeatDialog();
    const before = disk.data.get(PLAN_KEY);
    await fireEvent.press(screen.getByTestId("overlay-scrim"));
    await waitFor(() => expect(screen.queryByText("Already planned")).toBeNull());
    expect(disk.data.get(PLAN_KEY)).toBe(before);
  });

  it("saves a second meal on Add again", async () => {
    const { disk } = await openRepeatDialog();
    await fireEvent.press(screen.getByTestId("dialog-confirm"));
    expect(await screen.findByText("Added to Tuesday 5 Jan")).toBeTruthy();
    expect(storedMeals(disk).filter((meal) => meal.recipeId === RISOTTO && meal.date === "2027-01-05")).toHaveLength(2);
  });

  it("shows the problem message and saves nothing when Add again fails", async () => {
    const { disk } = await openRepeatDialog();
    const before = disk.data.get(PLAN_KEY);
    await fireEvent(screen.getByTestId("dev-fail-switch"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("dialog-confirm"));
    expect(await screen.findByText(FAIL_ADD)).toBeTruthy();
    expect(disk.data.get(PLAN_KEY)).toBe(before);
  });

  it("does not ask for a different recipe on a day that holds another one", async () => {
    await openDemoWeek(TUE_RISOTTO);
    await addToTuesday(STEW);
    expect(await screen.findByText("Added to Tuesday 5 Jan")).toBeTruthy();
    expect(screen.queryByText("Already planned")).toBeNull();
  });

  it("asks once, and saves once, when a new recipe is tapped twice before the first save finishes", async () => {
    const disk = createFakeStorage();
    await open(disk);
    await goToDemoWeek();
    await fireEvent.press(screen.getByLabelText("Add meal on Tuesday 5 January, button"));
    await screen.findByText("Add to Tuesday 5 Jan");

    const held = makeGate();
    disk.gate = held.gate;
    // Both taps happen while the first write is still held open.
    await fireEvent.press(screen.getByTestId(`add-${RISOTTO}`));
    await fireEvent.press(screen.getByTestId(`add-${RISOTTO}`));
    await act(async () => held.open());

    expect(await screen.findByText("Already planned")).toBeTruthy();
    expect(screen.getAllByText("Already planned")).toHaveLength(1);
    expect(storedMeals(disk)).toHaveLength(1);
  });

  it("asks from the recipe screen too", async () => {
    await openDemoWeek(TUE_RISOTTO);
    await fireEvent.press(await screen.findByTestId("open-meal-m1"));
    await screen.findByText("Recipe");
    await fireEvent.press(screen.getByTestId("add-to-plan"));
    expect(await screen.findByText("Already planned")).toBeTruthy();
  });
});

describe("S4: move or remove a planned meal (REQ-09)", () => {
  async function openActions(id: string) {
    await fireEvent.press(await screen.findByTestId(`meal-actions-${id}`));
    await screen.findByTestId("action-move");
  }

  it("opens an actions sheet named after the recipe with view, move and remove", async () => {
    await openDemoWeek(TUE_RISOTTO);
    await openActions("m1");
    expect(screen.getAllByText("Pompoenrisotto met pecorino").length).toBeGreaterThan(1);
    expect(screen.getByLabelText("View recipe, button")).toBeTruthy();
    expect(screen.getByLabelText("Move to another day, button")).toBeTruthy();
    expect(screen.getByLabelText("Remove from plan, button")).toBeTruthy();
  });

  it("opens the recipe from the sheet with the meal's day preselected", async () => {
    await openDemoWeek(TUE_RISOTTO);
    await openActions("m1");
    await fireEvent.press(screen.getByTestId("action-view"));
    await screen.findByText("Recipe");
    expect(screen.getByLabelText("Tuesday 5 January, already planned, selected")).toBeTruthy();
  });

  it("moves a meal to another day of the same week and leaves the other meal where it is", async () => {
    const { disk } = await openDemoWeek(TUE_RISOTTO, TUE_STEW);
    await openActions("m1");
    await fireEvent.press(screen.getByTestId("action-move"));
    await screen.findByText("Move to another day");
    expect(screen.getByTestId("day-chip-2027-01-05")).toBeDisabled(); // the day it is on now

    await fireEvent.press(screen.getByTestId("day-chip-2027-01-07"));
    await fireEvent.press(screen.getByTestId("move-here"));

    const thursday = await screen.findByTestId("day-2027-01-07");
    expect(await within(thursday).findByText("Pompoenrisotto met pecorino")).toBeTruthy();
    const tuesday = screen.getByTestId("day-2027-01-05");
    expect(within(tuesday).getByText("Hindestoofpot met vijgen en chocolade")).toBeTruthy();
    expect(within(tuesday).queryByText("Pompoenrisotto met pecorino")).toBeNull();
    expect(storedMeals(disk)).toEqual([
      { id: "m1", date: "2027-01-07", recipeId: RISOTTO },
      { id: "m2", date: "2027-01-05", recipeId: STEW },
    ]);
  });

  it("does not move anything until a day is chosen", async () => {
    const { disk } = await openDemoWeek(TUE_RISOTTO);
    const before = disk.data.get(PLAN_KEY);
    await openActions("m1");
    await fireEvent.press(screen.getByTestId("action-move"));
    await screen.findByText("Move to another day");
    await fireEvent.press(screen.getByTestId("move-here"));
    expect(screen.getByText("Move to another day")).toBeTruthy();
    expect(disk.data.get(PLAN_KEY)).toBe(before);
  });

  it("asks first when the move would repeat the recipe on that day, and Cancel keeps the meal where it was", async () => {
    const onThursday: Seed = { id: "m3", date: "2027-01-07", recipeId: RISOTTO };
    const { disk } = await openDemoWeek(TUE_RISOTTO, onThursday);
    const before = disk.data.get(PLAN_KEY);
    await openActions("m1");
    await fireEvent.press(screen.getByTestId("action-move"));
    await fireEvent.press(screen.getByTestId("day-chip-2027-01-07"));
    await fireEvent.press(screen.getByTestId("move-here"));

    expect(await screen.findByText("Already planned")).toBeTruthy();
    expect(screen.getByText(/is already planned on Thursday 7 January/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("dialog-cancel"));
    expect(disk.data.get(PLAN_KEY)).toBe(before);

    // The customer can still change their mind and confirm.
    await fireEvent.press(screen.getByTestId("move-here"));
    await screen.findByText("Already planned");
    await fireEvent.press(screen.getByTestId("dialog-confirm"));
    const thursday = await screen.findByTestId("day-2027-01-07");
    await waitFor(() => expect(within(thursday).getAllByText("Pompoenrisotto met pecorino")).toHaveLength(2));
    expect(storedMeals(disk).find((meal) => meal.id === "m1")?.date).toBe("2027-01-07");
  });

  it("keeps the meal where it was and shows the problem message when a move fails", async () => {
    const { disk } = await openDemoWeek(TUE_RISOTTO);
    const before = disk.data.get(PLAN_KEY);
    await openActions("m1");
    await fireEvent.press(screen.getByTestId("action-move"));
    await fireEvent.press(screen.getByTestId("day-chip-2027-01-07"));
    await fireEvent(screen.getByTestId("dev-fail-switch"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("move-here"));

    expect(await screen.findByText(FAIL_CHANGE)).toBeTruthy();
    expect(disk.data.get(PLAN_KEY)).toBe(before);
  });

  it("asks before removing, and Cancel leaves the meal", async () => {
    const { disk } = await openDemoWeek(TUE_RISOTTO);
    const before = disk.data.get(PLAN_KEY);
    await openActions("m1");
    await fireEvent.press(screen.getByTestId("action-remove"));
    expect(await screen.findByText("Remove from plan?")).toBeTruthy();
    expect(screen.getByText(/will be removed from Tuesday 5 January\. Your other meals stay as they are\./)).toBeTruthy();

    await fireEvent.press(screen.getByTestId("dialog-cancel"));
    await waitFor(() => expect(screen.queryByText("Remove from plan?")).toBeNull());
    expect(disk.data.get(PLAN_KEY)).toBe(before);
    expect(within(screen.getByTestId("day-2027-01-05")).getByText("Pompoenrisotto met pecorino")).toBeTruthy();
  });

  it("removes only that meal and shows the day as empty again", async () => {
    const { disk } = await openDemoWeek(TUE_RISOTTO, { id: "m4", date: "2027-01-06", recipeId: STEW });
    await openActions("m1");
    await fireEvent.press(screen.getByTestId("action-remove"));
    await fireEvent.press(await screen.findByTestId("dialog-confirm"));

    await waitFor(() => expect(within(screen.getByTestId("day-2027-01-05")).getByText("Nothing planned")).toBeTruthy());
    expect(within(screen.getByTestId("day-2027-01-06")).getByText("Hindestoofpot met vijgen en chocolade")).toBeTruthy();
    expect(storedMeals(disk)).toEqual([{ id: "m4", date: "2027-01-06", recipeId: STEW }]);
  });

  it("keeps the meal and shows the problem message when a removal fails", async () => {
    const { disk } = await openDemoWeek(TUE_RISOTTO);
    const before = disk.data.get(PLAN_KEY);
    await openActions("m1");
    await fireEvent.press(screen.getByTestId("action-remove"));
    await screen.findByText("Remove from plan?");
    await fireEvent(screen.getByTestId("dev-fail-switch"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("dialog-confirm"));

    expect(await screen.findByText(FAIL_CHANGE)).toBeTruthy();
    expect(disk.data.get(PLAN_KEY)).toBe(before);
  });

  it("keeps the change after a restart (a new app on the same storage)", async () => {
    const { disk, view } = await openDemoWeek(TUE_RISOTTO);
    await openActions("m1");
    await fireEvent.press(screen.getByTestId("action-move"));
    await fireEvent.press(screen.getByTestId("day-chip-2027-01-09"));
    await fireEvent.press(screen.getByTestId("move-here"));
    await within(await screen.findByTestId("day-2027-01-09")).findByText("Pompoenrisotto met pecorino");
    await view.unmount();

    await open(disk);
    await goToDemoWeek();
    const saturday = await screen.findByTestId("day-2027-01-09");
    expect(await within(saturday).findByText("Pompoenrisotto met pecorino")).toBeTruthy();
    expect(within(screen.getByTestId("day-2027-01-05")).getByText("Nothing planned")).toBeTruthy();
  });

  it("works in a week other than the demo week (REQ-18)", async () => {
    const nextWeek: Seed = { id: "m5", date: "2027-01-12", recipeId: RISOTTO }; // Tue, week 2027-W02
    const { disk } = await openDemoWeek(nextWeek);
    await fireEvent.press(screen.getByLabelText("Next week, button"));
    await screen.findByText("Week 2 · 2027");
    await openActions("m5");
    await fireEvent.press(screen.getByTestId("action-move"));
    expect(screen.getByTestId("day-chip-2027-01-11")).toBeTruthy(); // Mon of the shown week
    await fireEvent.press(screen.getByTestId("day-chip-2027-01-14"));
    await fireEvent.press(screen.getByTestId("move-here"));

    await within(await screen.findByTestId("day-2027-01-14")).findByText("Pompoenrisotto met pecorino");
    expect(storedMeals(disk)).toEqual([{ id: "m5", date: "2027-01-14", recipeId: RISOTTO }]);
  });
});
