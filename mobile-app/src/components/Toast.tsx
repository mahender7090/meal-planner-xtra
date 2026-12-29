import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export function Toast({ message }: { message: string }) {
  return (
    <View style={styles.toast} accessibilityLiveRegion="polite" accessibilityRole="alert">
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  toast: { position: 'absolute', left: 16, right: 16, bottom: 96, backgroundColor: colors.ink, borderRadius: 16, padding: 14 },
  text: { color: colors.onAccent, fontSize: 15, fontWeight: '600' },
});
