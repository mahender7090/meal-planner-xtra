import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.box}>
      <Text style={styles.text}>⚠ {message}</Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={styles.btn}>
        <Text style={styles.btnText}>Retry</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  box: { padding: 24, alignItems: 'center' },
  text: { color: colors.danger, fontSize: 16, marginBottom: 12, textAlign: 'center' },
  btn: { minHeight: 48, minWidth: 96, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  btnText: { color: colors.onAccent, fontWeight: '700', fontSize: 16 },
});
