import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { Recipe } from '../catalogue';
import { MAX_FONT_SCALE, colors, rounded, spacing, type } from '../theme';

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      android_ripple={{ color: '#FFFFFF33' }}
      style={({ pressed }) => [
        styles.primary,
        disabled && styles.primaryDisabled,
        pressed && !disabled && { opacity: 0.85 },
      ]}
    >
      <Text style={styles.primaryText} maxFontSizeMultiplier={MAX_FONT_SCALE}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      android_ripple={{ color: '#0B3C8C1F' }}
      style={({ pressed }) => [styles.secondary, pressed && { opacity: 0.85 }]}
    >
      <Text style={styles.secondaryText} maxFontSizeMultiplier={MAX_FONT_SCALE}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Success and error messages: icon, bold first sentence, rest in regular weight. */
export function Message({ kind, text }: { kind: 'success' | 'error'; text: string }) {
  const firstStop = text.indexOf('. ');
  const lead = firstStop === -1 ? text : text.slice(0, firstStop + 1);
  const rest = firstStop === -1 ? '' : text.slice(firstStop + 1);
  const isError = kind === 'error';
  return (
    <View
      style={[styles.message, isError ? styles.messageError : styles.messageSuccess]}
      accessibilityRole={isError ? 'alert' : undefined}
      accessibilityLiveRegion={isError ? 'assertive' : 'polite'}
    >
      <Ionicons
        name={isError ? 'warning' : 'checkmark-circle'}
        size={20}
        color={isError ? colors.errorInk : colors.tealDeep}
      />
      <Text style={[styles.messageText, { color: isError ? colors.errorInk : colors.tealDeep }]}>
        <Text style={styles.bold}>{lead}</Text>
        {rest}
      </Text>
    </View>
  );
}

/**
 * The photo-fallback tile (REQ-19): category and recipe name on a quiet tile.
 * No photo files exist yet (OQ-6), so every recipe shows this tile.
 */
export function RecipeTile({ recipe, height }: { recipe: Recipe; height: number }) {
  return (
    <View
      style={[styles.tile, { height }]}
      accessible
      accessibilityLabel={recipe.name}
      accessibilityRole="image"
    >
      <Text style={styles.tileCategory}>{recipe.category.toUpperCase()}</Text>
      <Text style={styles.tileName} numberOfLines={3}>
        {recipe.name}
      </Text>
    </View>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.sectionLabel}>{children.toUpperCase()}</Text>;
}

const styles = StyleSheet.create({
  primary: {
    minHeight: spacing.tapMin,
    borderRadius: rounded.md,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  primaryDisabled: { backgroundColor: colors.navyDisabled },
  primaryText: { ...type.title, color: colors.surface },
  secondary: {
    minHeight: spacing.tapMin,
    borderRadius: rounded.md,
    borderWidth: 2,
    borderColor: colors.navy,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  secondaryText: { ...type.title, color: colors.navy },
  message: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[2],
    padding: spacing[3],
    borderRadius: rounded.md,
  },
  messageError: { backgroundColor: colors.errorTint },
  messageSuccess: { backgroundColor: colors.tealTint },
  messageText: { ...type.body, flex: 1 },
  bold: { fontWeight: '700' },
  tile: {
    backgroundColor: colors.photoFallback,
    borderRadius: rounded.sm,
    padding: spacing[3],
    justifyContent: 'flex-end',
  },
  tileCategory: { ...type.eyebrow, color: colors.inkMuted },
  tileName: { ...type.title, color: colors.ink, marginTop: spacing[1] },
  sectionLabel: { ...type.eyebrow, color: colors.tealDeep, marginTop: spacing[5], marginBottom: spacing[2] },
});
