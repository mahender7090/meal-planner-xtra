import React, { useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePlan } from '../app/plan-context';
import type { AddMealProps } from '../app/navigation';
import { getRecipe, listRecipes } from '../catalogue';
import { weekDates } from '../domain/dates';
import { dayShort, messages, strings } from '../strings/en';
import { MAX_FONT_SCALE, colors, rounded, spacing, type } from '../theme';
import { Message, PrimaryButton, SecondaryButton } from '../ui/components';

export function AddMealScreen({ navigation, route }: AddMealProps) {
  const { openWeek, date: initialDate, recipeId: initialRecipe } = route.params;
  const { controller } = usePlan();
  const insets = useSafeAreaInsets();

  const [date, setDate] = useState(initialDate);
  const [recipeId, setRecipeId] = useState<string | null>(initialRecipe ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pressed = useRef(false); // survives until the save ends, even before a re-render

  const recipes = listRecipes();
  const days = weekDates(openWeek);

  const save = async () => {
    // Save is a single-submit action (REQ-11): disabled from the first press.
    if (pressed.current || !recipeId) return;
    pressed.current = true;
    setSubmitting(true);
    setError(null);

    const result = await controller.saveMeal({ openWeek, date, recipeId });
    const recipeName = getRecipe(recipeId)?.name ?? '';

    if (result.ok) {
      navigation.navigate('Week', {
        focusDate: date,
        notice: messages.saved(recipeName, date),
        highlightMealId: result.meal.id,
        nonce: Date.now(),
      });
      return; // This screen is leaving; leave Save disabled.
    }

    const text = messages.failure(result.reason, { recipe: recipeName, date, openWeek });
    if (text) setError(text);
    pressed.current = false;
    setSubmitting(false);
  };

  const saveDisabled = !recipeId || submitting;

  return (
    <View style={styles.screen}>
      {recipes.length === 0 ? (
        <View style={styles.unavailable}>
          <Message kind="error" text={strings.recipesUnavailable} />
          <SecondaryButton label={strings.tryAgain} onPress={() => navigation.replace('AddMeal', route.params)} />
        </View>
      ) : (
        <FlatList
          data={recipes}
          initialNumToRender={recipes.length}
          keyExtractor={(r) => r.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={{ gap: spacing[2] }}>
              {error && <Message kind="error" text={error} />}
              <Text style={styles.heading}>{strings.dayHeading}</Text>
              <View style={styles.chips}>
                {days.map((d) => {
                  const on = d === date;
                  return (
                    <Pressable
                      key={d}
                      accessibilityRole="radio"
                      accessibilityLabel={`Plan for ${dayShort(d)} ${Number(d.slice(8))}`}
                      accessibilityState={{ selected: on }}
                      onPress={() => {
                        setDate(d);
                        setError(null);
                      }}
                      style={[styles.chip, on && styles.chipSelected]}
                    >
                      <Text
                        style={[styles.chipText, on && styles.chipTextSelected]}
                        maxFontSizeMultiplier={MAX_FONT_SCALE}
                      >
                        {dayShort(d)} {Number(d.slice(8))}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={[styles.heading, { marginTop: spacing[3] }]}>{strings.recipeHeading}</Text>
            </View>
          }
          renderItem={({ item }) => {
            const on = item.id === recipeId;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityLabel={`${item.name}, ${item.category}, ${item.yield}`}
                accessibilityState={{ selected: on }}
                onPress={() => {
                  setRecipeId(item.id);
                  setError(null);
                }}
                android_ripple={{ color: '#0B3C8C1F' }}
                style={[styles.row, on && styles.rowSelected]}
              >
                <View style={styles.thumb}>
                  <Text style={styles.thumbText}>{item.category.slice(0, 1)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowName}>{item.name}</Text>
                  <Text style={styles.rowMeta}>
                    {item.category} · {item.yield}
                  </Text>
                </View>
                {on && <Ionicons name="checkmark-circle" size={24} color={colors.tealDeep} />}
              </Pressable>
            );
          }}
        />
      )}

      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing[3]) }]}>
        <PrimaryButton
          label={recipeId ? strings.saveTo(date) : strings.saveDisabled}
          disabled={saveDisabled}
          onPress={save}
        />
        <SecondaryButton label={strings.cancel} onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  list: { padding: spacing[4], gap: spacing[2] },
  unavailable: { padding: spacing[4], gap: spacing[3] },
  heading: { ...type.eyebrow, color: colors.tealDeep, textTransform: 'uppercase' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  chip: {
    minHeight: spacing.tapMin,
    minWidth: spacing.tapMin,
    paddingHorizontal: spacing[3],
    borderRadius: rounded.full,
    borderWidth: 2,
    borderColor: colors.hairline,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { ...type.title, color: colors.ink },
  chipTextSelected: { color: colors.surface },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[2],
    borderRadius: rounded.lg,
    borderWidth: 2,
    borderColor: colors.hairline,
    backgroundColor: colors.surface,
  },
  rowSelected: { backgroundColor: colors.tealTint, borderColor: colors.teal },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: rounded.sm,
    backgroundColor: colors.photoFallback,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbText: { ...type.title, color: colors.inkMuted },
  rowName: { ...type.title, color: colors.ink },
  rowMeta: { ...type.meta, color: colors.inkMuted, marginTop: 2 },
  bar: {
    backgroundColor: colors.canvas,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
    gap: spacing[2],
  },
});
