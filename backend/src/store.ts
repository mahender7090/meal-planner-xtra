import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";

export const CUSTOMER = "demo-customer";
export type Slot = "breakfast" | "lunch" | "dinner" | "snack";
export const SLOTS: readonly Slot[] = ["breakfast", "lunch", "dinner", "snack"];

export interface PlannedMeal {
  id: string;
  date: string;
  slot: Slot;
  recipeId: string;
}

const MIGRATIONS: string[] = [
  `CREATE TABLE planned_meal (
     id TEXT PRIMARY KEY,
     customer_id TEXT NOT NULL,
     week_id TEXT NOT NULL,
     date TEXT NOT NULL,
     slot TEXT NOT NULL CHECK (slot IN ('breakfast','lunch','dinner','snack')),
     recipe_id TEXT NOT NULL,
     created_at TEXT NOT NULL
   );
   CREATE INDEX planned_meal_week ON planned_meal (customer_id, week_id);
   CREATE INDEX planned_meal_date ON planned_meal (customer_id, date);`,
];

export class PlanStore {
  private db: DatabaseSync;

  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.migrate();
  }

  private migrate() {
    const row = this.db.prepare("PRAGMA user_version").get() as { user_version: number };
    for (let v = row.user_version; v < MIGRATIONS.length; v++) {
      this.db.exec("BEGIN");
      try {
        this.db.exec(MIGRATIONS[v]);
        this.db.exec(`PRAGMA user_version = ${v + 1}`);
        this.db.exec("COMMIT");
      } catch (e) {
        this.db.exec("ROLLBACK");
        throw e;
      }
    }
  }

  mealsInWeek(weekId: string): PlannedMeal[] {
    return this.db
      .prepare(
        `SELECT id, date, slot, recipe_id AS recipeId FROM planned_meal
         WHERE customer_id = ? AND week_id = ? ORDER BY date, created_at`,
      )
      .all(CUSTOMER, weekId) as unknown as PlannedMeal[];
  }

  /** Validate-and-insert in one immediate transaction (AD-13). `validate` returns an error list. */
  insertMeal<E>(
    weekId: string,
    meal: { date: string; slot: Slot; recipeId: string },
    validate: (existing: PlannedMeal[]) => E | null,
  ): { saved: PlannedMeal } | { rejected: E } {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const rejected = validate(this.mealsInWeek(weekId));
      if (rejected) {
        this.db.exec("ROLLBACK");
        return { rejected };
      }
      const saved: PlannedMeal = { id: randomUUID(), ...meal };
      this.db
        .prepare(
          `INSERT INTO planned_meal (id, customer_id, week_id, date, slot, recipe_id, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(saved.id, CUSTOMER, weekId, saved.date, saved.slot, saved.recipeId, new Date().toISOString());
      this.db.exec("COMMIT");
      return { saved };
    } catch (e) {
      try { this.db.exec("ROLLBACK"); } catch { /* already rolled back */ }
      throw e;
    }
  }

  private tx<T>(fn: () => T): T {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const out = fn();
      this.db.exec("COMMIT");
      return out;
    } catch (e) {
      try { this.db.exec("ROLLBACK"); } catch { /* already rolled back */ }
      throw e;
    }
  }

  private findMeal(weekId: string, mealId: string): PlannedMeal | undefined {
    return this.db
      .prepare(`SELECT id, date, slot, recipe_id AS recipeId FROM planned_meal WHERE id = ? AND customer_id = ? AND week_id = ?`)
      .get(mealId, CUSTOMER, weekId) as unknown as PlannedMeal | undefined;
  }

  /** Move one meal (AD-17/18). `validate` gets the meal and the week's OTHER meals. */
  moveMeal<E>(
    weekId: string,
    mealId: string,
    target: { date: string; slot: Slot },
    validate: (meal: PlannedMeal, others: PlannedMeal[]) => E | null,
  ): { moved: PlannedMeal } | { rejected: E } | { notFound: true } {
    return this.tx(() => {
      const meal = this.findMeal(weekId, mealId);
      if (!meal) return { notFound: true as const };
      if (meal.date === target.date && meal.slot === target.slot) return { moved: meal };
      const rejected = validate(meal, this.mealsInWeek(weekId).filter((m) => m.id !== mealId));
      if (rejected) return { rejected };
      this.db
        .prepare(`UPDATE planned_meal SET date = ?, slot = ? WHERE id = ? AND customer_id = ? AND week_id = ?`)
        .run(target.date, target.slot, mealId, CUSTOMER, weekId);
      return { moved: { ...meal, ...target } };
    });
  }

  /** Hard delete of exactly one row (AD-17, AD-20). */
  removeMeal(weekId: string, mealId: string): boolean {
    return this.tx(
      () =>
        this.db
          .prepare(`DELETE FROM planned_meal WHERE id = ? AND customer_id = ? AND week_id = ?`)
          .run(mealId, CUSTOMER, weekId).changes > 0,
    );
  }

  /** Undo of a removal: recreate a meal with its old id (INV-10). */
  restoreMeal<E>(
    weekId: string,
    meal: PlannedMeal,
    validate: (existing: PlannedMeal[]) => E | null,
  ): { saved: PlannedMeal } | { rejected: E } | { exists: true } {
    return this.tx(() => {
      if (this.db.prepare(`SELECT 1 FROM planned_meal WHERE id = ?`).get(meal.id)) return { exists: true as const };
      const rejected = validate(this.mealsInWeek(weekId));
      if (rejected) return { rejected };
      this.db
        .prepare(`INSERT INTO planned_meal (id, customer_id, week_id, date, slot, recipe_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .run(meal.id, CUSTOMER, weekId, meal.date, meal.slot, meal.recipeId, new Date().toISOString());
      return { saved: meal };
    });
  }

  close() {
    this.db.close();
  }
}
