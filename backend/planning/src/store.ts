import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { datesOfWeek, type MealState, type PlannedMeal } from "@meal-planner/shared";

/** The information that is necessary to save a new planned meal. */
export interface NewMeal {
  /** The id of the meal. The user app makes it, so that a repeated save can be recognised. */
  id: string;
  plannerId: string;
  /** ISO year-week of the plan, for example 2027-W01. */
  week: string;
  /** Calendar date in the form YYYY-MM-DD. It must be in the week of the plan. */
  date: string;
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
        recipe_id TEXT NOT NULL,
        state TEXT NOT NULL CHECK (state IN ('suggested', 'proposed', 'chosen'))
      );
    `);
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
        `SELECT meal.id, meal.date, meal.recipe_id AS recipeId, meal.state
         FROM planned_meal AS meal
         JOIN plan ON plan.id = meal.plan_id
         WHERE plan.planner_id = ? AND plan.week = ?
         ORDER BY meal.sequence`,
      )
      .all(plannerId, week);
    return rows.map((row) => ({
      id: String(row.id),
      date: String(row.date),
      recipeId: String(row.recipeId),
      state: row.state as MealState,
    }));
  }

  /**
   * Looks for a meal that an earlier attempt already saved.
   *
   * @param meal The meal that the user wants to save.
   * @returns The saved meal, or undefined when the id is not in use.
   * @throws MealIdConflictError when the id belongs to a meal with another planner, week, date or recipe.
   */
  findSavedMeal(meal: NewMeal): PlannedMeal | undefined {
    const row = this.#database
      .prepare(
        `SELECT plan.planner_id AS plannerId, plan.week, meal.date, meal.recipe_id AS recipeId, meal.state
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
      row.recipeId === meal.recipeId;
    if (!isSameMeal) {
      throw new MealIdConflictError(meal.id);
    }
    return { id: meal.id, date: meal.date, recipeId: meal.recipeId, state: row.state as MealState };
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
   */
  saveMeal(meal: NewMeal): PlannedMeal {
    if (!datesOfWeek(meal.week).includes(meal.date)) {
      throw new RangeError(`The date ${meal.date} is not in week ${meal.week}.`);
    }
    this.#database.exec("BEGIN IMMEDIATE");
    try {
      const saved = this.findSavedMeal(meal) ?? this.#insertMeal(meal);
      this.#database.exec("COMMIT");
      return saved;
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
   */
  #insertMeal(meal: NewMeal): PlannedMeal {
    this.#database
      .prepare("INSERT INTO plan (id, planner_id, week) VALUES (?, ?, ?) ON CONFLICT (planner_id, week) DO NOTHING")
      .run(randomUUID(), meal.plannerId, meal.week);
    this.#database
      .prepare(
        `INSERT INTO planned_meal (id, plan_id, date, recipe_id, state)
         SELECT ?, plan.id, ?, ?, ? FROM plan WHERE plan.planner_id = ? AND plan.week = ?`,
      )
      .run(meal.id, meal.date, meal.recipeId, meal.state, meal.plannerId, meal.week);
    return { id: meal.id, date: meal.date, recipeId: meal.recipeId, state: meal.state };
  }

  /** Closes the database file. */
  close(): void {
    this.#database.close();
  }
}
