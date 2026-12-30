import { createSchema } from "graphql-yoga";
import type { BackendClient, Outcome } from "./backend-client.ts";

/** GraphQL schema from arch-epic-plan-meals-on-a-week, section "BFF GraphQL schema". No business rules here (AD-2). */
const typeDefs = /* GraphQL */ `
  type Query {
    week(week: String!): Week!
    recipes: [RecipeSummary!]!
    recipe(id: ID!): Recipe
  }
  type Mutation {
    planMeal(input: PlanMealInput!): PlanMealResult!
  }
  input PlanMealInput { week: String!, date: String!, recipeId: ID! }
  enum PlanMealOutcome { SAVED ALREADY_PLANNED DATE_OUTSIDE_WEEK RECIPE_NOT_IN_CATALOGUE SAVE_FAILED }
  type PlanMealResult { outcome: PlanMealOutcome!, plannedMeal: PlannedMeal }
  type Week { week: String!, startDate: String!, endDate: String!, days: [Day!]! }
  type Day { date: String!, meals: [PlannedMeal!]! }
  type PlannedMeal { id: ID!, date: String!, recipeId: ID!, recipeFound: Boolean!, recipeName: String }
  type RecipeSummary { id: ID!, name: String!, category: String }
  type Recipe { id: ID!, name: String!, category: String!, yield: String!, ingredients: [String!]!, steps: [Step!]!, source: String }
  type Step { position: Int!, text: String! }
`;

const OUTCOME_NAMES: Record<Outcome, string> = {
  saved: "SAVED",
  alreadyPlanned: "ALREADY_PLANNED",
  dateOutsideWeek: "DATE_OUTSIDE_WEEK",
  recipeNotInCatalogue: "RECIPE_NOT_IN_CATALOGUE",
  saveFailed: "SAVE_FAILED",
};

export interface Context { requestId: string }

export function buildSchema(backend: BackendClient) {
  return createSchema<Context>({
    typeDefs,
    resolvers: {
      Query: {
        week: (_: unknown, args: { week: string }, ctx: Context) => backend.week(args.week, ctx.requestId),
        recipes: (_: unknown, __: unknown, ctx: Context) => backend.recipes(ctx.requestId),
        recipe: (_: unknown, args: { id: string }, ctx: Context) => backend.recipe(args.id, ctx.requestId),
      },
      Mutation: {
        planMeal: async (_: unknown, args: { input: { week: string; date: string; recipeId: string } }, ctx: Context) => {
          const result = await backend.planMeal(args.input, ctx.requestId);
          return { outcome: OUTCOME_NAMES[result.outcome], plannedMeal: result.plannedMeal };
        },
      },
    },
  });
}
