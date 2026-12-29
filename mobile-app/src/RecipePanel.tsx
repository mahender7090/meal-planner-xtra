import type { MealSlot, RecipeDetails, WeekViewMeal } from "@meal-planner/shared";
import { useEffect, useState, type ReactNode } from "react";
import { readRecipe } from "./api.ts";
import { dayLabel } from "./dates.ts";
import { SLOT_NAMES } from "./meals.ts";
import { Panel } from "./Panel.tsx";
import { Banner, Loading, StateChip } from "./parts.tsx";

/** A planned meal with its place in the week. */
export interface PlacedMeal {
  meal: WeekViewMeal;
  date: string;
  slot: MealSlot;
}

/**
 * Shows the recipe texts exactly as the catalogue has them. The source is only text, so the app never opens it.
 *
 * @param props The recipe and the planned meal.
 * @returns The facts, the ingredients, the preparation steps and the source.
 */
function RecipeContent({ recipe, placed }: { recipe: RecipeDetails; placed: PlacedMeal }): ReactNode {
  const missing = <p className="muted">Not provided</p>;
  return (
    <>
      <div className="facts">
        <div className="fact">
          <b>Planned for</b>
          {dayLabel(placed.date)}
        </div>
        <div className="fact">
          <b>Meal time</b>
          {SLOT_NAMES[placed.slot]}
        </div>
        <div className="fact">
          <b>Status</b>
          <StateChip state={placed.meal.state} />
        </div>
        <div className="fact">
          <b>Category</b>
          <span lang="nl">{recipe.category}</span>
        </div>
        <div className="fact">
          <b>Portions</b>
          <span lang="nl">{recipe.yield}</span>
        </div>
      </div>
      <h3 className="sec-h">
        Ingredients <small>({recipe.ingredients.length})</small>
      </h3>
      {recipe.ingredients.length === 0 ? (
        missing
      ) : (
        <ul className="ing" lang="nl">
          {recipe.ingredients.map((ingredient, position) => (
            <li key={position}>{ingredient}</li>
          ))}
        </ul>
      )}
      <h3 className="sec-h">Preparation</h3>
      {recipe.steps.length === 0 ? (
        missing
      ) : (
        <ol className="steps" lang="nl">
          {recipe.steps.map((step, position) => (
            <li key={position}>{step}</li>
          ))}
        </ol>
      )}
      {recipe.source && (
        <p className="source">
          Based on: <span lang="nl">{recipe.source}</span>
        </p>
      )}
    </>
  );
}

/**
 * Shows the recipe of a planned meal. The recipe comes from the catalogue each
 * time, because the plan holds only the id of the recipe.
 *
 * @param props The planned meal, the layout and the function that closes the panel.
 * @returns The panel.
 */
export function RecipePanel(props: { placed: PlacedMeal; isPane: boolean; onClose: () => void }): ReactNode {
  const { placed, isPane, onClose } = props;
  const { recipeId } = placed.meal;
  const [answer, setAnswer] = useState<RecipeDetails | "loading" | "gone" | "unavailable">("loading");
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    let isOpen = true;
    setAnswer("loading");
    readRecipe(recipeId).then(
      (recipe) => isOpen && setAnswer(recipe ?? "gone"),
      () => isOpen && setAnswer("unavailable"),
    );
    return () => {
      isOpen = false;
    };
  }, [recipeId, attempt]);

  const stillPlanned = `Your meal is still planned on ${dayLabel(placed.date)}.`;
  return (
    <Panel
      title={typeof answer === "string" ? "Recipe details" : <span lang="nl">{answer.name}</span>}
      isPane={isPane}
      onClose={onClose}
    >
      {answer === "loading" && <Loading text="Loading recipe…" blocks={3} />}
      {answer === "gone" && (
        <Banner
          kind="error"
          title="This recipe is no longer available."
          text={stillPlanned}
          action={{ label: "Back to my week", onClick: onClose }}
        />
      )}
      {answer === "unavailable" && (
        <Banner
          kind="error"
          title="We can't load this recipe right now."
          text={`${stillPlanned} We just can't show the recipe at the moment.`}
          action={{ label: "Try again", onClick: () => setAttempt(attempt + 1) }}
        />
      )}
      {typeof answer !== "string" && <RecipeContent recipe={answer} placed={placed} />}
    </Panel>
  );
}
