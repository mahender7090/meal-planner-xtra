import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { IsoDate, Planner, RecipeCatalogue, RecipeSummary, Week } from "../domain/types";
import { addToTitle, duplicateTail, recipeMeta, shortDay, strings } from "../strings";
import { Banner, Dialog, RecipeImage, TextButton, Toast, TopBar } from "./components";
import { Icon } from "./Icon";
import { colors, MIN_TAP, radius, spacing } from "./theme";
import { useAddMeal } from "./useAddMeal";

interface Props {
  week: Week;
  date: IsoDate; // the target day, taken from the day card the customer tapped
  catalogue: RecipeCatalogue;
  planner: Planner;
  onBack: () => void;
  /** Tapping a recipe's name or image opens its details (S-4) with this day preselected. */
  onOpenRecipe: (recipeId: string) => void;
}

// S-2. Measurements follow mockups/plan-my-week-screens.html, screens 4 to 7.
export function RecipesScreen({ week, date, catalogue, planner, onBack, onOpenRecipe }: Props) {
  const [recipes, setRecipes] = useState<RecipeSummary[] | null>(null);
  const [listFailed, setListFailed] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const add = useAddMeal(planner, week);

  const loadRecipes = useCallback(() => {
    try {
      setRecipes(catalogue.list());
      setListFailed(false);
    } catch {
      setRecipes(null);
      setListFailed(true);
    }
  }, [catalogue]);
  useEffect(loadRecipes, [loadRecipes]);

  const categories = recipes ? Array.from(new Set(recipes.map((recipe) => recipe.category))) : [];
  const shown = recipes ? recipes.filter((recipe) => category === null || recipe.category === category) : [];
  const repeatName = add.repeat ? catalogue.get(add.repeat.recipeId)?.name : undefined;

  return (
    <View style={styles.screen}>
      <TopBar title={addToTitle(date)} onBack={onBack} backLabel={strings.back} />

      {listFailed ? (
        <View>
          <Banner text={strings.recipesCannotBeLoaded} />
          <View style={styles.retry}>
            <TextButton label={strings.tryAgain} onPress={loadRecipes} />
          </View>
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipsBar}>
            {[null, ...categories].map((name) => {
              const selected = name === category;
              const label = name ?? strings.allCategories;
              return (
                <Pressable
                  key={label}
                  onPress={() => {
                    add.clearBanner();
                    setCategory(name);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${label}, ${selected ? "selected, " : ""}button`}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {add.banner ? <Banner text={add.banner} /> : null}

          <ScrollView contentContainerStyle={styles.listContent}>
            <View style={styles.listCard}>
              {shown.map((recipe, index) => {
                const isSaving = add.isPending(recipe.id);
                const isChecked = add.checkId === recipe.id;
                const yieldText = catalogue.get(recipe.id)?.yield ?? "";
                return (
                  <View
                    key={recipe.id}
                    style={[styles.row, index > 0 && styles.rowDivider]}
                    testID={`recipe-${recipe.id}`}
                  >
                    <Pressable
                      onPress={() => onOpenRecipe(recipe.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Open ${recipe.name}`}
                      testID={`open-${recipe.id}`}
                      style={styles.openArea}
                    >
                      <RecipeImage size={64} />
                      <View style={styles.rowText}>
                        <Text style={styles.recipeName}>{recipe.name}</Text>
                        <Text style={styles.recipeMeta}>{recipeMeta(recipe.category, yieldText)}</Text>
                      </View>
                    </Pressable>
                    {/* Never disabled while saving: a second tap goes to the planner, which asks about the repeat (REQ-08). */}
                    <Pressable
                      onPress={() => void add.request(recipe.id, date)}
                      accessibilityRole="button"
                      accessibilityLabel={`Add ${recipe.name} to ${shortDay(date)}`}
                      accessibilityState={{ busy: isSaving }}
                      testID={`add-${recipe.id}`}
                      style={[styles.addButton, isChecked && styles.addButtonDone]}
                    >
                      {isSaving ? (
                        <ActivityIndicator color={colors.accentText} />
                      ) : (
                        <Icon name={isChecked ? "check" : "plus"} color={isChecked ? "#FFFFFF" : colors.accentText} />
                      )}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </>
      )}

      {add.toast ? <Toast text={add.toast} /> : null}

      <Dialog
        visible={add.repeat !== null}
        title={strings.alreadyPlannedTitle}
        boldPart={repeatName}
        text={add.repeat ? duplicateTail(add.repeat.date) : ""}
        cancelLabel={strings.cancel}
        confirmLabel={strings.addAgain}
        onCancel={add.cancelRepeat}
        onConfirm={add.confirmRepeat}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceBase },
  retry: { alignItems: "flex-start", paddingHorizontal: spacing.s4, paddingTop: spacing.s2 },
  chipsBar: {
    flexGrow: 0,
    backgroundColor: colors.surfaceRaised,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderHairline,
  },
  chips: { paddingVertical: spacing.s3, paddingHorizontal: spacing.s4, gap: spacing.s2 },
  chip: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: spacing.s3,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderHairline,
    backgroundColor: colors.surfaceRaised,
  },
  chipSelected: { backgroundColor: colors.accentTint, borderColor: colors.accentTint },
  chipText: { fontSize: 14, fontWeight: "600", color: colors.inkSecondary },
  chipTextSelected: { color: colors.accentText },
  listContent: { paddingVertical: spacing.s3, paddingHorizontal: spacing.s4, paddingBottom: 96 },
  listCard: { backgroundColor: colors.surfaceRaised, borderRadius: radius.md, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.s2, padding: spacing.s3, minHeight: 60 },
  rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderHairline },
  openArea: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.s2, minWidth: 0 },
  rowText: { flex: 1, minWidth: 0 },
  recipeName: { fontSize: 15, fontWeight: "700", lineHeight: 19, color: colors.inkPrimary },
  recipeMeta: { fontSize: 13, color: colors.inkSecondary },
  addButton: {
    width: MIN_TAP,
    height: MIN_TAP,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceRaised,
  },
  addButtonDone: { backgroundColor: colors.accent },
});
