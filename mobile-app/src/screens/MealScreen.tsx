import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { fetchRecipe, removePlannedMeal, slotLabel, type PlannedMeal, type Recipe } from "../api";
import { Back, Button, Sheet } from "../components/ui";
import { longDate, weekdayName } from "../dates";
import { CHANGE_FAILED } from "../messages";
import { c, s } from "../theme";

export function MealScreen({ meal, onBack, onMove, onRemoved, onGone, onFailed, weekId }: {
  meal: PlannedMeal; weekId: string; onBack: () => void; onMove: () => void;
  onRemoved: () => void; onGone: () => void; onFailed: (message: string) => void;
}) {
  const [recipe, setRecipe] = useState<Recipe | null | undefined>(undefined);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetchRecipe(meal.recipe?.id ?? "").then(setRecipe).catch(() => setRecipe(null)); }, [meal]);

  const remove = async () => {
    setBusy(true);
    try {
      const res = await removePlannedMeal({ weekId, mealId: meal.id });
      setConfirming(false);
      if (res.removedMealId) return onRemoved();
      if (res.userErrors[0]?.code === "MEAL_NOT_FOUND") return onGone();
      onFailed(res.userErrors[0]?.message ?? CHANGE_FAILED);
    } catch {
      setConfirming(false);
      onFailed(CHANGE_FAILED);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <View style={[s.row, { paddingHorizontal: 8 }]}><Back onPress={onBack} /><Text style={s.heading}>Meal details</Text></View>
      <ScrollView contentContainerStyle={s.scroll}>
        {recipe === undefined && <ActivityIndicator color={c.primary} />}
        {recipe === null && <Text style={s.body}>We couldn't find this recipe.</Text>}
        {recipe && (
          <>
            <Text style={s.heading}>{recipe.name}</Text>
            <Text style={s.muted}>{slotLabel(meal.slot)} · {longDate(meal.date)}</Text>
            <View style={s.row}>
              <View style={{ flex: 1 }}><Button label="Move" kind="secondary" onPress={onMove} /></View>
              <View style={{ flex: 1 }}>
                <Pressable accessibilityRole="button" onPress={() => setConfirming(true)} style={s.secondaryBtn}>
                  <Text style={[s.secondaryTxt, { color: c.error }]}>Remove</Text>
                </Pressable>
              </View>
            </View>
            {recipe.category && <><Text style={s.label}>Category</Text><Text style={s.body}>{recipe.category}</Text></>}
            {recipe.yield && <><Text style={s.label}>Yield</Text><Text style={s.body}>{recipe.yield}</Text></>}
            <Text style={s.label}>Ingredients</Text>
            {recipe.ingredients.map((i, n) => <Text key={n} style={s.body}>• {i}</Text>)}
            <Text style={s.label}>Steps</Text>
            {recipe.steps.map((t, n) => <Text key={n} style={s.body}>{n + 1}. {t}</Text>)}
            {recipe.source && <><Text style={s.label}>Source</Text><Text style={s.muted} selectable>{recipe.source}</Text></>}
          </>
        )}
      </ScrollView>
      <Sheet visible={confirming} title="Remove this meal?"
        text={`${meal.recipe?.name ?? "This meal"}, ${weekdayName(meal.date)} ${slotLabel(meal.slot).toLowerCase()}, will be removed. Other meals stay.`}
        onClose={() => setConfirming(false)}>
        <Button label={busy ? "Removing…" : "Remove"} disabled={busy} onPress={remove} />
        <Button label="Keep it" kind="secondary" onPress={() => setConfirming(false)} />
      </Sheet>
    </>
  );
}
