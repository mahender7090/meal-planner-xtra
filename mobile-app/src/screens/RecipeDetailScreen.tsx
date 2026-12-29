import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Api } from '../api';
import { ErrorState } from '../components/ErrorState';
import { longDay } from '../dates';
import { colors } from '../theme';
import type { Recipe } from '../types';

interface Props {
  api: Api;
  recipeId: string;
  plannedDate?: string; // set when opened from a planned meal
  onBack: () => void;
  onAddToDay?: (recipe: Recipe) => void;
}

export function RecipeDetailScreen({ api, recipeId, plannedDate, onBack, onAddToDay }: Props) {
  const [recipe, setRecipe] = useState<Recipe | null | undefined>(undefined); // undefined = loading, null = unavailable
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setError(false);
    setRecipe(undefined);
    api.recipe(recipeId).then(setRecipe, () => setError(true));
  }, [api, recipeId]);
  useEffect(load, [load]);

  return (
    <View style={styles.screen}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>
      {error ? (
        <ErrorState message="Couldn't load this recipe. Try again" onRetry={load} />
      ) : recipe === undefined ? (
        <ActivityIndicator color={colors.accent} />
      ) : recipe === null ? (
        <Text style={styles.unavailable}>This recipe isn't available</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.title}>{recipe.name}</Text>
          <Text style={styles.caption}>{recipe.category} · {recipe.yield}</Text>
          {plannedDate && <Text style={styles.dateChip} testID="planned-date-chip">Planned for {longDay(plannedDate)}</Text>}
          <Text style={styles.h}>Ingredients</Text>
          {recipe.ingredients.map((i, n) => <Text key={n} style={styles.text}>• {i}</Text>)}
          <Text style={styles.h}>Steps</Text>
          {recipe.steps.map((s, n) => <Text key={n} style={styles.text}>{n + 1}. {s}</Text>)}
          {onAddToDay && (
            <Pressable accessibilityRole="button" onPress={() => onAddToDay(recipe)} style={styles.add}>
              <Text style={styles.addText}>Add to day</Text>
            </Pressable>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  back: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 },
  backText: { color: colors.accent, fontSize: 17, fontWeight: '600' },
  body: { padding: 16, paddingBottom: 48 },
  title: { fontSize: 24, fontWeight: '700', color: colors.ink },
  caption: { fontSize: 12, color: colors.inkMuted, marginBottom: 16 },
  dateChip: { alignSelf: 'flex-start', backgroundColor: colors.accent, color: colors.onAccent, fontWeight: '700', fontSize: 13, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden' },
  h: { fontSize: 18, fontWeight: '700', color: colors.ink, marginTop: 16, marginBottom: 8 },
  text: { fontSize: 16, lineHeight: 24, color: colors.ink, marginBottom: 4 },
  unavailable: { padding: 24, fontSize: 16, color: colors.ink },
  add: { marginTop: 24, minHeight: 48, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  addText: { color: colors.onAccent, fontWeight: '700', fontSize: 16 },
});
