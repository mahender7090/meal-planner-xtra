import { useSyncExternalStore } from "react";

/** The three layouts of the design: a phone, a tablet ("wide") and a desktop with two panes. */
export type Layout = "phone" | "wide" | "desk";

const wide = "(min-width: 600px)";
const desk = "(min-width: 1200px)";

/**
 * Calls a function each time the window becomes wider or narrower than a limit of the design.
 *
 * @param onChange The function to call.
 * @returns The function that stops this.
 */
function subscribe(onChange: () => void): () => void {
  const queries = [wide, desk].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

/**
 * Finds the layout that fits the width of the window.
 *
 * @returns The layout.
 */
function currentLayout(): Layout {
  if (window.matchMedia(desk).matches) {
    return "desk";
  }
  return window.matchMedia(wide).matches ? "wide" : "phone";
}

/**
 * Gives the layout for the width of the window, and follows each change of that width.
 *
 * @returns The layout.
 */
export function useLayout(): Layout {
  return useSyncExternalStore(subscribe, currentLayout);
}
