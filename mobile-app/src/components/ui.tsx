import React, { useState } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { photoFor } from "../photos/photos";
import { colors, rounded, spacing, type } from "../theme/theme";

export function Message({ kind, text }: { kind: "success" | "error"; text: string }) {
  const isError = kind === "error";
  const [lead, ...rest] = text.split(". ");
  return (
    <View
      accessibilityRole={isError ? "alert" : undefined}
      accessibilityLiveRegion={isError ? "assertive" : "polite"}
      style={[styles.message, isError ? styles.messageError : styles.messageSuccess]}
    >
      <Ionicons
        name={isError ? "warning" : "checkmark-circle"}
        size={20}
        color={isError ? colors.errorInk : colors.tealDeep}
      />
      <Text style={[styles.messageText, { color: isError ? colors.errorInk : colors.tealDeep }]}>
        <Text style={styles.bold}>{rest.length ? `${lead}. ` : text}</Text>
        {rest.join(". ")}
      </Text>
    </View>
  );
}

export function PrimaryButton(props: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityState={{ disabled: !!props.disabled }}
      disabled={props.disabled}
      onPress={props.onPress}
      android_ripple={{ color: "#FFFFFF33" }}
      style={({ pressed }) => [
        styles.primary,
        props.disabled && { backgroundColor: colors.navyDisabled },
        pressed && Platform.OS === "ios" && { opacity: 0.85 },
      ]}
    >
      <Text style={styles.primaryText} maxFontSizeMultiplier={1.3}>
        {props.label}
      </Text>
    </Pressable>
  );
}

export function SecondaryButton(props: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      android_ripple={{ color: "#0B3C8C1F" }}
      style={({ pressed }) => [styles.secondary, pressed && Platform.OS === "ios" && { opacity: 0.85 }]}
    >
      <Text style={styles.secondaryText} maxFontSizeMultiplier={1.3}>
        {props.label}
      </Text>
    </Pressable>
  );
}

/** Recipe photo, or the photo-fallback tile with category and name (REQ-19). Layout never shifts. */
export function RecipePhoto(props: {
  recipeId: string;
  name: string;
  category: string;
  height: number;
  width?: number;
}) {
  const [failed, setFailed] = useState(false);
  const source = photoFor(props.recipeId);
  const frame = { height: props.height, width: props.width ?? ("100%" as const) };
  if (!source || failed) {
    return (
      <View
        testID="photo-fallback"
        accessibilityLabel={`${props.name}, ${props.category}`}
        style={[styles.fallback, frame]}
      >
        <Text style={styles.fallbackCategory} numberOfLines={1}>
          {props.category.toUpperCase()}
        </Text>
        {props.height >= 100 ? (
          <Text style={styles.fallbackName} numberOfLines={3}>
            {props.name}
          </Text>
        ) : null}
      </View>
    );
  }
  return (
    <Image
      accessibilityLabel={props.name}
      source={source}
      resizeMode="cover"
      style={frame}
      onError={() => setFailed(true)}
    />
  );
}

export function Eyebrow({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" style={styles.eyebrow}>
      {children.toUpperCase()}
    </Text>
  );
}

const styles = StyleSheet.create({
  message: { flexDirection: "row", alignItems: "flex-start", gap: spacing[2], padding: spacing[3], borderRadius: rounded.md },
  messageError: { backgroundColor: colors.errorTint },
  messageSuccess: { backgroundColor: colors.tealTint },
  messageText: { flex: 1, ...type.body },
  bold: { fontWeight: "700" },
  primary: {
    minHeight: spacing.tapMin, borderRadius: rounded.md, backgroundColor: colors.navy,
    alignItems: "center", justifyContent: "center", paddingHorizontal: spacing[4],
  },
  primaryText: { color: colors.surface, ...type.title },
  secondary: {
    minHeight: spacing.tapMin, borderRadius: rounded.md, borderWidth: 2, borderColor: colors.navy,
    backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing[4],
  },
  secondaryText: { color: colors.navy, ...type.title },
  fallback: { backgroundColor: colors.photoFallback, justifyContent: "flex-end", padding: spacing[3], gap: spacing[1] },
  fallbackCategory: { color: colors.inkMuted, ...type.eyebrow },
  fallbackName: { color: colors.ink, ...type.title },
  eyebrow: { color: colors.tealDeep, ...type.eyebrow, marginTop: spacing[4], marginBottom: spacing[2] },
});
