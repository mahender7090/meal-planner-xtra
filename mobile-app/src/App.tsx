import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { slotLabel, type PlannedMeal } from "./api";
import { movedChange, removedChange, type Change } from "./changes";
import { Toast } from "./components/Toast";
import { todayBrussels, weekdayName } from "./dates";
import { useToast, type ToastMessage } from "./hooks/useToast";
import { useWeek } from "./hooks/useWeek";
import { MealScreen } from "./screens/MealScreen";
import { MoveScreen } from "./screens/MoveScreen";
import { PlanScreen } from "./screens/PlanScreen";
import { RecipesScreen } from "./screens/RecipesScreen";
import { WeekScreen } from "./screens/WeekScreen";
import { s } from "./theme";

type Screen =
  | { name: "week" }
  | { name: "recipes" }
  | { name: "plan"; recipe: { id: string; name: string } }
  | { name: "meal"; meal: PlannedMeal }
  | { name: "move"; meal: PlannedMeal };

const NO_LONGER_PLANNED = "This meal is no longer planned.";

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 360, height: 640 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
      <Planner />
    </SafeAreaProvider>
  );
}

/** Coordinator: picks the screen, and after every change reloads the week and shows a toast. */
function Planner() {
  const today = todayBrussels();
  const [screen, setScreen] = useState<Screen>({ name: "week" });
  const { week, selected, loadError, select, openCurrent, openWeek, retry } = useWeek(today);
  const { toast, show, dismiss } = useToast();

  useEffect(() => { openCurrent(); }, [today]); // eslint-disable-line react-hooks/exhaustive-deps

  const goWeek = () => { dismiss(); setScreen({ name: "week" }); };

  // After any change, show only what the backend holds (AD-11).
  const reloadAndShow = async (weekId: string, date: string | undefined, message: ToastMessage | null) => {
    await openWeek(weekId, date);
    setScreen({ name: "week" });
    show(message);
  };
  const afterUndo = (weekId: string) => (date: string, error: string | null) =>
    reloadAndShow(weekId, date, error ? { text: error } : null);
  const afterChange = (weekId: string, change: Change) => reloadAndShow(weekId, change.showDate, change.toast);

  return (
    <SafeAreaView style={s.page}>
      <StatusBar style="dark" />
      <View style={s.column}>
        {screen.name === "week" && (
          <WeekScreen week={week} loadError={loadError} selected={selected} today={today}
            onSelect={select} onStep={(id) => openWeek(id)} onRetry={retry}
            onAdd={() => setScreen({ name: "recipes" })}
            onOpen={(meal) => setScreen({ name: "meal", meal })} />
        )}
        {screen.name === "recipes" && (
          <RecipesScreen onBack={goWeek} onPick={(recipe) => setScreen({ name: "plan", recipe })} />
        )}
        {screen.name === "plan" && week && (
          <PlanScreen recipe={screen.recipe} week={week} initialDate={selected}
            onBack={goWeek} onChangeRecipe={() => setScreen({ name: "recipes" })}
            onSaved={(date, slot) =>
              reloadAndShow(week.id, date, { text: `Added to ${weekdayName(date)} ${slotLabel(slot).toLowerCase()}` })} />
        )}
        {screen.name === "meal" && week && (
          <MealScreen meal={screen.meal} weekId={week.id} onBack={goWeek}
            onMove={() => setScreen({ name: "move", meal: screen.meal })}
            onGone={() => reloadAndShow(week.id, screen.meal.date, { text: NO_LONGER_PLANNED })}
            onFailed={(text) => reloadAndShow(week.id, screen.meal.date, { text })}
            onRemoved={() => afterChange(week.id, removedChange(week.id, screen.meal, afterUndo(week.id)))} />
        )}
        {screen.name === "move" && week && (
          <MoveScreen meal={screen.meal} week={week} onBack={goWeek}
            onGone={() => reloadAndShow(week.id, screen.meal.date, { text: NO_LONGER_PLANNED })}
            onFailed={(text) => reloadAndShow(week.id, screen.meal.date, { text })}
            onMoved={(date, slot) => afterChange(week.id, movedChange(week.id, screen.meal, { date, slot }, afterUndo(week.id)))} />
        )}
        {toast && <Toast toast={toast} onDismiss={dismiss} />}
      </View>
    </SafeAreaView>
  );
}
