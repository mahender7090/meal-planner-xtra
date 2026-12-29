import React, { useEffect, useMemo, useState } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePlan, usePlannedMeals } from '../app/plan-context';
import type { WeekProps } from '../app/navigation';
import { getRecipe, listRecipes } from '../catalogue';
import { addWeeks, brusselsToday, isDateInWeek, isoWeekId, weekDates } from '../domain/dates';
import { dayShort, strings, weekRange } from '../strings/en';
import { MAX_FONT_SCALE, colors, rounded, spacing, type } from '../theme';
import { Message, PrimaryButton, RecipeTile, SectionLabel } from '../ui/components';

export function WeekScreen({ navigation, route }: WeekProps) {
  const { now, status } = usePlan();
  const meals = usePlannedMeals();
  const insets = useSafeAreaInsets();

  // "Today" is the Brussels date. It is read again whenever the app returns to the
  // foreground, so a customer who left it open past midnight sees the new day.
  const [today, setToday] = useState(() => brusselsToday(now()));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(brusselsToday(now()));
    });
    return () => sub.remove();
  }, [now]);

  const [openWeek, setOpenWeek] = useState(today);
  const [selected, setSelected] = useState(today);
  const [notice, setNotice] = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const params = route.params;
  useEffect(() => {
    if (!params) return;
    if (params.focusDate) {
      setOpenWeek(params.focusDate);
      setSelected(params.focusDate);
    }
    setNotice(params.notice ?? null);
    setHighlightId(params.highlightMealId ?? null);
  }, [params]);

  const days = useMemo(() => weekDates(openWeek), [openWeek]);
  const showToday = !isDateInWeek(today, openWeek);

  const step = (weeks: number) => {
    const next = addWeeks(openWeek, weeks);
    setOpenWeek(next);
    setSelected(weekDates(next)[0]);
    setNotice(null);
    setHighlightId(null);
  };
  const goToToday = () => {
    setOpenWeek(today);
    setSelected(today);
    setNotice(null);
    setHighlightId(null);
  };
  const select = (date: string) => {
    setSelected(date);
    setNotice(null);
    setHighlightId(null);
  };

  const mealsOn = (date: string) => meals.filter((m) => m.date === date);
  const selectedMeals = mealsOn(selected);
  const suggestions = listRecipes()
    .filter((r) => !selectedMeals.some((m) => m.recipeId === r.id))
    .slice(0, 3);
  const openAdd = (recipeId?: string) =>
    navigation.navigate('AddMeal', { openWeek, date: selected, recipeId });

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing[2] }]}>
        <Text style={styles.headerTitle} maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {strings.appTitle}
        </Text>

        <View style={styles.switcher}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={strings.previousWeek}
            onPress={() => step(-1)}
            hitSlop={4}
            style={styles.arrow}
          >
            <Ionicons name="chevron-back" size={24} color={colors.surface} />
          </Pressable>
          <View style={styles.weekLabelBox}>
            <Text style={styles.weekRange} maxFontSizeMultiplier={MAX_FONT_SCALE}>
              {weekRange(openWeek)}
            </Text>
            <Text style={styles.weekId} maxFontSizeMultiplier={MAX_FONT_SCALE}>
              Week {isoWeekId(openWeek)}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={strings.nextWeek}
            onPress={() => step(1)}
            hitSlop={4}
            style={styles.arrow}
          >
            <Ionicons name="chevron-forward" size={24} color={colors.surface} />
          </Pressable>
        </View>

        {showToday && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={strings.today}
            onPress={goToToday}
            style={styles.todayButton}
          >
            <Text style={styles.todayText} maxFontSizeMultiplier={MAX_FONT_SCALE}>
              {strings.today}
            </Text>
          </Pressable>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabs}
        >
          {days.map((date) => {
            const count = mealsOn(date).length;
            const isSelected = date === selected;
            const dayNumber = Number(date.slice(8));
            return (
              <Pressable
                key={date}
                accessibilityRole="tab"
                accessibilityLabel={`${dayShort(date)} ${dayNumber}${
                  count > 0 ? `, ${count} ${count === 1 ? 'meal' : 'meals'}` : ''
                }`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => select(date)}
                style={[styles.tab, isSelected && styles.tabSelected]}
              >
                <Text
                  style={[styles.tabDay, isSelected && styles.tabTextSelected]}
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  {dayShort(date)}
                </Text>
                <Text
                  style={[styles.tabDate, isSelected && styles.tabTextSelected]}
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  {dayNumber}
                </Text>
                {count > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{count}</Text>
                  </View>
                )}
                {date === today && <View style={styles.todayDot} />}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {status === 'unavailable' && <Message kind="error" text={strings.storageUnavailable} />}
        {notice && <Message kind="success" text={notice} />}

        {status === 'loading' ? (
          <View testID="week-skeleton" style={{ gap: spacing[3] }}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.skeleton} />
            ))}
          </View>
        ) : (
          <>
            {selectedMeals.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>{strings.emptyDayTitle}</Text>
                <Text style={styles.emptyHint}>{strings.emptyDayHint}</Text>
              </View>
            ) : (
              <>
                <SectionLabel>{strings.plannedHeading}</SectionLabel>
                {selectedMeals.map((meal) => {
                  const recipe = getRecipe(meal.recipeId);
                  if (!recipe) return null;
                  return (
                    <View
                      key={meal.id}
                      testID={`planned-meal-${meal.id}`}
                      style={[styles.card, styles.cardPlanned, meal.id === highlightId && styles.cardHighlight]}
                    >
                      <RecipeTile recipe={recipe} height={spacing.photoCard} />
                      <Text style={styles.cardName}>{recipe.name}</Text>
                      <Text style={styles.cardMeta}>{recipe.yield}</Text>
                    </View>
                  );
                })}
              </>
            )}

            {suggestions.length > 0 && (
              <>
                <SectionLabel>{strings.suggestedHeading}</SectionLabel>
                {suggestions.map((recipe) => (
                  <Pressable
                    key={recipe.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${recipe.name}, ${recipe.yield}`}
                    onPress={() => openAdd(recipe.id)}
                    android_ripple={{ color: '#0B3C8C1F' }}
                    style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
                  >
                    <RecipeTile recipe={recipe} height={spacing.photoCard} />
                    <Text style={styles.cardName}>{recipe.name}</Text>
                    <Text style={styles.cardMeta}>{recipe.yield}</Text>
                  </Pressable>
                ))}
              </>
            )}

            <SectionLabel>{strings.glanceHeading}</SectionLabel>
            <View style={styles.glance}>
              {days.map((date) => {
                const names = mealsOn(date)
                  .map((m) => getRecipe(m.recipeId)?.name)
                  .filter(Boolean)
                  .join(', ');
                return (
                  <Pressable
                    key={date}
                    accessibilityRole="button"
                    accessibilityLabel={`${dayShort(date)} ${Number(date.slice(8))}: ${
                      names || strings.emptyDayTitle
                    }`}
                    onPress={() => select(date)}
                    style={styles.glanceRow}
                  >
                    <Text style={styles.glanceDay}>
                      {dayShort(date)} {Number(date.slice(8))}
                    </Text>
                    <Text style={[styles.glanceNames, !names && styles.glanceEmpty]}>
                      {names || strings.emptyDayTitle}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing[3]) }]}>
        <PrimaryButton
          label={strings.addMeal}
          disabled={status === 'loading'}
          onPress={() => openAdd()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  header: { backgroundColor: colors.navy, paddingHorizontal: spacing[4], paddingBottom: spacing[3] },
  headerTitle: { ...type.display, color: colors.surface },
  switcher: { flexDirection: 'row', alignItems: 'center', marginTop: spacing[2] },
  arrow: { width: spacing.tapMin, height: spacing.tapMin, alignItems: 'center', justifyContent: 'center' },
  weekLabelBox: { flex: 1, alignItems: 'center' },
  weekRange: { ...type.title, color: colors.surface },
  weekId: { ...type.meta, color: colors.onNavyMuted },
  todayButton: {
    alignSelf: 'center',
    minHeight: spacing.tapMin,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  todayText: { ...type.title, color: colors.surface, textDecorationLine: 'underline' },
  tabs: { gap: spacing[2], paddingTop: spacing[2] },
  tab: {
    minWidth: spacing.tapMin,
    height: 56,
    borderRadius: rounded.md,
    backgroundColor: colors.onNavyMuted,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[2],
    flexGrow: 1,
  },
  tabSelected: { backgroundColor: colors.surface },
  tabDay: { ...type.meta, color: colors.navy },
  tabDate: { ...type.title, color: colors.navy },
  tabTextSelected: { color: colors.navy },
  badge: {
    position: 'absolute',
    top: -6,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: rounded.full,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeText: { ...type.meta, color: colors.surface, fontWeight: '700' },
  todayDot: {
    position: 'absolute',
    bottom: 4,
    width: 6,
    height: 6,
    borderRadius: rounded.full,
    backgroundColor: colors.orange,
  },
  body: { padding: spacing[4], paddingBottom: spacing[5], gap: spacing[2] },
  skeleton: { height: 200, borderRadius: rounded.lg, backgroundColor: colors.hairline },
  emptyBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.hairline,
    borderRadius: rounded.lg,
    padding: spacing[5],
    alignItems: 'center',
    marginTop: spacing[2],
  },
  emptyTitle: { ...type.title, color: colors.ink },
  emptyHint: { ...type.body, color: colors.inkMuted, marginTop: spacing[1], textAlign: 'center' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: rounded.lg,
    borderWidth: 2,
    borderColor: colors.hairline,
    padding: spacing[3],
    gap: spacing[1],
  },
  cardPlanned: { borderColor: colors.teal },
  cardHighlight: { borderColor: colors.tealDeep, backgroundColor: colors.tealTint },
  cardName: { ...type.title, color: colors.ink, marginTop: spacing[2] },
  cardMeta: { ...type.meta, color: colors.inkMuted },
  glance: {
    backgroundColor: colors.surface,
    borderRadius: rounded.lg,
    borderWidth: 2,
    borderColor: colors.hairline,
    overflow: 'hidden',
  },
  glanceRow: {
    minHeight: spacing.tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  glanceDay: { ...type.title, color: colors.navy, width: 64 },
  glanceNames: { ...type.body, color: colors.ink, flex: 1 },
  glanceEmpty: { color: colors.inkMuted },
  bar: {
    backgroundColor: colors.canvas,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
  },
});
