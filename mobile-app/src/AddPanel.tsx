import { MEAL_SLOTS, type MealSlot, type RecipeSummary, type WeekView } from "@meal-planner/shared";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { readRecipes, type MealChoice, type SaveResult } from "./api.ts";
import { dayLabel, dayNumber, rangeLabel, weekdayName } from "./dates.ts";
import { compareCourses, isPlanned, SLOT_NAMES } from "./meals.ts";
import { Panel } from "./Panel.tsx";
import { Banner, Empty, Icon, Loading } from "./parts.tsx";

/** The messages after an attempt that did not save the meal for sure. */
const PROBLEMS: Record<Exclude<SaveResult, "saved">, { title: string; text: string }> = {
  failed: {
    title: "We couldn't save this meal.",
    text: "It was not added, and the rest of your week is unchanged. Please try again.",
  },
  "recipe-gone": {
    title: "We couldn't add this meal.",
    text: "That recipe is no longer available, so it was not added.",
  },
  unconfirmed: {
    title: "We couldn't confirm that your meal was saved.",
    text: "Check your week before you try again.",
  },
};

/**
 * Lists the recipes, with buttons that show only one course.
 *
 * @param props The recipes, the chosen recipe and the function that receives a new choice.
 * @returns The buttons and the list.
 */
function RecipeList(props: {
  recipes: RecipeSummary[];
  onPick: (recipe: RecipeSummary) => void;
}): ReactNode {
  const [course, setCourse] = useState<string | null>(null);
  const courses = [...new Set(props.recipes.map((recipe) => recipe.category))].sort(compareCourses);
  const shown = props.recipes
    .filter((recipe) => course === null || recipe.category === course)
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
  return (
    <>
      <p className="lbl" id="course-label">
        Filter recipes by course
      </p>
      <div className="cats" role="group" aria-labelledby="course-label">
        <button className="cat" aria-pressed={course === null} onClick={() => setCourse(null)}>
          All recipes
        </button>
        {courses.map((name) => (
          <button className="cat" key={name} lang="nl" aria-pressed={course === name} onClick={() => setCourse(name)}>
            {name}
          </button>
        ))}
      </div>
      <p className="lbl" id="recipes-label">
        Recipes
      </p>
      <div role="group" aria-labelledby="recipes-label">
        {shown.map((recipe) => (
          <button
            className="opt"
            key={recipe.id}
            lang="nl"
            onClick={() => props.onPick(recipe)}
          >
            <span className="tile">
              <Icon name="dish" size={22} />
            </span>
            <span className="tx">
              <span className="nm">{recipe.name}</span>
              <span className="mt">
                <span className="cat-tag">{recipe.category}</span>
                <span>{recipe.yield}</span>
              </span>
            </span>
            <span className="tick" aria-hidden="true" />
          </button>
        ))}
      </div>
    </>
  );
}

/** The settings of the panel "Add a meal". */
interface AddPanelProps {
  view: WeekView;
  /** The day and the meal time from which the user came. */
  startDate: string;
  startSlot: MealSlot;
  isPane: boolean;
  isSaving: boolean;
  /** Saves the meal and gives the result. After a success, the owner of this panel closes it. */
  onSave: (mealId: string, choice: MealChoice) => Promise<SaveResult>;
  onClose: () => void;
}

/**
 * Lets the user pick a recipe, then a day of the open week, and then a meal time.
 *
 * @param props The open week, the first choices and the functions that save and close.
 * @returns The panel.
 */
export function AddPanel(props: AddPanelProps): ReactNode {
  const { view, isPane, isSaving, onClose } = props;
  const [recipes, setRecipes] = useState<RecipeSummary[] | "loading" | "unavailable">("loading");
  const [attempt, setAttempt] = useState(1);
  const [recipe, setRecipe] = useState<RecipeSummary | null>(null);
  const [date, setDate] = useState(props.startDate);
  const [slot, setSlot] = useState<MealSlot>(props.startSlot);
  const [problem, setProblem] = useState<Exclude<SaveResult, "saved"> | null>(null);
  // Each combination of recipe, day and meal time keeps its own id. A second attempt then never makes a second meal.
  const mealIds = useRef(new Map<string, string>());

  useEffect(() => {
    let isOpen = true;
    setRecipes("loading");
    readRecipes().then(
      (list) => isOpen && setRecipes(list),
      () => isOpen && setRecipes("unavailable"),
    );
    return () => {
      isOpen = false;
    };
  }, [attempt]);

  /**
   * Saves the choices of the user, and shows a message when that did not succeed.
   *
   * @param choice The recipe, the day and the meal time.
   */
  async function save(choice: MealChoice): Promise<void> {
    const key = JSON.stringify([choice.recipe.id, choice.date, choice.slot]);
    const mealId = mealIds.current.get(key) ?? crypto.randomUUID();
    mealIds.current.set(key, mealId);
    setProblem(null);
    const result = await props.onSave(mealId, choice);
    if (result !== "saved") {
      setProblem(result);
    }
  }

  /** Lets the user pick another recipe. */
  function pickAgain(): void {
    setRecipe(null);
    setProblem(null);
  }

  const dates = view.days.map((day) => day.date);
  const isDouble = recipe !== null && isPlanned(view, { recipe, date, slot });
  const slotName = SLOT_NAMES[slot].toLowerCase();

  const form = recipe && (
    <div className="form" role="region" aria-label="Add to your week">
      {problem && !(problem === "failed" && isDouble) && <Banner kind="error" {...PROBLEMS[problem]} />}
      <div className="field">
        <span id="day-label">Day</span>
        <div className="dpills" role="group" aria-labelledby="day-label">
          {dates.map((day) => (
            <button
              className="dpill"
              key={day}
              aria-label={dayLabel(day)}
              aria-pressed={day === date}
              disabled={isSaving}
              onClick={() => {
                setDate(day);
                setProblem(null);
              }}
            >
              <small aria-hidden="true">{weekdayName(day).slice(0, 3)}</small>
              <b aria-hidden="true">{dayNumber(day)}</b>
            </button>
          ))}
        </div>
        <p className="hint">You can choose any day from {rangeLabel(dates, " to ")}.</p>
      </div>
      <div className="field">
        <span id="slot-label">Meal time</span>
        <div className="seg" role="group" aria-labelledby="slot-label">
          {MEAL_SLOTS.map((name) => (
            <button
              key={name}
              aria-pressed={name === slot}
              disabled={isSaving}
              onClick={() => {
                setSlot(name);
                setProblem(null);
              }}
            >
              {SLOT_NAMES[name]}
            </button>
          ))}
        </div>
        <p className="hint">When you eat it. A dinner can hold a starter, a main and a dessert.</p>
      </div>
      {isDouble && (
        <Banner
          kind="warn"
          title={
            <>
              <span lang="nl">{recipe.name}</span> is already in {slotName} on {dayLabel(date)}.
            </>
          }
          text="Choose another meal time or another recipe."
        />
      )}
      {problem === "recipe-gone" ? (
        <button className="btn" onClick={pickAgain}>
          Choose another recipe
        </button>
      ) : (
        <button className="btn" disabled={isSaving || isDouble} onClick={() => save({ recipe, date, slot })}>
          {isSaving ? "Saving…" : problem ? "Try again" : `Add to ${slotName}`}
        </button>
      )}
      <button className="btn sec" disabled={isSaving} onClick={onClose}>
        {problem === "unconfirmed" ? "Back to my week" : "Cancel"}
      </button>
    </div>
  );

  let content: ReactNode;
  if (recipes === "loading") {
    content = <Loading text="Loading recipes…" blocks={4} />;
  } else if (recipes === "unavailable") {
    content = (
      <Banner
        kind="error"
        title="We can't load the recipes right now."
        text="Nothing was added to your week."
        action={{ label: "Try again", onClick: () => setAttempt(attempt + 1) }}
      />
    );
  } else if (recipes.length === 0) {
    content = (
      <Empty title="No recipes right now" text="There are no recipes to choose from at the moment. Your week is unchanged.">
        <button className="btn" onClick={onClose}>
          Back to my week
        </button>
      </Empty>
    );
  } else if (recipe) {
    // The list makes place for the day and the meal time, which otherwise cover it on a small screen.
    content = (
      <div className="picked">
        <span className="tile">
          <Icon name="dish" size={28} />
        </span>
        <span className="tx">
          <span className="nm" lang="nl">
            {recipe.name}
          </span>
          <span className="mt muted" lang="nl">
            {recipe.category} · {recipe.yield}
          </span>
        </span>
        <button className="link" disabled={isSaving} onClick={pickAgain}>
          Change
        </button>
      </div>
    );
  } else {
    content = (
      <RecipeList
        recipes={recipes}
        onPick={setRecipe}
      />
    );
  }

  return (
    <Panel
      title="Add a meal"
      subtitle={dayLabel(date)}
      isPane={isPane}
      onClose={onClose}
      isLocked={isSaving}
      footer={form}
    >
      {content}
    </Panel>
  );
}
