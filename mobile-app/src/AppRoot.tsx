import React, { useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createApi, type Api } from './api';
import { Toast } from './components/Toast';
import { longDay } from './dates';
import { AddToDaySheet } from './screens/AddToDaySheet';
import { RecipeDetailScreen } from './screens/RecipeDetailScreen';
import { RecipesScreen } from './screens/RecipesScreen';
import { WeekScreen } from './screens/WeekScreen';
import { colors } from './theme';
import type { PlannedMeal, RecipeSummary } from './types';
import { usePlanner } from './usePlanner';

type Tab = 'week' | 'recipes';

export function AppRoot({ api: injected }: { api?: Api }) {
  const api = useMemo(() => injected ?? createApi(), [injected]);
  const planner = usePlanner(api);
  const [tab, setTab] = useState<Tab>('week');
  const [pendingDate, setPendingDate] = useState<string | null>(null); // day preselected from an empty day
  const [detail, setDetail] = useState<{ id: string; plannedDate?: string } | null>(null);
  const [sheetRecipe, setSheetRecipe] = useState<RecipeSummary | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightId) return;
    const t = setTimeout(() => setHighlightId(null), 2000);
    return () => clearTimeout(t);
  }, [highlightId]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sheetRecipe) { setSheetRecipe(null); return true; }
      if (detail) { setDetail(null); return true; }
      if (tab === 'recipes') { setTab('week'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [sheetRecipe, detail, tab]);

  // The sheet needs the open week's days; without one, say so instead of failing silently.
  function openSheet(recipe: RecipeSummary) {
    if (!planner.state.week) { setToast("Couldn't load your plan. Try again"); return; }
    setSheetRecipe(recipe);
  }

  function openRecipes(date: string | null) {
    setPendingDate(date);
    setTab('recipes');
  }

  function onAdded(meal: PlannedMeal) {
    // Confirmed by the backend (INV-5): only now is the meal reloaded into view.
    setSheetRecipe(null);
    setDetail(null);
    setPendingDate(null);
    setTab('week');
    setHighlightId(meal.id);
    setToast(`Added to ${longDay(meal.date)} ✓`);
    planner.reload();
  }

  const week = planner.state.week;
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.content}>
        {detail ? (
          <RecipeDetailScreen api={api} recipeId={detail.id} plannedDate={detail.plannedDate}
            onBack={() => setDetail(null)} onAddToDay={detail.plannedDate ? undefined : openSheet} />
        ) : tab === 'week' ? (
          <WeekScreen state={planner.state} highlightMealId={highlightId} onStep={planner.goToWeek}
            onRetry={planner.reload} onAddMeal={openRecipes}
            onOpenMeal={m => setDetail({ id: m.recipeId, plannedDate: m.date })} />
        ) : (
          <RecipesScreen api={api} preselectedDate={pendingDate} onChoose={openSheet} onView={r => setDetail({ id: r.id })} />
        )}
        {toast && <Toast message={toast} />}
      </View>
      <View style={styles.tabs}>
        {(['week', 'recipes'] as Tab[]).map(t => (
          <Pressable key={t} accessibilityRole="tab" accessibilityState={{ selected: !detail && tab === t }}
            onPress={() => { setDetail(null); if (t === 'recipes') setPendingDate(null); setTab(t); }} style={styles.tab}>
            <Text style={[styles.tabText, !detail && tab === t && styles.tabOn]}>{t === 'week' ? 'Week' : 'Recipes'}</Text>
          </Pressable>
        ))}
      </View>
      {sheetRecipe && week && (
        <AddToDaySheet api={api} recipe={sheetRecipe} week={week} preselectedDate={pendingDate}
          onClose={() => setSheetRecipe(null)} onAdded={onAdded} onFailed={planner.reload} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { flex: 1 },
  tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 15, color: colors.inkMuted, fontWeight: '600' },
  tabOn: { color: colors.accent },
});
