// Command pattern: each successful change is described together with the command that reverses it (AD-19).
// Nothing is stored on the server; the reverse command lives in memory for the length of the toast.
import { movePlannedMeal, restorePlannedMeal, slotLabel, type PlannedMeal, type Slot } from "./api";
import { weekdayName } from "./dates";
import type { ToastMessage } from "./hooks/useToast";

const UNDO_FAILED = "We couldn't undo that. Your plan is as it was.";

type Reverse = () => Promise<{ userErrors: { message: string }[] }>;

/** Runs the reverse command, then reports back with an error message or nothing. */
function undoWith(reverse: Reverse, then: (errorMessage: string | null) => Promise<void>): () => Promise<void> {
  return async () => {
    let message: string | null = null;
    try {
      message = (await reverse()).userErrors[0]?.message ?? null;
    } catch {
      message = UNDO_FAILED;
    }
    await then(message);
  };
}

export interface Change {
  toast: ToastMessage;
  /** Date to keep selected after the week reloads. */
  showDate: string;
}

export function removedChange(weekId: string, meal: PlannedMeal, afterUndo: (date: string, error: string | null) => Promise<void>): Change {
  return {
    showDate: meal.date,
    toast: {
      text: "Removed",
      undo: undoWith(
        () => restorePlannedMeal({ weekId, mealId: meal.id, recipeId: meal.recipe!.id, date: meal.date, slot: meal.slot }),
        (error) => afterUndo(meal.date, error),
      ),
    },
  };
}

export function movedChange(
  weekId: string, from: PlannedMeal, to: { date: string; slot: Slot },
  afterUndo: (date: string, error: string | null) => Promise<void>,
): Change {
  return {
    showDate: to.date,
    toast: {
      text: `Moved to ${weekdayName(to.date)} ${slotLabel(to.slot).toLowerCase()}`,
      undo: undoWith(
        () => movePlannedMeal({ weekId, mealId: from.id, date: from.date, slot: from.slot, confirmed: true }),
        (error) => afterUndo(from.date, error),
      ),
    },
  };
}
