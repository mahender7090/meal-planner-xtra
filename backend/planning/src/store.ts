import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { datesOfWeek, type MealMove, type MealSlot, type MealState, type PlannedMeal } from "@meal-planner/shared";

/** The information that is necessary to save a new planned meal. */
export interface NewMeal {
  /** The id of the meal. The user app makes it, so that a repeated save can be recognised. */
  id: string;
  plannerId: string;
  /** ISO year-week of the plan, for example 2027-W01. */
  week: string;
  /** Calendar date in the form YYYY-MM-DD. It must be in the week of the plan. */
  date: string;
  slot: MealSlot;
  /** The @id of the recipe in the recipe catalogue. */
  recipeId: string;
  state: MealState;
}

/** Signals that the id of a new meal already belongs to a meal with other content. */
export class MealIdConflictError extends Error {
  /**
   * @param id The id that is already in use.
   */
  constructor(id: string) {
    super(`The meal id ${id} already belongs to another meal, so this meal is not saved.`);
    this.name = "MealIdConflictError";
  }
}

/** Signals that the same recipe is already in the same slot of the same day. */
export class DuplicateMealError extends Error {
  /**
   * @param place The date and the slot that already have this recipe.
   * @param result The end of the sentence, which tells the user what this means for the plan.
   */
  constructor(place: { date: string; slot: MealSlot }, result: string) {
    super(`This recipe is already planned for ${place.slot} on ${place.date}, so ${result}.`);
    this.name = "DuplicateMealError";
  }
}

/** Signals that the database file was made before the meal slots existed. */
export class OldDatabaseError extends Error {
  /**
   * @param file The path of the database file.
   */
  constructor(file: string) {
    super(`The database file ${file} is from an older version without meal slots. Delete this file and start again.`);
    this.name = "OldDatabaseError";
  }
}

/**
 * Keeps the plans in a database file. This is the only module that knows the
 * database, because the SQLite support in Node is still experimental and it
 * must be possible to replace it.
 */
export class PlanStore {
  readonly #database: DatabaseSync;

  /**
   * Opens the database file and creates the tables when they do not exist.
   *
   * @param file The path of the database file. The folder is created when necessary.
   * @throws OldDatabaseError when the file was made before the meal slots existed.
   */
  constructor(file: string) {
    mkdirSync(dirname(file), { recursive: true });
    this.#database = new DatabaseSync(file);
    // The sequence column keeps the order in which the meals were added.
    this.#database.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS plan (
        id TEXT PRIMARY KEY,
        planner_id TEXT NOT NULL,
        week TEXT NOT NULL,
        UNIQUE (planner_id, week)
      );
      CREATE TABLE IF NOT EXISTS planned_meal (
        sequence INTEGER PRIMARY KEY AUTOINCREMENT,
        id TEXT NOT NULL UNIQUE,
        plan_id TEXT NOT NULL REFERENCES plan (id),
        date TEXT NOT NULL,
        slot TEXT NOT NULL CHECK (slot IN ('breakfast', 'lunch', 'dinner')),
        recipe_id TEXT NOT NULL,
        state TEXT NOT NULL CHECK (state IN ('suggested', 'proposed', 'chosen')),
        UNIQUE (plan_id, date, slot, recipe_id)
      );
    `);
    const columns = this.#database.prepare("PRAGMA table_info(planned_meal)").all();
    if (!columns.some((column) => column.name === "slot")) {
      this.#database.close();
      throw new OldDatabaseError(file);
    }
  }

  /**
   * Reads the planned meals of one planner in one week. Reading never creates a plan.
   *
   * @param plannerId The id of the planner.
   * @param week The ISO year-week, for example 2027-W01.
   * @returns The meals in the order in which they were added, or an empty list when there is no plan.
   */
  mealsOfWeek(plannerId: string, week: string): PlannedMeal[] {
    const rows = this.#database
      .prepare(
        `SELECT meal.id, meal.date, meal.slot, meal.recipe_id AS recipeId, meal.state
         FROM planned_meal AS meal
         JOIN plan ON plan.id = meal.plan_id
         WHERE plan.planner_id = ? AND plan.week = ?
         ORDER BY meal.sequence`,
      )
      .all(plannerId, week);
    return rows.map((row) => ({
      id: String(row.id),
      date: String(row.date),
      slot: row.slot as MealSlot,
      recipeId: String(row.recipeId),
      state: row.state as MealState,
    }));
  }

  /**
   * Looks for a meal that an earlier attempt already saved. A different state
   * is not a conflict, because the planner can choose a proposed meal before a
   * late repeat of the proposal arrives.
   *
   * @param meal The meal that the user wants to save.
   * @returns The saved meal, or undefined when the id is not in use.
   * @throws MealIdConflictError when the id belongs to a meal with another planner, week, date, slot or recipe.
   */
  findSavedMeal(meal: NewMeal): PlannedMeal | undefined {
    const row = this.#database
      .prepare(
        `SELECT plan.planner_id AS plannerId, plan.week, meal.date, meal.slot, meal.recipe_id AS recipeId, meal.state
         FROM planned_meal AS meal
         JOIN plan ON plan.id = meal.plan_id
         WHERE meal.id = ?`,
      )
      .get(meal.id);
    if (!row) {
      return undefined;
    }
    const isSameMeal =
      row.plannerId === meal.plannerId &&
      row.week === meal.week &&
      row.date === meal.date &&
      row.slot === meal.slot &&
      row.recipeId === meal.recipeId;
    if (!isSameMeal) {
      throw new MealIdConflictError(meal.id);
    }
    return { id: meal.id, date: meal.date, slot: meal.slot, recipeId: meal.recipeId, state: row.state as MealState };
  }

  /**
   * Saves one planned meal and creates the plan of that week when it does not
   * exist. Both changes succeed together or fail together, so a failed save
   * leaves the last saved plan intact. A repeated save of the same meal
   * changes nothing and returns the meal that is already there.
   *
   * @param meal The meal to save.
   * @returns The saved meal.
   * @throws InvalidWeekError when the week does not exist.
   * @throws RangeError when the date is not in the week.
   * @throws MealIdConflictError when the id belongs to a meal with other content.
   * @throws DuplicateMealError when the same recipe is already in the same slot of the same day.
   */
  saveMeal(meal: NewMeal): PlannedMeal {
    if (!datesOfWeek(meal.week).includes(meal.date)) {
      throw new RangeError(`The date ${meal.date} is not in week ${meal.week}.`);
    }
    return this.#inTransaction(() => this.findSavedMeal(meal) ?? this.#insertMeal(meal));
  }

  /**
   * Moves one planned meal to another day or slot of the same week. The meal
   * keeps its id, its recipe and its state, and the other meals stay as they are.
   *
   * @param plannerId The id of the planner.
   * @param week The ISO year-week of the plan.
   * @param mealId The id of the meal.
   * @param move The new date, the new slot, or both.
   * @returns The moved meal, or undefined when this plan does not have the meal.
   * @throws InvalidWeekError when the week does not exist.
   * @throws RangeError when the new date is not in the week.
   * @throws DuplicateMealError when the new slot of that day already has the same recipe.
   */
  moveMeal(plannerId: string, week: string, mealId: string, move: MealMove): PlannedMeal | undefined {
    if (move.date !== undefined && !datesOfWeek(week).includes(move.date)) {
      throw new RangeError(`The date ${move.date} is not in week ${week}.`);
    }
    return this.#inTransaction(() => {
      const meals = this.mealsOfWeek(plannerId, week);
      const meal = meals.find(({ id }) => id === mealId);
      if (!meal) {
        return undefined;
      }
      const moved: PlannedMeal = { ...meal, ...move };
      const isTaken = meals.some(
        ({ id, date, slot, recipeId }) =>
          id !== mealId && date === moved.date && slot === moved.slot && recipeId === moved.recipeId,
      );
      if (isTaken) {
        throw new DuplicateMealError(moved, "the meal is not moved");
      }
      this.#database
        .prepare("UPDATE planned_meal SET date = ?, slot = ? WHERE id = ?")
        .run(moved.date, moved.slot, mealId);
      return moved;
    });
  }

  /**
   * Marks one planned meal as chosen. The other meals stay as they are, so
   * other proposals for the same day stay proposed.
   *
   * @param plannerId The id of the planner.
   * @param week The ISO year-week of the plan.
   * @param mealId The id of the meal.
   * @returns The chosen meal, or undefined when this plan does not have the meal.
   */
  chooseMeal(plannerId: string, week: string, mealId: string): PlannedMeal | undefined {
    return this.#inTransaction(() => {
      const meal = this.mealsOfWeek(plannerId, week).find(({ id }) => id === mealId);
      if (!meal) {
        return undefined;
      }
      this.#database.prepare("UPDATE planned_meal SET state = 'chosen' WHERE id = ?").run(mealId);
      return { ...meal, state: "chosen" };
    });
  }

  /**
   * Removes one planned meal. Nothing happens when this plan does not have the meal.
   *
   * @param plannerId The id of the planner.
   * @param week The ISO year-week of the plan.
   * @param mealId The id of the meal.
   */
  removeMeal(plannerId: string, week: string, mealId: string): void {
    this.#database
      .prepare(
        `DELETE FROM planned_meal
         WHERE id = ? AND plan_id = (SELECT id FROM plan WHERE planner_id = ? AND week = ?)`,
      )
      .run(mealId, plannerId, week);
  }

  /**
   * Runs changes that must succeed together or fail together. No other
   * program can write to the database at the same time.
   *
   * @param change The function that makes the changes.
   * @returns The result of that function.
   */
  #inTransaction<Result>(change: () => Result): Result {
    this.#database.exec("BEGIN IMMEDIATE");
    try {
      const result = change();
      this.#database.exec("COMMIT");
      return result;
    } catch (error) {
      try {
        this.#database.exec("ROLLBACK");
      } catch {
        // SQLite sometimes ends the failed transaction itself. Then the first error is the useful one.
      }
      throw error;
    }
  }

  /**
   * Writes a new meal, and its plan when necessary. The caller starts and ends the transaction.
   *
   * @param meal The meal to write.
   * @returns The written meal.
   * @throws DuplicateMealError when the same recipe is already in the same slot of the same day.
   */
  #insertMeal(meal: NewMeal): PlannedMeal {
    this.#database
      .prepare("INSERT INTO plan (id, planner_id, week) VALUES (?, ?, ?) ON CONFLICT (planner_id, week) DO NOTHING")
      .run(randomUUID(), meal.plannerId, meal.week);
    const result = this.#database
      .prepare(
        `INSERT INTO planned_meal (id, plan_id, date, slot, recipe_id, state)
         SELECT ?, plan.id, ?, ?, ?, ? FROM plan WHERE plan.planner_id = ? AND plan.week = ?
         ON CONFLICT (plan_id, date, slot, recipe_id) DO NOTHING`,
      )
      .run(meal.id, meal.date, meal.slot, meal.recipeId, meal.state, meal.plannerId, meal.week);
    if (result.changes === 0) {
      throw new DuplicateMealError(meal, "it is not saved again");
    }
    return { id: meal.id, date: meal.date, slot: meal.slot, recipeId: meal.recipeId, state: meal.state };
  }

  /** Closes the database file. */
  close(): void {
    this.#database.close();
  }
}
