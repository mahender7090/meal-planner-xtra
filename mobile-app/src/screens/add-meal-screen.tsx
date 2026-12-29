import React, { useMemo, useState } from "react";
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { getRecipe, listRecipes } from "../catalogue/catalogue";
import { Eyebrow, Message, PrimaryButton, RecipePhoto, SecondaryButton } from "../components/ui";
import { dayOfMonth, formatWeekRange, shortDayName, weekDays } from "../domain/dates";
import { usePlan } from "../state/plan-context";
import { strings } from "../strings/strings";
import { colors, rounded, spacing, type } from "../theme/theme";
import type { RootStackParamList } from "./types";

type Props = NativeStackScreenProps<RootStackParamList, "AddMeal">;

export function AddMealScreen({ navigation, route }: Props) {
  const { schedule, setSelectedDate, setBanner, setHighlightId } = usePlan();
  // Only days of the open week are offered (REQ-05 is prevented by the chips).
  const openWeek = useMemo(() => weekDays(route.params.date), [route.params.date]);
  const [date, setDate] = useState(route.params.date);
  const [recipeId, setRecipeId] = useState<string | undefined>(route.params.recipeId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chosen = recipeId ? getRecipe(recipeId) : undefined;
  const recipes = listRecipes();

  const onSave = async () => {
    if (!chosen || saving) return;
    setSaving(true); // REQ-11: disabled from the first press.
    setError(null);
    const result = await schedule(openWeek, date, chosen.id);
    if (result.ok) {
      setSelectedDate(date);
      setHighlightId(result.meal.id);
      setBanner({ kind: "success", text: strings.saved(chosen.name, date) });
      navigation.goBack();
      return;
    }
    if (result.reason === "save-in-progress") return;
    setError(
      result.reason === "save-failed"
        ? strings.saveFailed
        : strings.notSaved(result.reason, chosen.name, date, formatWeekRange(date)),
    );
    setSaving(false);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Eyebrow>{strings.chooseDay}</Eyebrow>
        <View style={styles.chips}>
          {openWeek.map((d) => {
            const selected = d === date;
            return (
              <Pressable
                key={d}
                accessibilityRole="button"
                accessibilityLabel={`${shortDayName(d)} ${dayOfMonth(d)}`}
                accessibilityState={{ selected }}
                onPress={() => setDate(d)}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text style={[styles.chipText, selected && { color: colors.surface }]}>
                  {shortDayName(d)} {dayOfMonth(d)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Eyebrow>{strings.chooseRecipeHeading}</Eyebrow>
        {error ? <View style={{ marginBottom: spacing[3] }}><Message kind="error" text={error} /></View> : null}
        <FlatList
          scrollEnabled={false}
          initialNumToRender={recipes.length}
          data={recipes as typeof recipes[number][]}
          keyExtractor={(r) => r.id}
          renderItem={({ item }) => {
            const selected = item.id === recipeId;
            return (
              <Pressable
                testID={`recipe-row-${item.id}`}
                accessibilityRole="button"
                accessibilityLabel={item.name}
                accessibilityState={{ selected }}
                onPress={() => setRecipeId(item.id)}
                android_ripple={{ color: "#0B3C8C1F" }}
                style={({ pressed }) => [
                  styles.row, selected && styles.rowSelected,
                  pressed && Platform.OS === "ios" && { opacity: 0.85 },
                ]}
              >
                <View style={styles.thumb}>
                  <RecipePhoto recipeId={item.id} name={item.name} category={item.category} height={64} width={64} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowName}>{item.name}</Text>
                  <Text style={styles.rowMeta}>{item.category} · {item.yield}</Text>
                </View>
                {selected ? <Ionicons name="checkmark-circle" size={24} color={colors.tealDeep} /> : null}
              </Pressable>
            );
          }}
        />
      </ScrollView>
      <View style={styles.bar}>
        <PrimaryButton
          label={chosen ? strings.saveToDay(date) : strings.chooseRecipe}
          onPress={onSave}
          disabled={!chosen || saving}
        />
        <View style={{ height: spacing[2] }} />
        <SecondaryButton label={strings.cancel} onPress={() => navigation.goBack()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing[4] },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing[2] },
  chip: {
    minHeight: spacing.tapMin, minWidth: spacing.tapMin, paddingHorizontal: spacing[3], borderRadius: rounded.full,
    backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.hairline, alignItems: "center", justifyContent: "center",
  },
  chipSelected: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { ...type.title, color: colors.ink },
  row: {
    flexDirection: "row", alignItems: "center", gap: spacing[3], minHeight: 72, padding: spacing[2],
    backgroundColor: colors.surface, borderRadius: rounded.lg, borderWidth: 2, borderColor: colors.hairline, marginBottom: spacing[2],
  },
  rowSelected: { backgroundColor: colors.tealTint, borderColor: colors.teal },
  thumb: { width: 64, height: 64, borderRadius: rounded.sm, overflow: "hidden" },
  rowName: { ...type.title, color: colors.ink },
  rowMeta: { ...type.meta, color: colors.inkMuted },
  bar: { backgroundColor: colors.canvas, borderTopWidth: 1, borderTopColor: colors.hairline, padding: spacing[4] },
});
