import React from "react";
import { ActivityIndicator, Modal, Platform, Pressable, StatusBar, StyleSheet, Text, View } from "react-native";
import { dayNumber, fullDay, weekdayShort } from "../strings";
import { Icon } from "./Icon";
import { colors, MIN_TAP, radius, spacing } from "./theme";

// Measurements follow mockups/plan-my-week-screens.html.

const TOP_INSET = Platform.OS === "ios" ? 54 : (StatusBar.currentHeight ?? 24);

/**
 * White top bar, 56 high: back arrow, then the bold title. With `onBack` the arrow is a button.
 * Without it the arrow is drawn but inert: the week view is the root and the host app owns "leave".
 */
export function TopBar({ title, onBack, backLabel }: { title: string; onBack?: () => void; backLabel: string }) {
  return (
    <View style={[styles.topBar, { paddingTop: TOP_INSET }]}>
      <View style={styles.topBarRow}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={`${backLabel}, button`}
            hitSlop={10}
            style={styles.backButton}
          >
            <Icon name="back" color={colors.inkPrimary} />
          </Pressable>
        ) : (
          <View style={styles.backButton} accessible={false} importantForAccessibility="no-hide-descendants">
            <Icon name="back" color={colors.inkPrimary} />
          </View>
        )}
        <Text style={styles.topBarTitle} accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
      </View>
    </View>
  );
}

/** The catalogue holds no images, so the mint placeholder tile with the fork-and-knife icon always shows. */
export function RecipeImage({ size }: { size: number }) {
  return (
    <View
      style={[styles.imageTile, { width: size, height: size }]}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Icon name="fork" color={colors.accentText} size={size === 48 ? 24 : 28} strokeWidth={1.6} />
    </View>
  );
}

export function Banner({ text }: { text: string }) {
  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Icon name="warn" color={colors.error} size={20} />
      <Text style={styles.bannerText}>{text}</Text>
    </View>
  );
}

export function Toast({ text, bottom = 20 }: { text: string; bottom?: number }) {
  return (
    <View style={[styles.toast, { bottom }]} accessibilityLiveRegion="polite" pointerEvents="none">
      <Text style={styles.toastText}>{text}</Text>
    </View>
  );
}

export function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}, button`} style={styles.textButton}>
      <Text style={styles.textButtonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topBar: {
    backgroundColor: colors.surfaceRaised,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderHairline,
  },
  topBarRow: { height: 56, flexDirection: "row", alignItems: "center", gap: spacing.s3, paddingHorizontal: spacing.s4 },
  topBarTitle: { flex: 1, fontSize: 20, fontWeight: "700", letterSpacing: -0.2, color: colors.inkPrimary },
  backButton: { width: 24, height: 24, alignItems: "center", justifyContent: "center" },
  imageTile: {
    backgroundColor: colors.accentTint,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.s2,
    backgroundColor: colors.errorTint,
    borderRadius: radius.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.s3,
    marginHorizontal: spacing.s4,
    marginTop: spacing.s3,
  },
  bannerText: { flex: 1, color: colors.error, fontSize: 14, fontWeight: "600", lineHeight: 19 },
  toast: {
    position: "absolute",
    left: spacing.s4,
    right: spacing.s4,
    bottom: 20,
    backgroundColor: colors.inkPrimary,
    borderRadius: radius.md,
    paddingVertical: spacing.s3,
    paddingHorizontal: spacing.s4,
  },
  toastText: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
  textButton: { minHeight: MIN_TAP, justifyContent: "center", paddingHorizontal: spacing.s2 },
  textButtonLabel: { color: colors.accentText, fontSize: 16, fontWeight: "700" },
});

// ---------------------------------------------------------------------------------------------
// Overlay, day chips and primary button (mockups: .sheet, .dialog, .dchips, .btn)
// ---------------------------------------------------------------------------------------------

/**
 * One modal for a sheet or a dialog. A single Modal can switch between a bottom sheet and a centered
 * dialog, so a flow such as move -> "Already planned" never has to open a second modal on top of the first.
 * Tapping the scrim or pressing Back calls `onDismiss`.
 */
export function Overlay({
  visible,
  onDismiss,
  placement,
  children,
}: {
  visible: boolean;
  onDismiss: () => void;
  placement: "bottom" | "center";
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss} statusBarTranslucent>
      <View style={placement === "bottom" ? overlayStyles.bottom : overlayStyles.center}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onDismiss}
          testID="overlay-scrim"
          accessibilityLabel="Close"
          accessibilityRole="button"
        >
          <View style={overlayStyles.scrim} />
        </Pressable>
        <View style={placement === "bottom" ? overlayStyles.sheet : overlayStyles.dialog}>
          {placement === "bottom" ? <View style={overlayStyles.grab} /> : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  busy,
  tone = "accent",
  height = 52,
  testID,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  tone?: "accent" | "danger";
  height?: number;
  testID?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityLabel={`${label}, button`}
      accessibilityState={{ disabled: !!disabled, busy: !!busy }}
      testID={testID}
      style={[
        buttonStyles.primary,
        { height, backgroundColor: tone === "danger" ? colors.error : colors.accent },
        (disabled || busy) && { opacity: 0.55 },
      ]}
    >
      {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={[buttonStyles.primaryText, height < 52 && { fontSize: 16 }]}>{label}</Text>}
    </Pressable>
  );
}

export function GhostButton({ label, onPress, testID }: { label: string; onPress: () => void; testID?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, button`}
      testID={testID}
      style={[buttonStyles.primary, buttonStyles.ghost, { height: 48 }]}
    >
      <Text style={[buttonStyles.ghostText]}>{label}</Text>
    </Pressable>
  );
}

/** The dialog used for "Already planned" (S-3) and for removing a meal (S-7). */
export function Dialog({
  visible,
  title,
  boldPart,
  text,
  cancelLabel,
  confirmLabel,
  confirmTone = "accent",
  onCancel,
  onConfirm,
  banner,
  busy,
}: {
  visible: boolean;
  title: string;
  boldPart?: string;
  text: string;
  cancelLabel: string;
  confirmLabel: string;
  confirmTone?: "accent" | "danger";
  onCancel: () => void;
  onConfirm: () => void;
  banner?: string | null;
  busy?: boolean;
}) {
  return (
    <Overlay visible={visible} onDismiss={onCancel} placement="center">
      <DialogBody
        title={title}
        boldPart={boldPart}
        text={text}
        cancelLabel={cancelLabel}
        confirmLabel={confirmLabel}
        confirmTone={confirmTone}
        onCancel={onCancel}
        onConfirm={onConfirm}
        banner={banner}
        busy={busy}
      />
    </Overlay>
  );
}

export function DialogBody({
  title,
  boldPart,
  text,
  cancelLabel,
  confirmLabel,
  confirmTone = "accent",
  onCancel,
  onConfirm,
  banner,
  busy,
}: {
  title: string;
  boldPart?: string;
  text: string;
  cancelLabel: string;
  confirmLabel: string;
  confirmTone?: "accent" | "danger";
  onCancel: () => void;
  onConfirm: () => void;
  banner?: string | null;
  busy?: boolean;
}) {
  return (
    <View accessibilityViewIsModal>
      <Text style={overlayStyles.dialogTitle} accessibilityRole="header">
        {title}
      </Text>
      <Text style={overlayStyles.dialogText}>
        {boldPart ? <Text style={overlayStyles.dialogBold}>{boldPart}</Text> : null}
        {text}
      </Text>
      {banner ? (
        <View style={{ marginHorizontal: -spacing.s4, marginBottom: spacing.s3 }}>
          <Banner text={banner} />
        </View>
      ) : null}
      <View style={overlayStyles.twoButtons}>
        <View style={{ flex: 1 }}>
          <GhostButton label={cancelLabel} onPress={onCancel} testID="dialog-cancel" />
        </View>
        <View style={{ flex: 1 }}>
          <PrimaryButton label={confirmLabel} onPress={onConfirm} tone={confirmTone} height={48} busy={busy} testID="dialog-confirm" />
        </View>
      </View>
    </View>
  );
}

/** Seven chips for the shown week: "Mo 4" ... "Su 10". A dot marks days that already hold the recipe. */
export function DayChips({
  days,
  selected,
  dimmed = [],
  planned = [],
  onSelect,
}: {
  days: string[];
  selected: string | null;
  dimmed?: string[];
  planned?: string[];
  onSelect: (date: string) => void;
}) {
  return (
    <View style={chipStyles.row}>
      {days.map((date) => {
        const isSelected = date === selected;
        const isDimmed = dimmed.includes(date);
        const isPlanned = planned.includes(date);
        return (
          <Pressable
            key={date}
            onPress={() => onSelect(date)}
            disabled={isDimmed}
            testID={`day-chip-${date}`}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected, disabled: isDimmed }}
            accessibilityLabel={`${fullDay(date)}${isPlanned ? ", already planned" : ""}${isSelected ? ", selected" : ""}`}
            style={[chipStyles.chip, isSelected && chipStyles.chipOn, isDimmed && { opacity: 0.5 }]}
          >
            <Text style={[chipStyles.small, isSelected && chipStyles.smallOn]}>{weekdayShort(date)}</Text>
            <Text style={[chipStyles.number, isSelected && chipStyles.numberOn]}>{dayNumber(date)}</Text>
            <View style={[chipStyles.dot, isPlanned && chipStyles.dotOn]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const overlayStyles = StyleSheet.create({
  bottom: { flex: 1, justifyContent: "flex-end" },
  center: { flex: 1, justifyContent: "center", paddingHorizontal: 24 },
  scrim: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surfaceRaised,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingTop: spacing.s2,
    paddingHorizontal: spacing.s4,
    paddingBottom: 34,
  },
  grab: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderHairline, alignSelf: "center", marginBottom: spacing.s3 },
  dialog: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    paddingTop: 20,
    paddingHorizontal: spacing.s4,
    paddingBottom: spacing.s4,
  },
  dialogTitle: { fontSize: 18, fontWeight: "700", color: colors.inkPrimary, marginBottom: spacing.s2 },
  dialogText: { fontSize: 15, lineHeight: 22, color: colors.inkSecondary, marginBottom: spacing.s4 },
  dialogBold: { fontWeight: "700", color: colors.inkPrimary },
  twoButtons: { flexDirection: "row", gap: spacing.s3 },
});

const buttonStyles = StyleSheet.create({
  primary: { borderRadius: radius.md, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: spacing.s2 },
  primaryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 17 },
  ghost: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.borderHairline },
  ghostText: { color: colors.accentText, fontWeight: "700", fontSize: 16 },
});

const chipStyles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.s1, marginBottom: spacing.s4 },
  chip: { flex: 1, alignItems: "center", paddingVertical: spacing.s2, borderRadius: radius.md },
  chipOn: { backgroundColor: colors.accentTint },
  small: { fontSize: 12, color: colors.inkSecondary },
  smallOn: { color: colors.accentText },
  number: { fontSize: 17, fontWeight: "700", color: colors.inkPrimary, marginTop: 2 },
  numberOn: { color: colors.accentText, fontWeight: "800" },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 4 },
  dotOn: { backgroundColor: colors.accent },
});
