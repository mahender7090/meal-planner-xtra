import React, { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import type { IsoDate, Planner, PlanStore, Recipe, RecipeCatalogue, Week } from "../domain/types";
import { duplicateTail, strings } from "../strings";
import { Banner, DayChips, Dialog, PrimaryButton, TextButton, Toast, TopBar } from "./components";
import { Icon } from "./Icon";
import { colors, radius, spacing } from "./theme";
import { useAddMeal } from "./useAddMeal";

interface Props {
  week: Week;
  recipeId: string;
  /** The day to preselect: the day the customer came from, or the day of the planned meal. */
  initialDate: IsoDate;
  catalogue: RecipeCatalogue;
  planner: Planner;
  store: PlanStore;
  onBack: () => void;
}

// S-4. Measurements follow mockups/plan-my-week-screens.html, screens 8 and 9.
export function RecipeScreen({ week, recipeId, initialDate, catalogue, planner, store, onBack }: Props) {
  const [recipe, setRecipe] = useState<Recipe | null | undefined>(undefined); // undefined = reading, null = cannot be read
  const [selected, setSelected] = useState<IsoDate>(initialDate);
  const [plannedDates, setPlannedDates] = useState<IsoDate[]>([]);
  const [barHeight, setBarHeight] = useState(210);

  // REQ-12: read the recipe from the catalogue each time the screen opens (and on "Try again").
  const read = useCallback(() => {
    try {
      setRecipe(catalogue.get(recipeId) ?? null);
    } catch {
      setRecipe(null);
    }
  }, [catalogue, recipeId]);
  useEffect(read, [read]);

  // REQ-04: mark each day of the shown week that already holds this recipe.
  const loadMarks = useCallback(() => {
    store
      .list(week)
      .then((meals) => setPlannedDates(meals.filter((meal) => meal.recipeId === recipeId).map((meal) => meal.date)))
      .catch(() => setPlannedDates([]));
  }, [store, week, recipeId]);
  useEffect(loadMarks, [loadMarks]);

  const add = useAddMeal(planner, week, loadMarks);

  return (
    <View style={styles.screen}>
      <TopBar title={strings.recipeTitle} onBack={onBack} backLabel={strings.back} />
      {add.banner ? <Banner text={add.banner} /> : null}

      {recipe === undefined ? null : recipe === null ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{strings.recipeCannotBeLoaded}</Text>
          <TextButton label={strings.tryAgain} onPress={read} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingBottom: barHeight + spacing.s4 }} testID="recipe-scroll">
            <View style={styles.hero} accessible={false} importantForAccessibility="no-hide-descendants">
              <Icon name="fork" color={colors.accentText} size={48} strokeWidth={1.5} />
            </View>
            <View style={styles.detail}>
              <Text style={styles.name} accessibilityRole="header">
                {recipe.name}
              </Text>
              <Text style={styles.meta}>{`${recipe.category} · ${recipe.yield}`}</Text>

              <Text style={styles.heading}>{strings.ingredientsHeading}</Text>
              {recipe.ingredients.map((line, index) => (
                <View key={`i${index}`} style={styles.line}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.lineText}>{line}</Text>
                </View>
              ))}

              <Text style={styles.heading}>{strings.stepsHeading}</Text>
              {recipe.steps.map((line, index) => (
                <View key={`s${index}`} style={styles.line}>
                  <Text style={styles.bullet}>{`${index + 1}.`}</Text>
                  <Text style={styles.lineText}>{line}</Text>
                </View>
              ))}

              {/* INV-5: the source is plain text. No Linking, no fetch, nothing to tap. */}
              {recipe.basedOn ? (
                <Text style={styles.source} testID="recipe-source" selectable={false}>
                  {`${strings.sourceLabel}: ${recipe.basedOn}`}
                </Text>
              ) : null}
            </View>
          </ScrollView>

          <View style={styles.bar} onLayout={(event) => setBarHeight(event.nativeEvent.layout.height)} testID="add-bar">
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>{strings.addToDay}</Text>
              {plannedDates.length > 0 ? <Text style={styles.legend}>{`● ${strings.alreadyPlanned}`}</Text> : null}
            </View>
            <DayChips days={week.days} selected={selected} planned={plannedDates} onSelect={setSelected} />
            <PrimaryButton
              label={strings.addToPlan}
              onPress={() => void add.request(recipeId, selected)}
              busy={add.isPending(recipeId)}
              testID="add-to-plan"
            />
          </View>
        </>
      )}

      {add.toast ? <Toast text={add.toast} bottom={barHeight + spacing.s3} /> : null}

      <Dialog
        visible={add.repeat !== null}
        title={strings.alreadyPlannedTitle}
        boldPart={recipe?.name}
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
  errorBox: { padding: spacing.s4, gap: spacing.s2, alignItems: "flex-start" },
  errorText: { fontSize: 16, color: colors.inkPrimary },
  hero: { height: 150, backgroundColor: colors.accentTint, alignItems: "center", justifyContent: "center" },
  detail: {
    backgroundColor: colors.surfaceRaised,
    margin: spacing.s3,
    marginHorizontal: spacing.s4,
    padding: spacing.s4,
    borderRadius: radius.md,
  },
  name: { fontSize: 20, fontWeight: "700", lineHeight: 25, color: colors.inkPrimary, marginBottom: spacing.s1 },
  meta: { fontSize: 14, color: colors.inkSecondary, marginBottom: spacing.s3 },
  heading: { fontSize: 16, fontWeight: "700", color: colors.inkPrimary, marginTop: spacing.s3, marginBottom: 6 },
  line: { flexDirection: "row", gap: spacing.s2, paddingLeft: spacing.s1 },
  bullet: { fontSize: 15, lineHeight: 22, color: colors.inkPrimary, minWidth: 18 },
  lineText: { flex: 1, fontSize: 15, lineHeight: 22, color: colors.inkPrimary },
  source: { fontSize: 13, color: colors.inkSecondary, marginTop: spacing.s4 },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surfaceRaised,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderHairline,
    paddingTop: spacing.s3,
    paddingHorizontal: spacing.s4,
    paddingBottom: 30,
  },
  barLabelRow: { flexDirection: "row", alignItems: "baseline", marginBottom: spacing.s2 },
  barLabel: { fontSize: 14, fontWeight: "700", color: colors.inkPrimary },
  legend: { fontSize: 12, color: colors.inkSecondary, marginLeft: spacing.s2 },
});
