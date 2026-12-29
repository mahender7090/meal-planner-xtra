import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import * as Crypto from "expo-crypto";
import { hasRecipe } from "../catalogue/catalogue";
import { PlanController, ScheduleResult } from "../controller/plan-controller";
import { Clock, DateString, todayInBrussels } from "../domain/dates";
import type { PlannedMeal } from "../domain/validation";
import { AsyncStoragePlanStore } from "../storage/plan-store";

export type Banner = { kind: "success" | "error"; text: string } | null;
export type LoadStatus = "loading" | "ready" | "error";

type PlanContextValue = {
  status: LoadStatus;
  meals: readonly PlannedMeal[];
  today: DateString;
  selectedDate: DateString;
  setSelectedDate: (date: DateString) => void;
  banner: Banner;
  setBanner: (banner: Banner) => void;
  highlightId: string | null;
  setHighlightId: (id: string | null) => void;
  schedule: (openWeekDays: readonly DateString[], date: string, recipeId: string) => Promise<ScheduleResult>;
  reload: () => void;
};

const PlanContext = createContext<PlanContextValue | null>(null);

export function usePlan(): PlanContextValue {
  const ctx = useContext(PlanContext);
  if (!ctx) throw new Error("usePlan must be used inside PlanProvider");
  return ctx;
}

type Props = {
  children: React.ReactNode;
  /** Injected in tests. */
  controller?: PlanController;
  clock?: Clock;
};

export function PlanProvider({ children, controller: injected, clock }: Props) {
  const controller = useMemo(
    () =>
      injected ??
      new PlanController({
        store: new AsyncStoragePlanStore(),
        isInCatalogue: hasRecipe,
        newId: () => Crypto.randomUUID(),
      }),
    [injected],
  );
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [meals, setMeals] = useState<readonly PlannedMeal[]>([]);
  const today = useMemo(() => todayInBrussels(clock), [clock]);
  // A1: the app always opens on the week that contains today, with today selected.
  const [selectedDate, setSelectedDate] = useState<DateString>(today);
  const [banner, setBanner] = useState<Banner>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const mounted = useRef(true);

  const load = useCallback(() => {
    setStatus("loading");
    controller
      .load()
      .then((loaded) => {
        if (!mounted.current) return;
        setMeals(loaded);
        setStatus("ready");
      })
      .catch(() => {
        if (mounted.current) setStatus("error");
      });
  }, [controller]);

  useEffect(() => {
    mounted.current = true;
    load();
    return () => {
      mounted.current = false;
    };
  }, [load]);

  const schedule = useCallback<PlanContextValue["schedule"]>(
    async (openWeekDays, date, recipeId) => {
      const result = await controller.schedule(openWeekDays, date, recipeId);
      // INV-3: the screen shows the plan only after the write has succeeded.
      if (result.ok) setMeals(controller.getMeals());
      return result;
    },
    [controller],
  );

  const value = useMemo<PlanContextValue>(
    () => ({
      status, meals, today, selectedDate, setSelectedDate, banner, setBanner,
      highlightId, setHighlightId, schedule, reload: load,
    }),
    [status, meals, today, selectedDate, banner, highlightId, schedule, load],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}
