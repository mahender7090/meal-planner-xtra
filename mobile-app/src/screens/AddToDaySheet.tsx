import React, { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ApiError, type Api } from '../api';
import { longDay, weekdayName } from '../dates';
import { newIdempotencyKey } from '../idempotency';
import { colors } from '../theme';
import type { PlannedMeal, RecipeSummary, Week } from '../types';

// Business rejections come with a customer-ready message; anything else gets the generic save error.
const BUSINESS_CODES = ['RECIPE_NOT_FOUND', 'DATE_OUTSIDE_WEEK'];
const GENERIC = "Couldn't save. Your plan hasn't changed.";

interface Props {
  api: Api;
  recipe: RecipeSummary;
  week: Week;
  preselectedDate: string | null;
  onClose: () => void;
  onAdded: (meal: PlannedMeal) => void;
  onFailed: () => void; // reload the week after any failed write (AD-10)
}

export function AddToDaySheet({ api, recipe, week, preselectedDate, onClose, onAdded, onFailed }: Props) {
  const [date, setDate] = useState<string | null>(
    preselectedDate && week.days.some(d => d.date === preselectedDate) ? preselectedDate : null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // One key per Add action: reused on "Try again" for the same day, replaced when the day changes.
  const key = useRef<{ date: string; value: string } | null>(null);

  async function add() {
    if (!date || saving) return;
    if (key.current?.date !== date) key.current = { date, value: newIdempotencyKey() };
    setSaving(true);
    setError(null);
    try {
      const meal = await api.addPlannedMeal({ week: week.id, date, recipeId: recipe.id, idempotencyKey: key.current.value });
      onAdded(meal);
    } catch (e: any) {
      setSaving(false);
      setError(e instanceof ApiError && BUSINESS_CODES.includes(e.code) ? e.message : GENERIC);
      onFailed();
    }
  }

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.name}>{recipe.name}</Text>
        <Text style={styles.caption}>{recipe.category} · {recipe.yield}</Text>
        <View style={styles.chips}>
          {week.days.map(d => (
            <Pressable key={d.date} accessibilityRole="button" accessibilityLabel={longDay(d.date)}
              accessibilityState={{ selected: d.date === date }} onPress={() => { setDate(d.date); setError(null); }}
              style={[styles.chip, d.date === date && styles.chipOn]}>
              <Text style={[styles.chipText, d.date === date && styles.chipTextOn]}>{weekdayName(d.date).slice(0, 3)}</Text>
            </Pressable>
          ))}
        </View>
        {error && <Text style={styles.error} accessibilityLiveRegion="polite">⚠ {error}</Text>}
        <Pressable accessibilityRole="button" accessibilityState={{ disabled: !date || saving }}
          disabled={!date || saving} onPress={add} style={[styles.button, (!date || saving) && styles.disabled]}>
          <Text style={styles.buttonText}>
            {saving ? 'Saving…' : date ? (error ? `Try again · Add to ${weekdayName(date)}` : `Add to ${weekdayName(date)}`) : 'Choose a day'}
          </Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, paddingBottom: 32 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginBottom: 12 },
  name: { fontSize: 18, fontWeight: '700', color: colors.ink },
  caption: { fontSize: 12, color: colors.inkMuted, marginBottom: 16 },
  chips: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  chip: { minWidth: 44, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, paddingHorizontal: 6 },
  chipOn: { backgroundColor: colors.accent },
  chipText: { color: colors.ink, fontSize: 13 },
  chipTextOn: { color: colors.onAccent, fontWeight: '700' },
  error: { color: colors.danger, fontSize: 14, marginBottom: 12 },
  button: { minHeight: 48, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.5 },
  buttonText: { color: colors.onAccent, fontWeight: '700', fontSize: 16 },
});
