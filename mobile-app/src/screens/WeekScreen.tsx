import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ErrorState } from '../components/ErrorState';
import { longDay, rangeLabel, todayInBrussels, weekdayName, dayMonth } from '../dates';
import { colors } from '../theme';
import type { PlannerState } from '../usePlanner';
import type { PlannedMeal, Week } from '../types';

interface Props {
  state: PlannerState;
  highlightMealId: string | null;
  onStep: (weekId: string) => void;
  onRetry: () => void;
  onAddMeal: (date: string | null) => void;
  onOpenMeal?: (meal: PlannedMeal) => void; // story 2 (E01-REQ-13)
}

export function WeekScreen({ state, highlightMealId, onStep, onRetry, onAddMeal, onOpenMeal }: Props) {
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const rowY = useRef<Record<string, number>>({});
  const week = state.week;
  const today = todayInBrussels();

  useEffect(() => {
    if (!highlightMealId || !week) return;
    const day = week.days.find(d => d.meals.some(m => m.id === highlightMealId));
    if (day && rowY.current[day.date] != null) scroll.current?.scrollTo({ y: rowY.current[day.date], animated: true });
  }, [highlightMealId, week]);

  return (
    <View style={styles.screen}>
      <Header week={week} onStep={onStep} />
      {state.status === 'error' ? (
        <ErrorState message="Couldn't load your plan. Try again" onRetry={onRetry} />
      ) : !week ? (
        <Skeleton />
      ) : (
        <ScrollView ref={scroll} contentContainerStyle={styles.list} testID="week-list">
          {week.days.every(d => d.meals.length === 0) && <Text style={styles.hint}>Tap a day to plan a meal</Text>}
          {week.days.map(day => (
            <View key={day.date} onLayout={e => (rowY.current[day.date] = e.nativeEvent.layout.y)}
              style={[styles.row, day.date === today && styles.today]}
              accessible={false}>
              <View style={styles.dayCol}>
                <Text style={styles.weekday}>{weekdayName(day.date).slice(0, 3)}</Text>
                <Text style={styles.date}>{dayMonth(day.date)}</Text>
              </View>
              <View style={styles.mealsCol}>
                {day.meals.length === 0 ? (
                  <Pressable accessibilityRole="button" accessibilityLabel={`${dayLabel(day.date, [])}. Add a meal`}
                    onPress={() => onAddMeal(day.date)} style={styles.empty}>
                    <Text style={styles.emptyText}>Nothing planned · tap to add</Text>
                  </Pressable>
                ) : (
                  day.meals.map(m => (
                    <Pressable key={m.id} accessibilityRole={onOpenMeal ? 'button' : 'text'} disabled={!onOpenMeal} onPress={() => onOpenMeal?.(m)}
                      accessibilityLabel={`${longDay(day.date)}, ${mealLabel(m)}`}
                      style={[styles.card, m.id === highlightMealId && styles.highlight]}>
                      <Text style={styles.cardTitle}>{m.recipe?.name ?? 'Recipe unavailable'}</Text>
                      {m.recipe && <Text style={styles.caption}>{m.recipe.category} · {m.recipe.yield}</Text>}
                    </Pressable>
                  ))
                )}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
      <Pressable accessibilityRole="button" accessibilityLabel="Add meal" onPress={() => onAddMeal(null)} style={styles.fab}>
        <Text style={styles.fabText}>＋ Add meal</Text>
      </Pressable>
    </View>
  );
}

function mealLabel(m: PlannedMeal) {
  return m.recipe ? `${m.recipe.name}, ${m.recipe.category}, ${m.recipe.yield}` : 'recipe unavailable';
}
function dayLabel(date: string, meals: PlannedMeal[]) {
  return meals.length ? `${longDay(date)}, ${meals.map(mealLabel).join('; ')}` : `${longDay(date)}, nothing planned`;
}

function Header({ week, onStep }: { week: Week | null; onStep: (id: string) => void }) {
  return (
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Previous week" disabled={!week}
        onPress={() => week && onStep(week.previousWeek)} style={styles.step}>
        <Text style={styles.stepText}>‹</Text>
      </Pressable>
      <View style={styles.titleBox}>
        {week ? (
          <>
            <Text style={styles.eyebrow} testID="week-eyebrow">{week.isoYear} · Week {week.weekNumber}</Text>
            <Text style={styles.title} testID="week-title">{rangeLabel(week.days[0].date, week.days[6].date)}</Text>
          </>
        ) : <Text style={styles.eyebrow}>Loading…</Text>}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Next week" disabled={!week}
        onPress={() => week && onStep(week.nextWeek)} style={styles.step}>
        <Text style={styles.stepText}>›</Text>
      </Pressable>
    </View>
  );
}

function Skeleton() {
  return (
    <View style={styles.list} testID="week-skeleton">
      {[0, 1, 2, 3, 4, 5, 6].map(i => <View key={i} style={styles.skel} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  step: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  stepText: { fontSize: 28, color: colors.accent, fontWeight: '700' },
  titleBox: { flex: 1, alignItems: 'center' },
  eyebrow: { fontSize: 12, color: colors.inkMuted },
  title: { fontSize: 22, fontWeight: '700', color: colors.ink },
  list: { padding: 16, paddingBottom: 120 },
  hint: { color: colors.inkMuted, fontSize: 14, marginBottom: 12 },
  row: { flexDirection: 'row', marginBottom: 12, padding: 4, borderRadius: 16, borderWidth: 2, borderColor: 'transparent' },
  today: { borderColor: colors.accent },
  dayCol: { width: 64, paddingTop: 12, paddingLeft: 8 },
  weekday: { fontSize: 15, fontWeight: '700', color: colors.ink },
  date: { fontSize: 12, color: colors.inkMuted },
  mealsCol: { flex: 1 },
  empty: { minHeight: 48, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.line, borderRadius: 16, justifyContent: 'center', paddingHorizontal: 12 },
  emptyText: { color: colors.inkMuted, fontSize: 14 },
  card: { backgroundColor: colors.surface, borderRadius: 16, padding: 12, minHeight: 48, marginBottom: 8 },
  highlight: { borderWidth: 2, borderColor: colors.accent },
  cardTitle: { fontSize: 15, fontWeight: '600', color: colors.ink },
  caption: { fontSize: 12, color: colors.inkMuted, marginTop: 2 },
  fab: { position: 'absolute', right: 16, bottom: 24, minHeight: 48, borderRadius: 24, backgroundColor: colors.accent, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  fabText: { color: colors.onAccent, fontWeight: '700', fontSize: 16 },
  skel: { height: 64, borderRadius: 16, backgroundColor: colors.line, opacity: 0.5, marginBottom: 12 },
});
