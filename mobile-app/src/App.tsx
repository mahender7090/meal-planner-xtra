import { dateOfMoment, datesOfWeek, weekAfter, weekOfMoment, type MealSlot, type WeekView } from "@meal-planner/shared";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AddPanel } from "./AddPanel.tsx";
import { readWeek, saveMeal, type MealChoice, type SaveResult } from "./api.ts";
import { dayLabel, dayNumber, rangeLabel, shortRange, weekdayName, weekTitle } from "./dates.ts";
import { countRecipes, DayMeals } from "./DayMeals.tsx";
import { mealsOfDay, SLOT_NAMES, withSavedMeal } from "./meals.ts";
import { Banner, Icon, Loading } from "./parts.tsx";
import { RecipePanel, type PlacedMeal } from "./RecipePanel.tsx";
import { useLayout } from "./use-layout.ts";

/** The time that a confirmation stays on the screen, in milliseconds. */
const CONFIRMATION_MS = 5000;

/** The panel that is open over or next to the week. */
type OpenPanel = { kind: "add"; date: string; slot: MealSlot } | ({ kind: "recipe" } & PlacedMeal);

/**
 * Shows the seven days of the week as buttons, with one dot for each meal (at most three).
 *
 * @param props The open week, the selected day, today, and the function that selects another day.
 * @returns The buttons.
 */
function DayStrip(props: {
  view: WeekView;
  selected: string;
  today: string;
  onSelect: (date: string) => void;
}): ReactNode {
  const strip = useRef<HTMLDivElement>(null);

  // On a narrow phone the seven days do not fit, so the selected day must scroll into view.
  useEffect(() => {
    strip.current?.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [props.selected]);

  return (
    <div className="days" role="group" aria-label="Days of the week" ref={strip}>
      {props.view.days.map(({ date }) => {
        const meals = mealsOfDay(props.view, date);
        const isToday = date === props.today;
        const planned = meals.length === 0 ? "nothing planned" : `${countRecipes(meals.length)} planned`;
        return (
          <button
            key={date}
            className={isToday ? "day today" : "day"}
            aria-pressed={date === props.selected}
            aria-current={isToday ? "date" : undefined}
            aria-label={`${dayLabel(date)}${isToday ? ", today" : ""}, ${planned}`}
            onClick={() => props.onSelect(date)}
          >
            <span aria-hidden="true">{weekdayName(date).slice(0, 3)}</span>
            <b aria-hidden="true">{dayNumber(date)}</b>
            <span className="dots" aria-hidden="true">
              {meals.slice(0, 3).map((meal) => (
                <i key={meal.id} className={meal.state} />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * The user app: the week view, with "Add a meal" and the recipe details in a panel.
 *
 * @returns The complete screen.
 */
export function App(): ReactNode {
  const layout = useLayout();
  const today = dateOfMoment(new Date());
  const [week, setWeek] = useState(() => weekOfMoment(new Date()));
  const [view, setView] = useState<WeekView | null>(null);
  const [isDown, setIsDown] = useState(false);
  const [failedWeek, setFailedWeek] = useState<string | null>(null);
  const [selected, setSelected] = useState(today);
  const [panel, setPanel] = useState<OpenPanel | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const latestRequest = useRef(0);
  // The week that the user asked for last. It is not yet on the screen while its answer is on the way.
  const requestedWeek = useRef(week);
  // True when the week on the screen can be old. Only a successful reading of the week makes it false.
  const isStale = useRef(false);

  /**
   * Reads a week and shows it. When that fails, a week that is already on the screen stays there.
   *
   * @param next The ISO year-week to open. It can be the open week, to read it again.
   */
  async function openWeek(next: string): Promise<void> {
    const request = ++latestRequest.current;
    const isStep = view !== null && next !== week;
    requestedWeek.current = next;
    setFailedWeek(null);
    if (!isStep) {
      setWeek(next);
      setIsDown(false);
    }
    try {
      const opened = await readWeek(next);
      // The answer to an older request must not replace the week that the user asked for last.
      if (request !== latestRequest.current) {
        return;
      }
      const dates = opened.days.map((day) => day.date);
      isStale.current = false;
      setWeek(next);
      setView(opened);
      setSelected((date) => (dates.includes(date) ? date : dates.includes(today) ? today : dates[0]!));
      if (isStep) {
        setPanel(null);
      }
    } catch {
      if (request !== latestRequest.current) {
        return;
      }
      if (isStep) {
        requestedWeek.current = week;
        setFailedWeek(next);
      } else {
        setView(null);
        setIsDown(true);
        // Without a week there are no days to choose from.
        setPanel((open) => (open?.kind === "add" ? null : open));
      }
    }
  }

  useEffect(() => {
    void openWeek(week);
    // The app opens the week of today one time. After that, only the user opens another week.
  }, []);

  useEffect(() => {
    if (confirmation) {
      const timer = setTimeout(() => setConfirmation(""), CONFIRMATION_MS);
      return () => clearTimeout(timer);
    }
  }, [confirmation]);

  const screenTitle = panel === null ? "My meal plan" : panel.kind === "add" ? "Add a meal" : "Recipe details";
  useEffect(() => {
    document.title = `${screenTitle} – Meal planner`;
  }, [screenTitle]);

  /** Ignores the answers that are still on the way, so that they cannot replace what the user does now. */
  function ignoreLateAnswers(): void {
    latestRequest.current += 1;
    requestedWeek.current = week;
  }

  /** Reads the open week again when the week on the screen can be old. */
  function refreshWhenStale(): void {
    if (isStale.current) {
      void openWeek(week);
    }
  }

  /**
   * Opens a panel for the week on the screen. A confirmation of an earlier meal goes away, so that it does not cover the panel.
   *
   * @param next The panel to open.
   */
  function open(next: OpenPanel): void {
    ignoreLateAnswers();
    setConfirmation("");
    setPanel(next);
    refreshWhenStale();
  }

  /** Closes the panel and puts the keyboard focus back on the title of the page. */
  function closePanel(): void {
    setPanel(null);
    // The page behind a sheet accepts the focus only after the sheet is gone.
    setTimeout(() => title.current?.focus({ preventScroll: true }));
    refreshWhenStale();
  }

  /**
   * Saves a meal. The week shows the meal only after the backend confirms it.
   *
   * @param mealId The id of the new meal.
   * @param choice The recipe, the day and the meal time.
   * @returns The result.
   */
  async function save(mealId: string, choice: MealChoice): Promise<SaveResult> {
    ignoreLateAnswers();
    setIsSaving(true);
    const { result, view: current } = await saveMeal(week, mealId, choice);
    setIsSaving(false);
    if (current) {
      isStale.current = false;
      setView(current);
    }
    // Recipe names that were missing can be available again, so the week is also read again in that case.
    if (result === "unconfirmed" || areNamesDown) {
      isStale.current = true;
    }
    if (result === "saved") {
      setView((shown) => shown && withSavedMeal(shown, mealId, choice));
      setSelected(choice.date);
      setConfirmation(
        `Added ${choice.recipe.name} to ${SLOT_NAMES[choice.slot].toLowerCase()} on ${dayLabel(choice.date)}.`,
      );
      closePanel();
    }
    return result;
  }

  const dates = datesOfWeek(week);
  const isDesk = layout === "desk";
  const hasMeals = view !== null && mealsOfDay(view, selected).length > 0;
  // When no name is known, the catalogue is probably down. When only some are missing, those recipes are gone.
  const meals = view?.days.flatMap((day) => mealsOfDay(view, day.date)) ?? [];
  const areNamesDown = meals.length > 0 && meals.every((meal) => meal.recipeName === null);

  const weekContent = (
    <>
      {view && <DayStrip view={view} selected={selected} today={today} onSelect={setSelected} />}
      <main className="body" id="main" tabIndex={-1}>
        {failedWeek && (
          <Banner
            kind="error"
            title={`We couldn't open ${shortRange(datesOfWeek(failedWeek))}.`}
            text={`You are still on ${shortRange(dates)}.`}
            action={{ label: "Try again", onClick: () => void openWeek(failedWeek) }}
          />
        )}
        {isDown && (
          <Banner
            kind="error"
            title="We can't show your plan right now."
            text="Your saved meals are safe. Please try again in a moment."
            action={{ label: "Try again", onClick: () => void openWeek(week) }}
          />
        )}
        {!view && !isDown && <Loading text="Loading your week…" blocks={4} />}
        {areNamesDown && (
          <Banner
            kind="warn"
            title="Recipe names can't be loaded right now."
            text="Your meals are still planned on the right days."
            action={{ label: "Try again", onClick: () => void openWeek(week) }}
          />
        )}
        {view && (
          <DayMeals
            view={view}
            date={selected}
            isToday={selected === today}
            missingName={areNamesDown ? "Recipe name unavailable" : "Recipe no longer available"}
            onAdd={(slot) => open({ kind: "add", date: selected, slot })}
            onOpen={(placed) => open({ kind: "recipe", ...placed })}
          />
        )}
      </main>
      {hasMeals && (
        <div className="actions">
          <button
            className="btn"
            aria-label={`Add a meal on ${dayLabel(selected)}`}
            onClick={() => open({ kind: "add", date: selected, slot: "dinner" })}
          >
            <Icon name="plus" /> Add a meal
          </button>
        </div>
      )}
    </>
  );

  let openPanel: ReactNode = null;
  if (view && panel?.kind === "add") {
    openPanel = (
      <AddPanel
        key={`${panel.date} ${panel.slot}`}
        view={view}
        startDate={panel.date}
        startSlot={panel.slot}
        isPane={isDesk}
        isSaving={isSaving}
        onSave={save}
        onClose={closePanel}
      />
    );
  } else if (panel?.kind === "recipe") {
    openPanel = <RecipePanel key={panel.meal.id} placed={panel} isPane={isDesk} onClose={closePanel} />;
  }

  const isBehindSheet = openPanel !== null && !isDesk;
  return (
    <div className={`app ${layout}`}>
      <div className="base" inert={isBehindSheet}>
        <a className="skip" href="#main">
          Skip to the week
        </a>
        <header className="top" inert={isSaving}>
          <div className="hdr">
            <h1 tabIndex={-1} ref={title}>
              My meal plan
            </h1>
          </div>
          <div className="weekbar">
            {([-1, 1] as const).map((step) => (
              <button
                className="ib"
                key={step}
                style={{ order: step }}
                aria-label={`${step < 0 ? "Previous" : "Next"} week, ${rangeLabel(datesOfWeek(weekAfter(week, step)), " to ")}`}
                onClick={() => void openWeek(weekAfter(requestedWeek.current, step))}
              >
                <Icon name={step < 0 ? "left" : "right"} />
              </button>
            ))}
            <div className="lb" aria-live="polite">
              <b>{weekTitle(dates)}</b>
              <span>Week {Number(week.slice(6))}</span>
            </div>
          </div>
        </header>
        {isDesk ? (
          <div className="split">
            <section className="left" inert={isSaving}>
              {weekContent}
            </section>
            {openPanel ?? (
              <aside className="pane" aria-label="Details">
                <div className="pane-empty">
                  <h2>Nothing open</h2>
                  <p>Select a meal to see its recipe, or choose “Add a meal” on a day.</p>
                </div>
              </aside>
            )}
          </div>
        ) : (
          weekContent
        )}
      </div>
      {!isDesk && openPanel}
      <div role="status">{confirmation && <div className="toast">{confirmation}</div>}</div>
    </div>
  );
}
