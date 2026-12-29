import { createSchema } from 'graphql-yoga';
import { BackendClient, type BackendChangeOutcome, type BackendOutcome } from './backend';

export const typeDefs = /* GraphQL */ `
  type Query {
    week(week: String!): Week!
    recipes: [RecipeSummary!]!
    recipe(id: ID!): Recipe
  }
  type Mutation {
    planMeal(input: PlanMealInput!): PlanMealResult!
    moveMeal(input: MoveMealInput!): MoveMealResult!
    removeMeal(id: ID!): RemoveMealResult!
  }
  input PlanMealInput { week: String!, date: String!, recipeId: ID! }
  enum PlanMealOutcome { SAVED ALREADY_PLANNED DATE_OUTSIDE_WEEK RECIPE_NOT_IN_CATALOGUE SAVE_FAILED }
  type PlanMealResult { outcome: PlanMealOutcome!, plannedMeal: PlannedMeal }
  input MoveMealInput { id: ID!, date: String! }
  enum MoveMealOutcome { MOVED ALREADY_PLANNED NOT_FOUND SAVE_FAILED }
  type MoveMealResult { outcome: MoveMealOutcome!, plannedMeal: PlannedMeal }
  enum RemoveMealOutcome { REMOVED NOT_FOUND SAVE_FAILED }
  type RemoveMealResult { outcome: RemoveMealOutcome! }
  type Week { week: String!, startDate: String!, endDate: String!, days: [Day!]! }
  type Day { date: String!, meals: [PlannedMeal!]! }
  type PlannedMeal { id: ID!, date: String!, recipeId: ID!, recipeFound: Boolean!, recipeName: String }
  type RecipeSummary { id: ID!, name: String!, category: String }
  type Recipe { id: ID!, name: String!, category: String!, yield: String!, ingredients: [String!]!, steps: [Step!]!, source: String }
  type Step { position: Int!, text: String! }
`;

const OUTCOMES = new Map<string, string>(Object.entries({
  saved: 'SAVED',
  alreadyPlanned: 'ALREADY_PLANNED',
  dateOutsideWeek: 'DATE_OUTSIDE_WEEK',
  recipeNotInCatalogue: 'RECIPE_NOT_IN_CATALOGUE',
  saveFailed: 'SAVE_FAILED',
} satisfies Record<BackendOutcome, string>));

const CHANGE = new Map<string, string>(Object.entries({
  moved: 'MOVED',
  removed: 'REMOVED',
  alreadyPlanned: 'ALREADY_PLANNED',
  notFound: 'NOT_FOUND',
  saveFailed: 'SAVE_FAILED',
} satisfies Record<BackendChangeOutcome, string>));

export function buildSchema(backend: BackendClient) {
  return createSchema({
    typeDefs,
    resolvers: {
      Query: {
        week: (_: unknown, a: { week: string }) => backend.week(a.week),
        recipes: () => backend.recipes(),
        recipe: (_: unknown, a: { id: string }) => backend.recipe(a.id),
      },
      Mutation: {
        planMeal: async (_: unknown, a: { input: { week: string; date: string; recipeId: string } }) => {
          const r = await backend.planMeal(a.input);
          return { outcome: OUTCOMES.get(r.outcome) ?? 'SAVE_FAILED', plannedMeal: r.plannedMeal ?? null };
        },
        moveMeal: async (_: unknown, a: { input: { id: string; date: string } }) => {
          const r = await backend.moveMeal(a.input);
          const outcome = CHANGE.get(r.outcome);
          return { outcome: outcome === 'REMOVED' || !outcome ? 'SAVE_FAILED' : outcome, plannedMeal: r.plannedMeal ?? null };
        },
        removeMeal: async (_: unknown, a: { id: string }) => {
          const r = await backend.removeMeal(a.id);
          const outcome = CHANGE.get(r.outcome);
          return { outcome: outcome && ['REMOVED', 'NOT_FOUND'].includes(outcome) ? outcome : 'SAVE_FAILED' };
        },
      },
    },
  });
}
