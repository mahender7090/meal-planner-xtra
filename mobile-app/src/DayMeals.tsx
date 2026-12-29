import type { MealSlot, WeekView, WeekViewMeal } from "@meal-planner/shared";
import type { ReactNode } from "react";
import { dayLabel, weekTitle } from "./dates.ts";
import { compareCourses, mealsOfDay, SLOT_NAMES } from "./meals.ts";
import { Empty, Icon, StateChip } from "./parts.tsx";
import type { PlacedMeal } from "./RecipePanel.tsx";

/**
 * Writes a number of recipes.
 *
 * @param count The number of recipes.
 * @returns The text, for example "1 recipe" or "2 recipes".
 */
export function countRecipes(count: number): string {
  return `${count} ${count === 1 ? "recipe" : "recipes"}`;
}

/**
 * Shows one planned meal. A tap opens its recipe.
 *
 * @param props The meal, the text for a missing name, and the function that opens the recipe.
 * @returns The row.
 */
function MealRow(props: { meal: WeekViewMeal; missingName: string; onOpen: () => void }): ReactNode {
  const { meal, missingName, onOpen } = props;
  const label = [meal.recipeName ?? missingName, meal.category, meal.state].filter(Boolean).join(", ");
  return (
    <button className="entry" aria-label={`${label}. Opens the recipe.`} onClick={onOpen}>
      <span className="tile">
        <Icon name="dish" size={28} />
      </span>
      <span className="tx">
        {meal.recipeName === null ? (
          <span className="nm missing">{missingName}</span>
        ) : (
          <span className="nm" lang="nl">
            {meal.recipeName}
          </span>
        )}
        <span className="mt">
          {meal.category && (
            <span className="cat-tag" lang="nl">
              {meal.category}
            </span>
          )}
          <StateChip state={meal.state} />
        </span>
      </span>
      <span className="more">
        <Icon name="right" />
      </span>
    </button>
  );
}

/** The open day and the functions for its buttons. */
interface DayMealsProps {
  view: WeekView;
  date: string;
  isToday: boolean;
  /** The text for a meal without a recipe name. */
  missingName: string;
  onAdd: (slot: MealSlot) => void;
  onOpen: (placed: PlacedMeal) => void;
}

/**
 * Shows the meals of one day at breakfast, lunch and dinner. A day without meals shows how to start.
 *
 * @param props The open day.
 * @returns The meals of the day.
 */
export function DayMeals({ view, date, isToday, missingName, onAdd, onOpen }: DayMealsProps): ReactNode {
  const count = mealsOfDay(view, date).length;
  if (count === 0) {
    const isWeekEmpty = view.days.every((day) => mealsOfDay(view, day.date).length === 0);
    const start = isWeekEmpty
      ? `Pick a recipe to plan your first meal for ${weekTitle(view.days.map((day) => day.date))}.`
      : `Pick a recipe to give ${dayLabel(date)} its first meal.`;
    return (
      <Empty
        title={isWeekEmpty ? "Your week is empty" : "Nothing planned yet"}
        text={`${start} You can fill the other days later.`}
      >
        <button className="btn" aria-label={`Add a meal on ${dayLabel(date)}`} onClick={() => onAdd("dinner")}>
          <Icon name="plus" /> Add a meal
        </button>
      </Empty>
    );
  }
  return (
    <>
      <details className="key">
        <summary>What do these labels mean?</summary>
        <ul>
          <li>
            <StateChip state="chosen" /> You decided to cook this.
          </li>
          <li>
            <StateChip state="proposed" /> Your household can vote on it.
          </li>
          <li>
            <StateChip state="suggested" /> Someone else suggested it. It waits for your approval.
          </li>
        </ul>
      </details>
      <div className="bar">
        <h2>
          {dayLabel(date)}
          {isToday && <span className="td"> · Today</span>}
        </h2>
        <span>{countRecipes(count)}</span>
      </div>
      {view.days
        .find((day) => day.date === date)!
        .slots.map(({ slot, meals }) => {
          const name = SLOT_NAMES[slot].toLowerCase();
          const isEmpty = meals.length === 0;
          return (
            <section key={slot} aria-labelledby={`slot-${slot}`}>
              <div className="bar slotbar">
                <h3 id={`slot-${slot}`}>{SLOT_NAMES[slot]}</h3>
                {!isEmpty && <span>{countRecipes(meals.length)}</span>}
              </div>
              {[...meals]
                .sort((a, b) => compareCourses(a.category, b.category))
                .map((meal) => (
                  <MealRow
                    key={meal.id}
                    meal={meal}
                    missingName={missingName}
                    onOpen={() => onOpen({ meal, date, slot })}
                  />
                ))}
              <button
                className={isEmpty ? "addrow quiet" : "addrow"}
                aria-label={`${isEmpty ? "Add a recipe" : "Add another recipe"} to ${name} on ${dayLabel(date)}`}
                onClick={() => onAdd(slot)}
              >
                <Icon name="plus" /> {isEmpty ? "Add to" : "Add another to"} {name}
              </button>
            </section>
          );
        })}
    </>
  );
}
