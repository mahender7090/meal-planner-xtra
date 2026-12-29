import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { IsoDate, PlannedMeal, RecipeCatalogue, Week } from "../domain/types";
import { dayHeaderDate, fullDay, isoWeekText, strings, weekdayName, weekLabel } from "../strings";
import { Banner, RecipeImage, TextButton, TopBar } from "./components";
import { Icon } from "./Icon";
import { colors, MIN_TAP, radius, spacing } from "./theme";

interface Props {
  week: Week;
  today: IsoDate;
  meals: PlannedMeal[] | null; // null while the saved plan is being read (cold load)
  loadFailed: boolean;
  catalogue: RecipeCatalogue;
  onPrevious: () => void;
  onNext: () => void;
  onAddMeal: (date: IsoDate) => void;
  onOpenMeal: (meal: PlannedMeal) => void;
  onMealActions: (meal: PlannedMeal) => void;
  onRetry: () => void;
}

// Measurements follow mockups/plan-my-week-screens.html, screens 1 to 3.
export function WeekScreen({
  week,
  today,
  meals,
  loadFailed,
  catalogue,
  onPrevious,
  onNext,
  onAddMeal,
  onOpenMeal,
  onMealActions,
  onRetry,
}: Props) {
  return (
    <View style={styles.screen}>
      <TopBar title={strings.appTitle} backLabel={strings.back} />
      <View style={styles.stepper}>
        <Pressable
          onPress={onPrevious}
          accessibilityRole="button"
          accessibilityLabel={`${strings.previousWeek}, button`}
          style={styles.arrow}
        >
          <Icon name="prev" color={colors.inkPrimary} />
        </Pressable>
        <View style={styles.stepperLabel} accessibilityLabel={`${weekLabel(week)}, ${isoWeekText(week)}`} accessible>
          <Text style={styles.weekLabel} testID="week-label">
            {weekLabel(week)}
          </Text>
          <Text style={styles.weekIso} testID="week-iso">
            {isoWeekText(week)}
          </Text>
        </View>
        <Pressable
          onPress={onNext}
          accessibilityRole="button"
          accessibilityLabel={`${strings.nextWeek}, button`}
          style={styles.arrow}
        >
          <Icon name="next" color={colors.inkPrimary} />
        </Pressable>
      </View>

      {loadFailed ? (
        <View>
          <Banner text={strings.planCannotBeRead} />
          <View style={styles.retry}>
            <TextButton label={strings.tryAgain} onPress={onRetry} />
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {week.days.map((date) => (
            <DayCard
              key={date}
              date={date}
              isToday={date === today}
              meals={meals === null ? null : meals.filter((meal) => meal.date === date)}
              catalogue={catalogue}
              onAddMeal={onAddMeal}
              onOpenMeal={onOpenMeal}
              onMealActions={onMealActions}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function DayCard({
  date,
  isToday,
  meals,
  catalogue,
  onAddMeal,
  onOpenMeal,
  onMealActions,
}: {
  date: IsoDate;
  isToday: boolean;
  meals: PlannedMeal[] | null;
  catalogue: RecipeCatalogue;
  onAddMeal: (date: IsoDate) => void;
  onOpenMeal: (meal: PlannedMeal) => void;
  onMealActions: (meal: PlannedMeal) => void;
}) {
  const empty = meals !== null && meals.length === 0;
  return (
    <View style={styles.card} testID={`day-${date}`}>
      <View
        style={[styles.cardHeader, isToday && styles.todayHeader]}
        accessible
        accessibilityRole="header"
        accessibilityLabel={`${fullDay(date)}${isToday ? ", today" : ""}`}
      >
        <Text style={[styles.dayName, isToday && styles.todayName]}>{weekdayName(date)}</Text>
        <Text style={[styles.dayDate, isToday && styles.todayDate]}>{dayHeaderDate(date, isToday)}</Text>
      </View>

      {meals === null ? (
        <View style={styles.skeleton} testID={`loading-${date}`}>
          <View style={[styles.skeletonBar, { width: "70%" }]} />
          <View style={[styles.skeletonBar, { width: "40%" }]} />
        </View>
      ) : empty ? (
        <Text style={styles.empty}>{strings.nothingPlanned}</Text>
      ) : (
        meals.map((meal) => {
          const recipe = catalogue.get(meal.recipeId);
          return (
            <View key={meal.id} style={styles.mealRow} testID={`meal-${meal.id}`}>
              <Pressable
                onPress={() => onOpenMeal(meal)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${recipe?.name ?? "recipe"}`}
                testID={`open-meal-${meal.id}`}
                style={styles.mealOpen}
              >
                <RecipeImage size={48} />
                <View style={styles.mealText}>
                  <Text style={styles.mealName} numberOfLines={2}>
                    {recipe?.name ?? "Recipe not available"}
                  </Text>
                  {recipe ? <Text style={styles.mealCategory}>{recipe.category}</Text> : null}
                </View>
              </Pressable>
              <Pressable
                onPress={() => onMealActions(meal)}
                accessibilityRole="button"
                accessibilityLabel={`${strings.mealActions} for ${recipe?.name ?? "recipe"}, button`}
                testID={`meal-actions-${meal.id}`}
                style={styles.dots}
              >
                <Icon name="dots" color={colors.inkPrimary} />
              </Pressable>
            </View>
          );
        })
      )}

      <Pressable
        onPress={() => onAddMeal(date)}
        accessibilityRole="button"
        accessibilityLabel={`${strings.addMeal} on ${fullDay(date)}, button`}
        style={[styles.addRow, !empty && meals !== null && styles.addRowDivider]}
      >
        <Icon name="plus" color={colors.accentText} />
        <Text style={styles.addText}>{strings.addMeal}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceBase },
  stepper: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surfaceRaised,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderHairline,
    paddingHorizontal: spacing.s2,
  },
  arrow: { width: MIN_TAP, height: MIN_TAP, alignItems: "center", justifyContent: "center" },
  stepperLabel: { alignItems: "center" },
  weekLabel: { fontSize: 16, fontWeight: "700", color: colors.inkPrimary },
  weekIso: { fontSize: 13, color: colors.inkSecondary },
  retry: { alignItems: "flex-start", paddingHorizontal: spacing.s4, paddingTop: spacing.s2 },
  list: { paddingTop: spacing.s3, paddingHorizontal: spacing.s4, paddingBottom: spacing.s4, gap: spacing.s3 },
  card: { backgroundColor: colors.surfaceRaised, borderRadius: radius.md, overflow: "hidden" },
  cardHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing.s2,
    paddingVertical: 10,
    paddingHorizontal: spacing.s3,
  },
  todayHeader: { backgroundColor: colors.accentTint },
  dayName: { fontSize: 16, fontWeight: "700", color: colors.inkPrimary },
  dayDate: { fontSize: 14, color: colors.inkSecondary },
  todayName: { fontWeight: "800", color: colors.accentText },
  todayDate: { color: colors.accentText },
  empty: { fontSize: 14, color: colors.inkSecondary, paddingTop: 2, paddingBottom: 4, paddingHorizontal: spacing.s3 },
  skeleton: { gap: spacing.s2, paddingHorizontal: spacing.s3, paddingBottom: spacing.s3 },
  skeletonBar: { height: 14, borderRadius: 6, backgroundColor: "#E8EBF1" },
  mealRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.s2,
    paddingVertical: 10,
    paddingLeft: spacing.s3,
    paddingRight: spacing.s1,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderHairline,
  },
  mealOpen: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.s2, minWidth: 0 },
  mealText: { flex: 1, minWidth: 0 },
  mealName: { fontSize: 15, fontWeight: "700", lineHeight: 19, color: colors.inkPrimary },
  mealCategory: { fontSize: 13, color: colors.inkSecondary, marginTop: 2 },
  dots: { width: MIN_TAP, height: MIN_TAP, alignItems: "center", justifyContent: "center" },
  addRow: { flexDirection: "row", alignItems: "center", gap: 6, height: MIN_TAP, paddingHorizontal: spacing.s3 },
  addRowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderHairline },
  addText: { fontSize: 15, fontWeight: "700", color: colors.accentText },
});
