import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import App from "./App";

jest.mock("./dates", () => ({ ...jest.requireActual("./dates"), todayBrussels: () => "2027-01-06" }));

const RISOTTO = { id: "urn:r", name: "Pompoenrisotto met pecorino" };
const mkWeek = (meals: any[] = []) => ({
  id: "2027-W01", startDate: "2027-01-04", endDate: "2027-01-10", previousWeekId: "2026-W53", nextWeekId: "2027-W02",
  days: Array.from({ length: 7 }, (_, i) => {
    const date = `2027-01-${String(4 + i).padStart(2, "0")}`;
    return { date, meals: meals.filter((m) => m.date === date).map((m) => ({ ...m })) };
  }),
});

let saved: any[], addMode: "ok" | "fail" | "noslot";
beforeEach(() => {
  saved = []; addMode = "ok";
  (global as any).fetch = jest.fn(async (_url: string, init: any) => {
    const { query, variables } = JSON.parse(init.body);
    const data = (d: object) => ({ json: async () => ({ data: d }) });
    if (query.includes("weekContaining") || query.includes("week(id")) {
      return data({ weekContaining: mkWeek(saved), week: mkWeek(saved) });
    }
    if (query.includes("recipes")) return data({ recipes: [RISOTTO] });
    if (query.includes("recipe(id")) {
      return data({ recipe: { ...RISOTTO, category: "Hoofdgerecht", yield: "4 personen", ingredients: ["1 sjalot"], steps: ["Fruit sjalot"], source: "https://x.test" } });
    }
    if (query.includes("addPlannedMeal")) {
      if (addMode === "fail") throw new Error("network");
      if (!variables.i.slot) return data({ addPlannedMeal: { meal: null, needsConfirmation: false, userErrors: [{ code: "SLOT_REQUIRED", message: "Choose a slot: breakfast, lunch, dinner or snack." }] } });
      saved.push({ id: "m1", date: variables.i.date, slot: variables.i.slot, recipe: RISOTTO });
      return data({ addPlannedMeal: { meal: { id: "m1" }, needsConfirmation: false, userErrors: [] } });
    }
    const ok = (name: string, extra: object = {}) => data({ [name]: { needsConfirmation: false, userErrors: [], ...extra } });
    if (query.includes("mutation($i:MovePlannedMealInput")) {
      if (addMode === "fail") throw new Error("network");
      const m = saved.find((x) => x.id === variables.i.mealId);
      m.date = variables.i.date; m.slot = variables.i.slot;
      return ok("movePlannedMeal", { meal: { id: m.id } });
    }
    if (query.includes("removePlannedMeal")) {
      if (addMode === "fail") throw new Error("network");
      saved = saved.filter((x) => x.id !== variables.i.mealId);
      return ok("removePlannedMeal", { removedMealId: variables.i.mealId });
    }
    if (query.includes("restorePlannedMeal")) {
      saved.push({ id: variables.i.mealId, date: variables.i.date, slot: variables.i.slot, recipe: RISOTTO });
      return ok("restorePlannedMeal", { meal: { id: variables.i.mealId } });
    }
    throw new Error("unexpected " + query);
  });
});

async function toPlanScreen() {
  await render(<App />);
  await fireEvent.press(await screen.findByText("Add a meal"));
  await fireEvent.press(await screen.findByText(RISOTTO.name));
}

describe("App", () => {
  it("opens on the week containing today with empty days", async () => {
    await render(<App />);
    expect(await screen.findByText("This week")).toBeTruthy();
    expect(screen.getByText("4 – 10 Jan 2027")).toBeTruthy();
    expect(screen.getAllByText("Nothing planned")).toHaveLength(4);
  });
  it("asks for a slot and saves nothing when none is chosen", async () => {
    await toPlanScreen();
    await fireEvent.press(screen.getByText("Add to plan"));
    expect(await screen.findByText(/Choose a slot/)).toBeTruthy();
    expect(saved).toEqual([]);
  });
  it("plans dinner on Tuesday, shows it, and opens its recipe details", async () => {
    await toPlanScreen();
    await fireEvent.press(screen.getByLabelText("Tuesday 5"));
    await fireEvent.press(screen.getByText("Dinner"));
    await fireEvent.press(screen.getByText("Add to plan"));
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toMatchObject({ date: "2027-01-05", slot: "DINNER" });
    expect(await screen.findByText("Tuesday 5 January")).toBeTruthy();
    await fireEvent.press(await screen.findByText(RISOTTO.name));
    expect(await screen.findByText("Hoofdgerecht")).toBeTruthy();
    expect(screen.getByText("4 personen")).toBeTruthy();
    expect(screen.getByText("• 1 sjalot")).toBeTruthy();
    expect(screen.getByText("https://x.test")).toBeTruthy();
  });
  it("does not show the meal as saved when the save fails", async () => {
    addMode = "fail";
    await toPlanScreen();
    await fireEvent.press(screen.getByText("Dinner"));
    await fireEvent.press(screen.getByText("Add to plan"));
    expect(await screen.findByText(/We couldn't save your meal/)).toBeTruthy();
    expect(saved).toEqual([]);
    expect(screen.getByText("Add to plan")).toBeTruthy(); // retry stays available
  });

  async function openSavedMeal() {
    saved.push({ id: "m1", date: "2027-01-05", slot: "DINNER", recipe: RISOTTO });
    await render(<App />);
    await fireEvent.press(await screen.findByLabelText("Tuesday 5"));
    await fireEvent.press(await screen.findByText(RISOTTO.name));
    await fireEvent.press(await screen.findByText("Move"));
  }

  it("moves a meal to Friday, shows it only there, and Undo puts it back", async () => {
    await openSavedMeal();
    await fireEvent.press(screen.getByLabelText("Friday 8"));
    await fireEvent.press(screen.getByText("Move meal"));
    expect(await screen.findByText("Moved to Friday dinner")).toBeTruthy();
    expect(saved[0]).toMatchObject({ id: "m1", date: "2027-01-08", slot: "DINNER" });
    await fireEvent.press(screen.getByText("Undo"));
    await waitFor(() => expect(saved[0]).toMatchObject({ id: "m1", date: "2027-01-05" }));
  });
  it("removes only after confirming, keeps 'Keep it' harmless, and Undo restores the same id", async () => {
    saved.push({ id: "m1", date: "2027-01-05", slot: "DINNER", recipe: RISOTTO });
    saved.push({ id: "m2", date: "2027-01-07", slot: "DINNER", recipe: RISOTTO });
    await render(<App />);
    await fireEvent.press(await screen.findByLabelText("Tuesday 5"));
    await fireEvent.press(await screen.findByText(RISOTTO.name));
    await fireEvent.press(await screen.findByText("Remove"));
    expect(await screen.findByText("Remove this meal?")).toBeTruthy();
    await fireEvent.press(screen.getByText("Keep it"));
    expect(saved).toHaveLength(2);
    await fireEvent.press(screen.getByText("Remove")); // reopen the sheet
    await fireEvent.press(screen.getAllByText("Remove").at(-1)!); // confirm in the sheet
    expect(await screen.findByText("Removed")).toBeTruthy();
    expect(saved.map((m) => m.id)).toEqual(["m2"]); // the same recipe on another day stays
    await fireEvent.press(screen.getByText("Undo"));
    await waitFor(() => expect(saved.map((m) => m.id).sort()).toEqual(["m1", "m2"]));
  });
  it("shows the last saved plan and a failure message when a move cannot be saved", async () => {
    await openSavedMeal();
    addMode = "fail";
    await fireEvent.press(screen.getByLabelText("Friday 8"));
    await fireEvent.press(screen.getByText("Move meal"));
    expect(await screen.findByText("We couldn't save the change. Your plan is as it was.")).toBeTruthy();
    expect(saved[0]).toMatchObject({ date: "2027-01-05" });
  });
});
