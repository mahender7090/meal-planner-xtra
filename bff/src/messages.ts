import type { RuleError } from "./backend-client.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-28" -> "28 Dec 2026" */
export function prettyDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** English wording lives only here (INV-8). */
export type Context = "add" | "change" | "undo";

export function userMessage(e: RuleError, ctx: Context = "add"): string {
  const p = e.params ?? {};
  switch (e.code) {
    case "SLOT_REQUIRED":
      return "Choose a slot: breakfast, lunch, dinner or snack.";
    case "DATE_OUTSIDE_WEEK":
      return `This week covers ${prettyDate(String(p.startDate))} to ${prettyDate(String(p.endDate))}. Choose a day in that range.`;
    case "RECIPE_NOT_FOUND":
      return "That recipe is not in the catalogue, so it was not saved.";
    case "SNACK_LIMIT_REACHED":
      return `A day holds at most ${p.limit ?? 3} snacks. Choose another day or slot.`;
    case "MEAL_ALREADY_EXISTS":
      return "That meal is already planned.";
    case "MEAL_NOT_FOUND":
      return "This meal is no longer planned.";
    case "SAVE_FAILED":
      if (ctx === "change") return "We couldn't save the change. Your plan is as it was.";
      if (ctx === "undo") return "We couldn't undo that. Your plan is as it was.";
      return "We couldn't save your meal. Your plan hasn't changed.";
    case "INVALID_WEEK":
    case "INVALID_DATE":
      return "That week or date is not valid.";
    default:
      return "Something went wrong. Nothing was saved.";
  }
}
