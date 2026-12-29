// AD-2: the only SQL in the product. AD-10: each write is one transaction.
import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { PlanStore, PlannedMeal } from "../domain/plan.ts";

export function openStore(file: string, customerId: string): PlanStore {
  if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  // No uniqueness on (date, recipe) or meals-per-day: OQ-1/OQ-2 allow both.
  db.exec(`
    CREATE TABLE IF NOT EXISTS meal_plan (
      id INTEGER PRIMARY KEY,
      customer_id TEXT NOT NULL,
      week TEXT NOT NULL,
      UNIQUE (customer_id, week)
    );
    CREATE TABLE IF NOT EXISTS planned_meal (
      id TEXT PRIMARY KEY,
      plan_id INTEGER NOT NULL REFERENCES meal_plan(id),
      date TEXT NOT NULL,
      recipe_id TEXT NOT NULL,
      idempotency_key TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS planned_meal_plan ON planned_meal(plan_id);
  `);

  const list = db.prepare(
    `SELECT m.id, m.date, m.recipe_id AS recipeId FROM planned_meal m
     JOIN meal_plan p ON p.id = m.plan_id
     WHERE p.customer_id = ? AND p.week = ? ORDER BY m.date, m.created_at, m.rowid`,
  );
  const byKey = db.prepare(
    `SELECT m.id, m.date, m.recipe_id AS recipeId, p.week FROM planned_meal m
     JOIN meal_plan p ON p.id = m.plan_id WHERE p.customer_id = ? AND m.idempotency_key = ?`,
  );
  const upsertPlan = db.prepare(`INSERT OR IGNORE INTO meal_plan (customer_id, week) VALUES (?, ?)`);
  const planId = db.prepare(`SELECT id FROM meal_plan WHERE customer_id = ? AND week = ?`);
  const insert = db.prepare(
    `INSERT INTO planned_meal (id, plan_id, date, recipe_id, idempotency_key, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
  );

  const insertTx = db.transaction((week: string, meal: PlannedMeal, key: string) => {
    const existing = byKey.get(customerId, key) as (PlannedMeal & { week: string }) | undefined;
    if (existing) return { meal: { id: existing.id, date: existing.date, recipeId: existing.recipeId }, created: false };
    upsertPlan.run(customerId, week);
    const { id } = planId.get(customerId, week) as { id: number };
    insert.run(meal.id, id, meal.date, meal.recipeId, key, new Date().toISOString());
    return { meal, created: true };
  });

  return {
    listPlannedMeals: (week) => list.all(customerId, week) as PlannedMeal[],
    findByKey: (key) => byKey.get(customerId, key) as (PlannedMeal & { week: string }) | undefined,
    insertPlannedMeal: (week, meal, key) => insertTx(week, meal, key),
  };
}
