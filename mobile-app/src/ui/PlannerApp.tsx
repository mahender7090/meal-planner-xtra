import React, { useEffect, useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import type { IsoDate, PlannedMeal } from "../domain/types";
import type { Services } from "../services";
import type { FailableAdapter } from "../store/storage";
import { strings } from "../strings";
import { MealActions } from "./MealActions";
import { RecipeScreen } from "./RecipeScreen";
import { RecipesScreen } from "./RecipesScreen";
import { WeekScreen } from "./WeekScreen";
import { colors, spacing } from "./theme";

interface Props {
  services: Services;
  /** AD-9: only passed (and only shown) in development builds. */
  failSwitch?: FailableAdapter;
}

// Navigation: no router. A small stack of routes decides which screen shows (EXPERIENCE.md: S-1 is the root).
type Route =
  | { name: "week" }
  | { name: "recipes"; date: IsoDate } // S-2: day known from the day card
  | { name: "recipe"; recipeId: string; date: IsoDate }; // S-4: day preselected

export function PlannerApp({ services, failSwitch }: Props) {
  const { calendar, catalogue, store, planner } = services;
  const [week, setWeek] = useState(() => calendar.weekOf(calendar.today()));
  const [stack, setStack] = useState<Route[]>([{ name: "week" }]);
  const [meals, setMeals] = useState<PlannedMeal[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionMeal, setActionMeal] = useState<PlannedMeal | null>(null);
  const route = stack[stack.length - 1];

  const push = (next: Route) => setStack((current) => [...current, next]);
  const pop = () => setStack((current) => (current.length > 1 ? current.slice(0, -1) : current));

  // The week is drawn only from what the store holds (INV-3): re-read when the week changes, on return to
  // the week view, and after a move or removal.
  useEffect(() => {
    if (route.name !== "week") return;
    let cancelled = false;
    setLoadFailed(false);
    store
      .list(week)
      .then((list) => {
        if (!cancelled) setMeals(list);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [store, week, route.name, reloadKey]);

  function step(direction: -1 | 1) {
    setMeals(null);
    setWeek((current) => calendar.shift(current, direction));
  }

  return (
    <View style={styles.root}>
      {route.name === "week" ? (
        <WeekScreen
          week={week}
          today={calendar.today()}
          meals={meals}
          loadFailed={loadFailed}
          catalogue={catalogue}
          onPrevious={() => step(-1)}
          onNext={() => step(1)}
          onAddMeal={(date) => push({ name: "recipes", date })}
          onOpenMeal={(meal) => push({ name: "recipe", recipeId: meal.recipeId, date: meal.date })}
          onMealActions={setActionMeal}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : route.name === "recipes" ? (
        <RecipesScreen
          week={week}
          date={route.date}
          catalogue={catalogue}
          planner={planner}
          onBack={pop}
          onOpenRecipe={(recipeId) => push({ name: "recipe", recipeId, date: route.date })}
        />
      ) : (
        <RecipeScreen
          key={`${route.recipeId}-${route.date}`}
          week={week}
          recipeId={route.recipeId}
          initialDate={route.date}
          catalogue={catalogue}
          planner={planner}
          store={store}
          onBack={pop}
        />
      )}

      {actionMeal ? (
        <MealActions
          meal={actionMeal}
          week={week}
          catalogue={catalogue}
          planner={planner}
          onClose={() => setActionMeal(null)}
          onView={(meal) => {
            setActionMeal(null);
            push({ name: "recipe", recipeId: meal.recipeId, date: meal.date });
          }}
          onChanged={() => setReloadKey((key) => key + 1)}
        />
      ) : null}

      {failSwitch ? <FailureSwitch adapter={failSwitch} /> : null}
    </View>
  );
}

function FailureSwitch({ adapter }: { adapter: FailableAdapter }) {
  const [on, setOn] = useState(adapter.failWrites);
  return (
    <View style={styles.devBar}>
      <Text style={styles.devText}>{strings.devForceFailure}</Text>
      <Switch
        testID="dev-fail-switch"
        value={on}
        accessibilityLabel={strings.devForceFailure}
        onValueChange={(value) => {
          adapter.failWrites = value;
          setOn(value);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surfaceBase },
  devBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.s4,
    paddingVertical: spacing.s2,
    backgroundColor: "#FFF4CC",
  },
  devText: { fontSize: 14, color: colors.inkPrimary },
});
