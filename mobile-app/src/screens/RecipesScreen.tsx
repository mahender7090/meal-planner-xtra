import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Api } from '../api';
import { ErrorState } from '../components/ErrorState';
import { RecipeTile } from '../components/RecipeTile';
import { longDay } from '../dates';
import { colors } from '../theme';
import type { RecipeSummary } from '../types';

const CATEGORIES = ['All', 'Hapje', 'Voorgerecht', 'Hoofdgerecht', 'Dessert'];

interface Props {
  api: Api;
  preselectedDate: string | null;
  onChoose: (recipe: RecipeSummary) => void;
  onView: (recipe: RecipeSummary) => void;
}

export function RecipesScreen({ api, preselectedDate, onChoose, onView }: Props) {
  const [recipes, setRecipes] = useState<RecipeSummary[] | null>(null);
  const [error, setError] = useState(false);
  const [category, setCategory] = useState('All');

  const load = useCallback(() => {
    setError(false);
    api.recipes().then(setRecipes, () => setError(true));
  }, [api]);
  useEffect(load, [load]);

  const shown = recipes?.filter(r => category === 'All' || r.category === category) ?? [];
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Recipes</Text>
      {preselectedDate && <Text style={styles.sub}>Adding to {longDay(preselectedDate)}</Text>}
      <View style={styles.chips}>
        {CATEGORIES.map(c => (
          <Pressable key={c} accessibilityRole="button" accessibilityState={{ selected: c === category }}
            onPress={() => setCategory(c)} style={[styles.chip, c === category && styles.chipOn]}>
            <Text style={[styles.chipText, c === category && styles.chipTextOn]}>{c}</Text>
          </Pressable>
        ))}
      </View>
      {error ? (
        <ErrorState message="Recipes couldn't be loaded" onRetry={load} />
      ) : !recipes ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <FlatList data={shown} keyExtractor={r => r.id} contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}, ${item.category}, ${item.yield}. Add to a day`}
                onPress={() => onChoose(item)} style={styles.main}>
                <RecipeTile category={item.category} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.caption}>{item.category} · {item.yield}</Text>
                </View>
              </Pressable>
              <Pressable accessibilityRole="link" accessibilityLabel={`View recipe ${item.name}`} onPress={() => onView(item)} style={styles.view}>
                <Text style={styles.viewText}>View recipe</Text>
              </Pressable>
            </View>
          )} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 16 },
  title: { fontSize: 22, fontWeight: '700', color: colors.ink, paddingVertical: 12 },
  sub: { color: colors.accent, fontWeight: '600', marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  chip: { minHeight: 48, paddingHorizontal: 16, borderRadius: 24, justifyContent: 'center', backgroundColor: colors.surface, marginRight: 8, marginBottom: 4 },
  chipOn: { backgroundColor: colors.accent },
  chipText: { color: colors.ink, fontSize: 14 },
  chipTextOn: { color: colors.onAccent, fontWeight: '700' },
  row: { backgroundColor: colors.surface, borderRadius: 16, marginBottom: 8, paddingRight: 8, flexDirection: 'row', alignItems: 'center' },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 12, minHeight: 48 },
  name: { fontSize: 15, fontWeight: '600', color: colors.ink },
  caption: { fontSize: 12, color: colors.inkMuted },
  view: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
  viewText: { color: colors.accent, fontWeight: '600', fontSize: 13 },
});
