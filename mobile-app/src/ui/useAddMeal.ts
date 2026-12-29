import { useCallback, useEffect, useRef, useState } from "react";
import type { IsoDate, Planner, Week } from "../domain/types";
import { dateOutsideWeek, strings, toastAdded } from "../strings";

const FEEDBACK_MS = 2000;

export interface PendingRepeat {
  recipeId: string;
  date: IsoDate;
}

/**
 * Adding a recipe to a day, shared by the recipe list (+) and the recipe screen ("Add to plan").
 * Rules: save -> toast; failure -> banner and nothing shown as saved (INV-3); a recipe already on that day
 * -> the "Already planned" question before anything is saved (REQ-08, REQ-09).
 *
 * Taps are never dropped. A second tap while the first write is running goes to the planner too, and the
 * store's write queue decides: it sees the first meal and answers "duplicate" (AD-6). Only one question is
 * ever open at a time, so a double tap shows the dialog once.
 */
export function useAddMeal(planner: Planner, week: Week, onSaved?: () => void) {
  const [banner, setBanner] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [checkId, setCheckId] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<Record<string, number>>({});
  const [repeat, setRepeat] = useState<PendingRepeat | null>(null);
  const repeatRef = useRef<PendingRepeat | null>(null); // set synchronously so two results cannot both open the dialog
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);

  useEffect(
    () => () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const bump = (recipeId: string, by: 1 | -1) =>
    setPendingIds((current) => ({ ...current, [recipeId]: Math.max(0, (current[recipeId] ?? 0) + by) }));

  const save = useCallback(
    async (recipeId: string, date: IsoDate, confirmDuplicate: boolean) => {
      setBanner(null);
      bump(recipeId, 1);
      const result = await planner.schedule(week, date, recipeId, confirmDuplicate ? { confirmDuplicate: true } : undefined);
      if (!alive.current) return;
      bump(recipeId, -1);
      if (result.ok) {
        setCheckId(recipeId);
        setToast(toastAdded(date));
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          setCheckId(null);
          setToast(null);
        }, FEEDBACK_MS);
        onSaved?.();
        return;
      }
      if (result.reason === "duplicate") {
        if (!repeatRef.current) {
          repeatRef.current = { recipeId, date };
          setRepeat({ recipeId, date });
        }
        return;
      }
      // Nothing is shown as saved. The customer stays on the screen with the button active again.
      setBanner(
        result.reason === "date-outside-week"
          ? dateOutsideWeek(week)
          : result.reason === "recipe-not-in-catalogue"
            ? strings.recipeNotInCatalogue
            : strings.saveFailed,
      );
    },
    [planner, week, onSaved],
  );

  /** + on the list, or "Add to plan" on the recipe screen. */
  const request = useCallback(
    (recipeId: string, date: IsoDate) => {
      if (repeatRef.current) return; // a question is already open
      return save(recipeId, date, false);
    },
    [save],
  );

  const confirmRepeat = useCallback(() => {
    const open = repeatRef.current;
    repeatRef.current = null;
    setRepeat(null);
    if (open) return save(open.recipeId, open.date, true);
  }, [save]);

  /** Cancel, Back or a tap outside the dialog: close it and leave the plan unchanged. */
  const cancelRepeat = useCallback(() => {
    repeatRef.current = null;
    setRepeat(null);
  }, []);

  return {
    banner,
    clearBanner: () => setBanner(null),
    toast,
    checkId,
    isPending: (recipeId: string) => (pendingIds[recipeId] ?? 0) > 0,
    repeat,
    request,
    confirmRepeat,
    cancelRepeat,
  };
}
