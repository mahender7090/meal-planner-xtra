import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, TAP } from './theme';
import { dayOfMonth, longLabel, tileLabel } from './dates';
import type { Message } from './messages';
import type { PlannedMeal } from './api';

export function Banner({ message, testID }: { message: Message; testID?: string }) {
  const warn = message.tone === 'warn';
  return (
    <View testID={testID} accessibilityRole="alert" style={[s.banner, { backgroundColor: warn ? colors.warnBg : colors.errBg, borderLeftColor: warn ? colors.warnEdge : colors.errEdge }]}>
      <Text style={{ color: warn ? colors.warnInk : colors.errInk, fontSize: 15, fontWeight: '500' }}>{message.text}</Text>
    </View>
  );
}

export function Button({ label, onPress, kind = 'primary', testID, disabled }: { label: string; onPress: () => void; kind?: 'primary' | 'quiet'; testID?: string; disabled?: boolean }) {
  const primary = kind === 'primary';
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} onPress={disabled ? undefined : onPress}
      style={[s.button, { backgroundColor: primary ? colors.primary : colors.base }]}>
      <Text style={{ color: primary ? colors.primaryInk : colors.ink, fontWeight: primary ? '700' : '600', fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
}

export function DayTile({ date, selected, today, count, onPress }: { date: string; selected: boolean; today: boolean; count: number; onPress: () => void }) {
  return (
    <Pressable testID={`tile-${date}`} accessibilityRole="tab" accessibilityState={{ selected }} onPress={onPress}
      accessibilityLabel={`${longLabel(date)}${today ? ', today' : ''}, ${count ? `${count} planned` : 'nothing planned'}`}
      style={[s.tile, selected && { backgroundColor: colors.tint }]}>
      <Text style={{ color: selected ? colors.primary : colors.muted, fontSize: 14, fontWeight: selected ? '700' : '400' }}>{tileLabel(date)}</Text>
      <Text style={{ color: selected ? colors.primary : colors.ink, fontSize: 21, fontWeight: selected ? '700' : '500', textDecorationLine: today ? 'underline' : 'none' }}>{dayOfMonth(date)}</Text>
      <View style={[s.dot, count > 0 && { backgroundColor: colors.primary }]} />
    </Pressable>
  );
}

export function MealCard({ meal, onPress }: { meal: PlannedMeal; onPress: () => void }) {
  return (
    <Pressable testID={`meal-${meal.id}`} accessibilityRole="button" accessibilityHint="Opens the recipe" onPress={onPress} style={s.card}>
      <Text style={s.mealName}>{meal.recipeFound ? meal.recipeName : 'Recipe not found'}</Text>
    </Pressable>
  );
}

export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close" />
      <View style={s.sheet} accessibilityViewIsModal>{children}</View>
    </Modal>
  );
}

export const s = StyleSheet.create({
  banner: { borderLeftWidth: 6, borderRadius: radius.sm, paddingVertical: 12, paddingHorizontal: 14 },
  button: { minHeight: 54, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  tile: { flex: 1, minHeight: 84, borderRadius: radius.md, alignItems: 'center', paddingTop: 12, gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'transparent', marginTop: 2 },
  mealName: { color: colors.ink, fontWeight: '600', fontSize: 16 },
  card: { backgroundColor: colors.base, borderRadius: radius.sm + 2, padding: 14, minHeight: TAP, marginBottom: 8, gap: 4 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.raised, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, padding: 20, paddingBottom: 32, gap: 14, maxHeight: '90%' },
});
