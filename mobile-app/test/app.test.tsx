// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { App } from "../src/App.tsx";
import { CAKE, plannedMeal, RISOTTO, setWindowWidth, simulateBff, type SimulatedBff } from "./simulated-bff.ts";

let bff: SimulatedBff;

beforeEach(() => {
  // It is already Tuesday 5 January in Brussels, and still Monday in London.
  vi.useFakeTimers({ now: new Date("2027-01-04T23:30:00Z"), toFake: ["Date"] });
  setWindowWidth(390);
  bff = simulateBff();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/**
 * Presses a button as soon as it is on the screen.
 *
 * @param name The text or the label of the button.
 */
async function press(name: string | RegExp): Promise<void> {
  fireEvent.click(await screen.findByRole("button", { name }));
}

/**
 * Makes some answers of the BFF slow.
 *
 * @param path The addresses that become slow.
 * @returns The function that lets the slow answers arrive.
 */
function slowDown(path: RegExp): () => Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>();
  bff.slow = { path, until: promise };
  return () =>
    act(async () => {
      resolve();
      await new Promise((done) => setTimeout(done, 20));
    });
}

/** Opens the app, opens "Add a meal" on the empty Tuesday, and picks the risotto. */
async function pickRisotto(): Promise<void> {
  render(<App />);
  await press("Add a meal on Tuesday 5 January");
  await press(/^Pompoenrisotto/);
}

test("the app opens on the week and the day of today in Brussels", async () => {
  render(<App />);
  const today = await screen.findByRole("button", { name: "Tuesday 5 January, today, nothing planned" });
  expect(today.getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("4–10 January 2027")).toBeTruthy();
  expect(screen.getByText("Week 1")).toBeTruthy();
  expect(screen.getByText("Your week is empty")).toBeTruthy();
});

test("the selected day shows its meals at breakfast, lunch and dinner, in the order of the courses", async () => {
  bff.meals.set("2027-01-05 lunch", [plannedMeal("m1", RISOTTO)]);
  bff.meals.set("2027-01-05 dinner", [plannedMeal("m2", CAKE), plannedMeal("m3", RISOTTO)]);
  render(<App />);
  const dinner = await screen.findByRole("region", { name: "Dinner" });
  const rows = within(dinner).getAllByRole("button", { name: /Opens the recipe/ });
  expect(rows.map((row) => row.getAttribute("aria-label"))).toEqual([
    "Pompoenrisotto, Hoofdgerecht, chosen. Opens the recipe.",
    "Marmercake, Dessert, chosen. Opens the recipe.",
  ]);
  expect(within(screen.getByRole("region", { name: "Lunch" })).getByText("Pompoenrisotto")).toBeTruthy();
  expect(within(screen.getByRole("region", { name: "Breakfast" })).queryByText("Pompoenrisotto")).toBeNull();

  await press("Wednesday 6 January, nothing planned");
  expect(screen.getByText("Nothing planned yet")).toBeTruthy();
});

test("the arrows open the previous and the next week", async () => {
  render(<App />);
  await press("Previous week, 28 December to 3 January");
  expect(await screen.findByText("28 December 2026 – 3 January 2027")).toBeTruthy();
  expect(screen.getByText("Week 53")).toBeTruthy();
  await press("Next week, 4 to 10 January");
  expect(await screen.findByText("4–10 January 2027")).toBeTruthy();
  expect(screen.getByRole("button", { name: /5 January, today/ }).getAttribute("aria-pressed")).toBe("true");
});

test("the app stays on the open week when another week does not open", async () => {
  bff.meals.set("2027-01-05 dinner", [plannedMeal("m1", RISOTTO)]);
  render(<App />);
  await screen.findByText("Pompoenrisotto");
  bff.down = /W02/;
  await press("Next week, 11 to 17 January");
  expect((await screen.findByRole("alert")).textContent).toContain("We couldn't open 11–17 January.");
  expect(screen.getByText("Pompoenrisotto")).toBeTruthy();
  expect(screen.getByText("4–10 January 2027")).toBeTruthy();

  bff.down = null;
  await press("Try again");
  expect(await screen.findByText("11–17 January 2027")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
});

test("a plan that is not available shows a message, and Try again opens it", async () => {
  bff.down = /weeks/;
  render(<App />);
  expect((await screen.findByRole("alert")).textContent).toContain("We can't show your plan right now.");
  expect(screen.queryByText("Your week is empty")).toBeNull();
  bff.down = null;
  await press("Try again");
  expect(await screen.findByText("Your week is empty")).toBeTruthy();
});

test("missing names give one message when all are missing, and a text on the row when one is missing", async () => {
  bff.meals.set("2027-01-05 dinner", [plannedMeal("m1", null)]);
  render(<App />);
  expect(await screen.findByText("Recipe names can't be loaded right now.")).toBeTruthy();
  expect(screen.getByText("Recipe name unavailable")).toBeTruthy();

  bff.meals.set("2027-01-05 lunch", [plannedMeal("m2", RISOTTO)]);
  await press("Try again");
  expect(await screen.findByText("Recipe no longer available")).toBeTruthy();
  expect(screen.queryByText("Recipe names can't be loaded right now.")).toBeNull();
});

test("the recipe list can show one course", async () => {
  render(<App />);
  await press("Add a meal on Tuesday 5 January");
  expect(await screen.findByRole("button", { name: /^Pompoenrisotto.*4 personen/ })).toBeTruthy();
  await press("Dessert");
  expect(screen.getByRole("button", { name: /^Marmercake/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /^Pompoenrisotto/ })).toBeNull();
});

test("a saved meal shows on the chosen day and meal time, with a confirmation", async () => {
  await pickRisotto();
  await press("Friday 8 January");
  await press("Lunch");
  await press("Add to lunch");
  expect(await screen.findByText("Added Pompoenrisotto to lunch on Friday 8 January.")).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(within(screen.getByRole("region", { name: "Lunch" })).getByText("Pompoenrisotto")).toBeTruthy();
  expect(bff.sent).toEqual([
    {
      week: "2027-W01",
      mealId: expect.stringMatching(/^[0-9a-f-]{36}$/),
      body: { date: "2027-01-08", slot: "lunch", recipeId: RISOTTO.id },
    },
  ]);
});

test("the button of a meal time opens Add a meal with that meal time selected", async () => {
  bff.meals.set("2027-01-05 dinner", [plannedMeal("m1", CAKE)]);
  render(<App />);
  await press("Add a recipe to breakfast on Tuesday 5 January");
  await press(/^Pompoenrisotto/);
  expect(screen.getByRole("button", { name: "Breakfast" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: "Tuesday 5 January" }).getAttribute("aria-pressed")).toBe("true");
});

test("the same recipe cannot be added twice to one meal time", async () => {
  bff.meals.set("2027-01-05 dinner", [plannedMeal("m1", RISOTTO)]);
  render(<App />);
  await press("Add another recipe to dinner on Tuesday 5 January");
  await press(/^Pompoenrisotto.*4 personen/);
  expect(screen.getByText(/is already in dinner on Tuesday 5 January/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Add to dinner" })).toHaveProperty("disabled", true);
  await press("Lunch");
  expect(screen.getByRole("button", { name: "Add to lunch" })).toHaveProperty("disabled", false);
});

test("a failed save keeps the choices, and a second attempt uses the same meal id", async () => {
  bff.onSave = 503;
  await pickRisotto();
  await press("Lunch");
  await press("Add to lunch");
  expect((await screen.findByRole("alert")).textContent).toContain("We couldn't save this meal.");
  expect(screen.getByRole("button", { name: "Lunch" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.queryByText(/^Added/)).toBeNull();

  bff.onSave = "save";
  await press("Try again");
  expect(await screen.findByText(/^Added Pompoenrisotto to lunch/)).toBeTruthy();
  expect(bff.sent).toHaveLength(2);
  expect(bff.sent[1]).toEqual(bff.sent[0]);
});

test("a meal that is saved without an answer shows one time as saved", async () => {
  bff.onSave = "save-without-answer";
  await pickRisotto();
  await press("Add to dinner");
  expect(await screen.findByText(/^Added Pompoenrisotto to dinner/)).toBeTruthy();
  expect(screen.getAllByRole("button", { name: /Opens the recipe/ })).toHaveLength(1);
  await press(/Opens the recipe/);
  expect(screen.queryByText(/^Added/)).toBeNull();
});

test("without any certainty the user must check the week, and the app reads the week again", async () => {
  await pickRisotto();
  bff.down = /weeks/;
  await press("Add to dinner");
  expect((await screen.findByRole("alert")).textContent).toContain("We couldn't confirm that your meal was saved.");
  expect(screen.queryByText(/^Added/)).toBeNull();

  bff.down = null;
  bff.meals.set("2027-01-05 dinner", [plannedMeal("m1", RISOTTO)]);
  await press("Back to my week");
  expect(await screen.findByRole("button", { name: /^Pompoenrisotto.*Opens the recipe/ })).toBeTruthy();
});

test("a recipe that is no longer available can be replaced by another recipe", async () => {
  bff.onSave = 400;
  await pickRisotto();
  await press("Add to dinner");
  expect((await screen.findByRole("alert")).textContent).toContain("That recipe is no longer available");
  await press("Choose another recipe");
  expect(await screen.findByRole("button", { name: /^Marmercake/ })).toBeTruthy();
});

test("a recipe list that is not available shows a message, and Try again loads it", async () => {
  bff.down = /recipes/;
  render(<App />);
  await press("Add a meal on Tuesday 5 January");
  expect((await screen.findByRole("alert")).textContent).toContain("We can't load the recipes right now.");
  bff.down = null;
  await press("Try again");
  expect(await screen.findByRole("button", { name: /^Pompoenrisotto/ })).toBeTruthy();
});

test("the recipe details show all parts, and the source is only text", async () => {
  bff.meals.set("2027-01-05 dinner", [plannedMeal("m1", RISOTTO)]);
  render(<App />);
  await press(/^Pompoenrisotto/);
  const dialog = await screen.findByRole("dialog", { name: "Pompoenrisotto" });
  for (const text of ["Tuesday 5 January", "Dinner", "✓ Chosen", "Hoofdgerecht", "4 personen", RISOTTO.source]) {
    expect(within(dialog).getByText(text)).toBeTruthy();
  }
  const lines = within(dialog).getAllByRole("listitem").map((line) => line.textContent);
  expect(lines).toEqual([...RISOTTO.ingredients, ...RISOTTO.steps]);
  expect(within(dialog).queryByRole("link")).toBeNull();
});

test("the details say that the meal is still planned when the recipe is not available or gone", async () => {
  bff.meals.set("2027-01-05 dinner", [plannedMeal("m1", RISOTTO)]);
  bff.down = /recipes/;
  render(<App />);
  await press(/^Pompoenrisotto/);
  const message = await screen.findByRole("alert");
  expect(message.textContent).toContain("We can't load this recipe right now.");
  expect(message.textContent).toContain("Your meal is still planned on Tuesday 5 January.");

  bff.down = null;
  bff.recipes = [CAKE];
  await press("Try again");
  expect(await screen.findByText("This recipe is no longer available.")).toBeTruthy();
  await press("Back to my week");
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("the keyboard focus goes to the panel, and Escape closes the panel", async () => {
  render(<App />);
  await press("Add a meal on Tuesday 5 January");
  const dialog = await screen.findByRole("dialog", { name: "Add a meal" });
  expect(document.activeElement).toBe(within(dialog).getByRole("heading", { name: "Add a meal" }));
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { name: "My meal plan" })));
});

test("a desktop shows the panel next to the week", async () => {
  setWindowWidth(1280);
  render(<App />);
  expect(await screen.findByText("Nothing open")).toBeTruthy();
  await press("Add a meal on Tuesday 5 January");
  const pane = await screen.findByRole("complementary", { name: "Add a meal" });
  await press(/^Pompoenrisotto/);
  expect(within(pane).getByRole("button", { name: "Change" })).toBeTruthy();
  await press("Add to dinner");
  expect(await screen.findByText(/^Added Pompoenrisotto/)).toBeTruthy();
});

test("a late answer for another week does not replace the week in which the user adds a meal", async () => {
  render(<App />);
  await screen.findByText("Your week is empty");
  const arrive = slowDown(/W02/);
  await press("Next week, 11 to 17 January");
  await press("Add a meal on Tuesday 5 January");
  await press(/^Pompoenrisotto/);
  await arrive();
  expect(screen.getByText("4–10 January 2027")).toBeTruthy();
  await press("Add to dinner");
  expect(await screen.findByText(/^Added Pompoenrisotto/)).toBeTruthy();
  expect(bff.sent[0]!.week).toBe("2027-W01");
  expect(screen.getByRole("button", { name: "Tuesday 5 January, today, 1 recipe planned" })).toBeTruthy();
});

test("the week shows a meal only after the backend confirms it", async () => {
  await pickRisotto();
  const arrive = slowDown(/meals/);
  await press("Add to dinner");
  expect(await screen.findByRole("button", { name: "Saving…" })).toHaveProperty("disabled", true);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.getByRole("dialog")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Tuesday 5 January, today, nothing planned" })).toBeTruthy();
  await arrive();
  expect(screen.getByRole("button", { name: "Tuesday 5 January, today, 1 recipe planned" })).toBeTruthy();
});

test("an older answer does not remove a meal that is saved after it", async () => {
  await pickRisotto();
  bff.down = /weeks/;
  await press("Add to dinner");
  await screen.findByRole("alert");
  bff.down = null;
  const arrive = slowDown(/weeks\/2027-W01$/);
  await press("Back to my week");
  bff.slow = null;
  await press("Add a meal on Tuesday 5 January");
  await press(/^Marmercake/);
  await press("Add to dinner");
  await screen.findByText(/^Added Marmercake/);
  await arrive();
  expect(screen.getByRole("button", { name: /^Marmercake.*Opens the recipe/ })).toBeTruthy();
});

test("the week also shows an earlier unclear meal after another meal is saved", async () => {
  await pickRisotto();
  bff.down = /weeks/;
  await press("Add to dinner");
  await screen.findByRole("alert");
  // The backend saved the first meal, but the app could not see that.
  bff.down = null;
  bff.meals.set("2027-01-05 dinner", [plannedMeal("m1", RISOTTO)]);
  await press("Change");
  await press(/^Marmercake/);
  await press("Add to dinner");
  expect(await screen.findByRole("button", { name: /^Pompoenrisotto.*Opens the recipe/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /^Marmercake.*Opens the recipe/ })).toBeTruthy();
});

test("a second attempt after an unclear save uses the same meal id", async () => {
  await pickRisotto();
  bff.onSave = 503;
  bff.down = /weeks\/2027-W01$/;
  await press("Add to dinner");
  expect((await screen.findByRole("alert")).textContent).toContain("We couldn't confirm");
  bff.down = null;
  bff.onSave = "save";
  await press("Try again");
  await screen.findByText(/^Added Pompoenrisotto/);
  expect(bff.sent[1]).toEqual(bff.sent[0]);
});

test("adding a meal does not say that the recipes with a missing name are gone", async () => {
  bff.meals.set("2027-01-05 lunch", [plannedMeal("m1", null)]);
  render(<App />);
  await screen.findByText("Recipe name unavailable");
  bff.meals.set("2027-01-05 lunch", [plannedMeal("m1", CAKE)]);
  await press("Add a recipe to dinner on Tuesday 5 January");
  await press(/^Pompoenrisotto/);
  await press("Add to dinner");
  expect(await screen.findByRole("button", { name: /^Marmercake.*Opens the recipe/ })).toBeTruthy();
  expect(screen.queryByText("Recipe no longer available")).toBeNull();
});

test("two fast presses on the arrow move two weeks", async () => {
  render(<App />);
  await screen.findByText("Your week is empty");
  const next = screen.getByRole("button", { name: /^Next week/ });
  // The second press comes before the answer to the first one.
  fireEvent.click(next);
  fireEvent.click(next);
  expect(await screen.findByText("18–24 January 2027")).toBeTruthy();
});

test("the keyboard focus stays in the panel after a recipe is picked or changed", async () => {
  await pickRisotto();
  // The simulated browser gives a pressed button no focus, so the test does that.
  const change = screen.getByRole("button", { name: "Change" });
  expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
  change.focus();
  fireEvent.click(change);
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Add a meal" }));
});
