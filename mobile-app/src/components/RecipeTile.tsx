import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { categoryColors, colors } from '../theme';

export function RecipeTile({ category }: { category: string }) {
  return (
    <View style={[styles.tile, { backgroundColor: categoryColors[category] ?? colors.line }]}>
      <Text style={styles.initial}>{category.charAt(0)}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  tile: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  initial: { fontSize: 20, fontWeight: '700', color: colors.ink },
});
