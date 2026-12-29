import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { AppShell } from "./app-shell";
import { listRecipes } from "./catalogue/catalogue";
import { PlanController } from "./controller/plan-controller";
import type { PlannedMeal } from "./domain/validation";
import { PLAN_STORAGE_KEY, PlanStore } from "./storage/plan-store";
import { PlanProvider } from "./state/plan-context";

const POMPOEN = "Pompoenrisotto met pecorino";
const clockAt = (iso: string) => () => new Date(iso);

async function renderApp(iso = "2027-01-06T10:00:00Z", controller?: PlanController) {
  return await render(
    <PlanProvider clock={clockAt(iso)} controller={controller}>
      <AppShell />
    </PlanProvider>,
  );
}

async function planPompoenOn(day: string) {
  await fireEvent.press(await screen.findByLabelText("Add a meal"));
  await fireEvent.press(await screen.findByLabelText(day));
  await fireEvent.press(await screen.findByLabelText(POMPOEN));
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe("Week (REQ-01, REQ-02, REQ-07, INV-4)", () => {
  it("opens on the week containing today with seven empty days", async () => {
    await renderApp();
    expect(await screen.findByTestId("week-label")).toHaveTextContent("4 Jan – 10 Jan · 2027-W01");
    for (const label of ["Mon 4, 0 meals", "Tue 5, 0 meals", "Sun 10, 0 meals"]) {
      expect(screen.getByLabelText(label)).toBeTruthy();
    }
    expect(screen.getAllByText("Nothing planned yet")).toHaveLength(8); // empty box + seven glance rows
  });

  it("steps to the next week and back, and shows 2026-W53 for Sun 3 Jan 2027", async () => {
    await renderApp("2027-01-06T10:00:00Z");
    await screen.findByTestId("week-label");
    await fireEvent.press(screen.getByLabelText("Next week"));
    expect(screen.getByTestId("week-label")).toHaveTextContent("11 Jan – 17 Jan · 2027-W02");
    await fireEvent.press(screen.getByLabelText("Previous week"));
    await fireEvent.press(screen.getByLabelText("Previous week"));
    expect(screen.getByTestId("week-label")).toHaveTextContent("28 Dec – 3 Jan · 2026-W53");
  });

  it("opens on 2026-W53 when today is Sun 3 Jan 2027, and offers Today only elsewhere", async () => {
    await renderApp("2027-01-03T12:00:00Z");
    expect(await screen.findByTestId("week-label")).toHaveTextContent(/2026-W53/);
    expect(screen.queryByLabelText("Today")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Next week"));
    await fireEvent.press(screen.getByLabelText("Today"));
    expect(screen.getByTestId("week-label")).toHaveTextContent(/2026-W53/);
  });
});

describe("Add a meal (REQ-03, REQ-04, REQ-11)", () => {
  it("lists the 11 catalogue recipes and no buche, Save disabled until one is chosen", async () => {
    await renderApp();
    await fireEvent.press(await screen.findByLabelText("Add a meal"));
    const rows = await screen.findAllByTestId(/^recipe-row-/);
    expect(rows).toHaveLength(11);
    expect(listRecipes()).toHaveLength(11);
    expect(screen.queryByText(/buche/i)).toBeNull();
    expect(screen.getByLabelText("Choose a recipe")).toBeDisabled();
  });

  it("saves on the chosen day, returns to the week and shows the meal (REQ-04)", async () => {
    await renderApp();
    await planPompoenOn("Tue 5");
    await fireEvent.press(screen.getByLabelText("Save to Tue 5 Jan"));
    expect(await screen.findByText(/Saved\./)).toBeTruthy();
    expect(screen.getByLabelText("Tue 5, 1 meal")).toBeTruthy();
    expect(screen.getAllByTestId(/^planned-/)).toHaveLength(1);
  });

  it("keeps meals after a full restart and opens the recipe details (REQ-12, REQ-14, INV-1)", async () => {
    const first = await renderApp();
    await planPompoenOn("Tue 5");
    await fireEvent.press(screen.getByLabelText("Save to Tue 5 Jan"));
    await screen.findByText(/Saved\./);
    await first.unmount(); // full quit: nothing in memory survives, only AsyncStorage

    await renderApp(); // a new controller reads the saved plan
    await screen.findByTestId("week-label");
    await waitFor(() => expect(screen.getByLabelText("Tue 5, 1 meal")).toBeTruthy());
    await fireEvent.press(screen.getByLabelText("Tue 5, 1 meal"));
    await fireEvent.press(await screen.findByTestId(/^planned-/));

    expect(await screen.findByText("Planned Tue 5 Jan")).toBeTruthy();
    expect(screen.getByText(/Hoofdgerecht/)).toBeTruthy();
    expect(screen.getByText(/^Yield: /)).toBeTruthy();
    const pompoen = listRecipes().find((r) => r.name === POMPOEN)!;
    for (const line of pompoen.ingredients) expect(screen.getByText(`• ${line}`)).toBeTruthy();
    pompoen.steps.forEach((s, i) => expect(screen.getByText(`${i + 1}. ${s}`)).toBeTruthy());

    const stored = JSON.parse((await AsyncStorage.getItem(PLAN_STORAGE_KEY))!);
    expect(Object.keys(stored.meals[0]).sort()).toEqual(["date", "id", "recipeId"]); // INV-1
  });

  it("refuses the same recipe twice on one day with the exact message (REQ-09)", async () => {
    await renderApp();
    await planPompoenOn("Tue 5");
    await fireEvent.press(screen.getByLabelText("Save to Tue 5 Jan"));
    await screen.findByText(/Saved\./);
    await planPompoenOn("Tue 5");
    await fireEvent.press(screen.getByLabelText("Save to Tue 5 Jan"));
    expect(
      await screen.findByText(`Not saved. ${POMPOEN} is already planned on Tue 5 Jan. Your plan has not changed.`, {
        exact: false,
      }),
    ).toBeTruthy();
  });

  it("disables Save on the first press so a double press saves once (REQ-11)", async () => {
    const stored: PlannedMeal[][] = [];
    const slow: PlanStore = {
      load: async () => [],
      save: async (m) => {
        await new Promise((r) => setTimeout(r, 20));
        stored.push([...m]);
      },
    };
    const controller = new PlanController({ store: slow, isInCatalogue: () => true, newId: () => "x" + stored.length });
    await renderApp("2027-01-06T10:00:00Z", controller);
    await planPompoenOn("Wed 6");
    const save = screen.getByLabelText("Save to Wed 6 Jan");
    await fireEvent.press(save);
    await fireEvent.press(save);
    await screen.findByText(/Saved\./);
    expect(stored).toHaveLength(1);
    expect(stored[0]).toHaveLength(1);
  });

  it("shows the failure message, re-enables Save and shows no meal when storage fails (REQ-13, INV-3)", async () => {
    const failing: PlanStore = {
      load: async () => [],
      save: async () => {
        throw new Error("disk full");
      },
    };
    const controller = new PlanController({ store: failing, isInCatalogue: () => true, newId: () => "x" });
    await renderApp("2027-01-06T10:00:00Z", controller);
    await planPompoenOn("Tue 5");
    await fireEvent.press(screen.getByLabelText("Save to Tue 5 Jan"));
    expect(
      await screen.findByText("Not saved. Something went wrong on this device. Your earlier meals are still there. Try again.", { exact: false }),
    ).toBeTruthy();
    expect(screen.getByLabelText("Save to Tue 5 Jan")).toBeEnabled();
    await fireEvent.press(screen.getByLabelText("Cancel"));
    expect(await screen.findByLabelText("Tue 5, 0 meals")).toBeTruthy();
  });
});

describe("Storage unavailable", () => {
  it("shows the banner when the plan cannot be read", async () => {
    const broken: PlanStore = {
      load: async () => {
        throw new Error("blocked");
      },
      save: async () => {},
    };
    await renderApp("2027-01-06T10:00:00Z", new PlanController({ store: broken, isInCatalogue: () => true, newId: () => "x" }));
    expect(await screen.findByText(/can't keep your plan/)).toBeTruthy();
  });
});

describe("Recipe photos (REQ-19, INV-2)", () => {
  it("shows the fallback tile with category and name on cards and rows", async () => {
    await renderApp();
    await screen.findByTestId("week-label");
    expect(screen.getAllByTestId("photo-fallback").length).toBeGreaterThanOrEqual(3);
    await fireEvent.press(screen.getByLabelText("Add a meal"));
    await screen.findAllByTestId(/^recipe-row-/);
    expect(screen.getAllByTestId("photo-fallback")).toHaveLength(11);
  });
});
