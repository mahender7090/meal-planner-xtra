import React, { useMemo } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { getRecipe, listRecipes } from "../catalogue/catalogue";
import { Eyebrow, Message, PrimaryButton, RecipePhoto } from "../components/ui";
import {
  dayOfMonth, formatShortDay, formatLongDay, shiftWeek, shortDayName, weekDays, weekId,
} from "../domain/dates";
import type { PlannedMeal } from "../domain/validation";
import { usePlan } from "../state/plan-context";
import { strings } from "../strings/strings";
import { colors, rounded, spacing, type } from "../theme/theme";
import type { RootStackParamList } from "./types";

type Props = NativeStackScreenProps<RootStackParamList, "Week">;

export function WeekScreen({ navigation }: Props) {
  const { status, meals, today, selectedDate, setSelectedDate, banner, setBanner, highlightId, reload } = usePlan();
  const insets = useSafeAreaInsets();
  const days = useMemo(() => weekDays(selectedDate), [selectedDate]);
  const id = weekId(selectedDate);
  const isTodayWeek = weekId(today) === id;

  const mealsOn = (date: string): PlannedMeal[] => meals.filter((m) => m.date === date);
  const selectDay = (date: string) => {
    setBanner(null);
    setSelectedDate(date);
  };
  const step = (n: number) => selectDay(shiftWeek(selectedDate, n));
  const openAdd = (recipeId?: string) => {
    setBanner(null);
    navigation.navigate("AddMeal", { date: selectedDate, recipeId });
  };

  const dayMeals = mealsOn(selectedDate);
  const plannedIds = new Set(dayMeals.map((m) => m.recipeId));
  const suggestions = listRecipes().filter((r) => !plannedIds.has(r.id)).slice(0, 3);

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      {/* The navy header runs under the status bar (DESIGN.md: light icons on navy). */}
      <View style={[styles.header, { paddingTop: insets.top + spacing[2] }]}>
        <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={1.3}>
          {strings.appTitle}
        </Text>
        <View style={styles.switcher}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={strings.previousWeek}
            hitSlop={8}
            onPress={() => step(-1)}
            style={styles.iconButton}
          >
            <Ionicons name="chevron-back" size={24} color={colors.surface} />
          </Pressable>
          <Text testID="week-label" style={styles.weekLabel} maxFontSizeMultiplier={1.3}>
            {strings.weekLabel(selectedDate, id)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={strings.nextWeek}
            hitSlop={8}
            onPress={() => step(1)}
            style={styles.iconButton}
          >
            <Ionicons name="chevron-forward" size={24} color={colors.surface} />
          </Pressable>
        </View>
        {!isTodayWeek ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={strings.today}
            onPress={() => selectDay(today)}
            style={styles.todayButton}
          >
            <Text style={styles.todayText} maxFontSizeMultiplier={1.3}>{strings.today}</Text>
          </Pressable>
        ) : null}
        <View style={styles.tabs}>
          {days.map((d) => {
            const count = mealsOn(d).length;
            const selected = d === selectedDate;
            return (
              <Pressable
                key={d}
                accessibilityRole="tab"
                accessibilityLabel={strings.dayTabLabel(d, count)}
                accessibilityState={{ selected }}
                onPress={() => selectDay(d)}
                style={[styles.tab, selected && styles.tabSelected]}
              >
                <Text style={[styles.tabDay, selected && styles.tabTextSelected]} maxFontSizeMultiplier={1.3}>
                  {shortDayName(d)}
                </Text>
                <Text style={[styles.tabDate, selected && styles.tabTextSelected]} maxFontSizeMultiplier={1.3}>
                  {dayOfMonth(d)}
                </Text>
                {count > 0 ? (
                  <View style={styles.badge}><Text style={styles.badgeText}>{count}</Text></View>
                ) : d === today ? (
                  <View style={styles.todayDot} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {status === "error" ? (
          <>
            <Message kind="error" text={strings.storageUnavailable} />
            <View style={{ height: spacing[3] }} />
            <PrimaryButton label={strings.tryAgain} onPress={reload} />
          </>
        ) : null}
        {banner ? <View style={{ marginBottom: spacing[3] }}><Message kind={banner.kind} text={banner.text} /></View> : null}

        {status === "loading" ? (
          <View testID="week-skeleton">
            {[0, 1, 2].map((i) => <View key={i} style={styles.skeleton} />)}
          </View>
        ) : status === "ready" ? (
          <>
            <Text accessibilityRole="header" style={styles.dayHeading}>{formatLongDay(selectedDate)}</Text>
            {dayMeals.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>{strings.nothingPlanned}</Text>
                <Text style={styles.emptyText}>{strings.pickRecipeBelow}</Text>
              </View>
            ) : (
              dayMeals.map((m) => {
                const recipe = getRecipe(m.recipeId);
                if (!recipe) return null;
                return (
                  <Pressable
                    key={m.id}
                    testID={`planned-${m.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={`${recipe.name}, ${recipe.yield}`}
                    onPress={() => navigation.navigate("RecipeDetails", { recipeId: m.recipeId, date: m.date })}
                    android_ripple={{ color: "#0B3C8C1F" }}
                    style={({ pressed }) => [
                      styles.card, styles.cardPlanned,
                      highlightId === m.id && styles.cardHighlight,
                      pressed && Platform.OS === "ios" && { opacity: 0.85 },
                    ]}
                  >
                    <RecipePhoto recipeId={recipe.id} name={recipe.name} category={recipe.category} height={spacing.photoCard} />
                    <View style={styles.cardBody}>
                      <Text style={styles.cardCategory}>{recipe.category}</Text>
                      <Text style={styles.cardName}>{recipe.name}</Text>
                      <Text style={styles.cardMeta}>{recipe.yield}</Text>
                    </View>
                  </Pressable>
                );
              })
            )}

            <Eyebrow>{strings.suggestedHeading}</Eyebrow>
            {suggestions.map((r) => (
              <Pressable
                key={r.id}
                accessibilityRole="button"
                accessibilityLabel={`${r.name}, ${r.yield}`}
                onPress={() => openAdd(r.id)}
                android_ripple={{ color: "#0B3C8C1F" }}
                style={({ pressed }) => [styles.card, pressed && Platform.OS === "ios" && { opacity: 0.85 }]}
              >
                <RecipePhoto recipeId={r.id} name={r.name} category={r.category} height={spacing.photoCard} />
                <View style={styles.cardBody}>
                  <Text style={styles.cardName}>{r.name}</Text>
                  <Text style={styles.cardMeta}>{r.yield}</Text>
                </View>
              </Pressable>
            ))}

            <Eyebrow>{strings.glanceHeading}</Eyebrow>
            <View style={styles.glance}>
              {days.map((d) => {
                const names = mealsOn(d).map((m) => getRecipe(m.recipeId)?.name).filter(Boolean);
                return (
                  <Pressable
                    key={d}
                    accessibilityRole="button"
                    accessibilityLabel={`${formatShortDay(d)}: ${names.length ? names.join(", ") : strings.nothingPlanned}`}
                    onPress={() => selectDay(d)}
                    style={styles.glanceRow}
                  >
                    <Text style={styles.glanceDay}>{formatShortDay(d)}</Text>
                    <Text style={[styles.glanceMeals, !names.length && { color: colors.inkMuted }]}>
                      {names.length ? names.join(", ") : strings.nothingPlanned}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}
      </ScrollView>

      <View style={styles.bar}>
        <PrimaryButton label={strings.addMeal} onPress={() => openAdd()} disabled={status !== "ready"} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  header: { backgroundColor: colors.navy, paddingHorizontal: spacing[4], paddingBottom: spacing[3], paddingTop: spacing[2] },
  title: { color: colors.surface, ...type.display },
  switcher: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing[2] },
  iconButton: { width: spacing.tapMin, height: spacing.tapMin, alignItems: "center", justifyContent: "center" },
  weekLabel: { color: colors.surface, ...type.title, flex: 1, textAlign: "center" },
  todayButton: {
    alignSelf: "center", minHeight: spacing.tapMin, justifyContent: "center", paddingHorizontal: spacing[4],
  },
  todayText: { color: colors.onNavyMuted, ...type.title, textDecorationLine: "underline" },
  tabs: { flexDirection: "row", gap: spacing[1], marginTop: spacing[2] },
  tab: {
    flex: 1, minWidth: spacing.tapMin, minHeight: spacing.tapMin + 8, borderRadius: rounded.md,
    backgroundColor: "#FFFFFF26", alignItems: "center", justifyContent: "center", paddingVertical: spacing[1],
  },
  tabSelected: { backgroundColor: colors.surface },
  tabDay: { color: colors.onNavyMuted, ...type.meta },
  tabDate: { color: colors.surface, ...type.title },
  tabTextSelected: { color: colors.navy },
  badge: {
    position: "absolute", top: -6, right: -2, minWidth: 20, height: 20, borderRadius: rounded.full,
    backgroundColor: colors.orange, alignItems: "center", justifyContent: "center", paddingHorizontal: 5,
  },
  badgeText: { color: colors.surface, fontSize: 12, fontWeight: "700" },
  todayDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.orange, marginTop: 2 },
  content: { padding: spacing[4], paddingBottom: spacing[5] },
  dayHeading: { ...type.display, color: colors.ink, marginBottom: spacing[3] },
  skeleton: { height: 200, borderRadius: rounded.lg, backgroundColor: colors.hairline, marginBottom: spacing[3] },
  empty: {
    borderWidth: 2, borderStyle: "dashed", borderColor: colors.hairline, borderRadius: rounded.lg,
    padding: spacing[5], alignItems: "center",
  },
  emptyTitle: { ...type.title, color: colors.ink },
  emptyText: { ...type.body, color: colors.inkMuted, marginTop: spacing[1] },
  card: {
    backgroundColor: colors.surface, borderRadius: rounded.lg, borderWidth: 2, borderColor: colors.hairline,
    overflow: "hidden", marginBottom: spacing[3],
  },
  cardPlanned: { borderColor: colors.teal },
  cardHighlight: {
    ...Platform.select({
      ios: { shadowColor: colors.navy, shadowOpacity: 0.13, shadowRadius: 10, shadowOffset: { width: 0, height: 6 } },
      android: { elevation: 4 },
      default: {},
    }),
    backgroundColor: colors.tealTint,
  },
  cardBody: { padding: spacing[3] },
  cardCategory: { ...type.meta, color: colors.tealDeep },
  cardName: { ...type.title, color: colors.ink },
  cardMeta: { ...type.meta, color: colors.inkMuted, marginTop: 2 },
  glance: { backgroundColor: colors.surface, borderRadius: rounded.lg, borderWidth: 2, borderColor: colors.hairline, overflow: "hidden" },
  glanceRow: {
    minHeight: spacing.tapMin, flexDirection: "row", alignItems: "center", gap: spacing[3],
    paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.hairline,
  },
  glanceDay: { ...type.meta, fontWeight: "700", color: colors.ink, width: 64 },
  glanceMeals: { ...type.body, color: colors.ink, flex: 1 },
  bar: { backgroundColor: colors.canvas, borderTopWidth: 1, borderTopColor: colors.hairline, padding: spacing[4] },
});
