import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { IsoDate, PlannedMeal, Planner, RecipeCatalogue, Week } from "../domain/types";
import { dateOutsideWeek, duplicateTail, moveSubtitle, removeText, strings } from "../strings";
import { Banner, DayChips, DialogBody, Overlay, PrimaryButton, TextButton } from "./components";
import { Icon, IconName } from "./Icon";
import { colors, spacing } from "./theme";

interface Props {
  meal: PlannedMeal;
  week: Week;
  catalogue: RecipeCatalogue;
  planner: Planner;
  onClose: () => void;
  onView: (meal: PlannedMeal) => void;
  /** Called after a move or removal was saved, so the week view can read the plan again. */
  onChanged: () => void;
}

type Step = "actions" | "move" | "confirm-move" | "remove";

/**
 * S-5 meal actions sheet, S-6 move sheet, S-3 repeat dialog (for a move onto the same recipe) and S-7 remove dialog.
 * One modal switches between them, so no modal is ever opened on top of another.
 */
export function MealActions({ meal, week, catalogue, planner, onClose, onView, onChanged }: Props) {
  const [step, setStep] = useState<Step>("actions");
  const [target, setTarget] = useState<IsoDate | null>(null);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const name = catalogue.get(meal.recipeId)?.name ?? "Recipe not available";

  async function move(confirmDuplicate: boolean) {
    if (!target || busy) return;
    setBusy(true);
    setBanner(null);
    const result = await planner.move(week, meal.id, target, confirmDuplicate ? { confirmDuplicate: true } : undefined);
    setBusy(false);
    if (result.ok) {
      onChanged();
      onClose();
    } else if (result.reason === "duplicate") {
      setStep("confirm-move"); // the S-3 question, before anything moves
    } else {
      // The meal stays on its original date (INV-3).
      setStep("move");
      setBanner(result.reason === "date-outside-week" ? dateOutsideWeek(week) : strings.changeFailed);
    }
  }

  async function remove() {
    if (busy) return;
    setBusy(true);
    setBanner(null);
    const result = await planner.remove(meal.id);
    setBusy(false);
    if (result.ok) {
      onChanged();
      onClose();
    } else {
      setBanner(strings.changeFailed); // the meal is still there
    }
  }

  const dismiss =
    step === "confirm-move"
      ? () => setStep("move") // Back or a tap outside acts as Cancel: the meal keeps its date
      : onClose;

  return (
    <Overlay visible onDismiss={dismiss} placement={step === "confirm-move" || step === "remove" ? "center" : "bottom"}>
      {step === "actions" ? (
        <View accessibilityViewIsModal>
          <Text style={styles.sheetTitle}>{name}</Text>
          <ActionRow icon="eye" label={strings.viewRecipe} testID="action-view" onPress={() => onView(meal)} />
          <ActionRow icon="move" label={strings.moveToAnotherDay} testID="action-move" onPress={() => setStep("move")} />
          <ActionRow
            icon="bin"
            label={strings.removeFromPlan}
            danger
            testID="action-remove"
            onPress={() => {
              setBanner(null);
              setStep("remove");
            }}
          />
        </View>
      ) : null}

      {step === "move" ? (
        <View accessibilityViewIsModal>
          <Text style={styles.sheetTitle}>{strings.moveToAnotherDay}</Text>
          <Text style={styles.sub}>{moveSubtitle(name, meal.date)}</Text>
          <DayChips days={week.days} selected={target} dimmed={[meal.date]} onSelect={setTarget} />
          {banner ? (
            <View style={{ marginHorizontal: -spacing.s4, marginTop: -spacing.s2, marginBottom: spacing.s3 }}>
              <Banner text={banner} />
            </View>
          ) : null}
          <PrimaryButton label={strings.moveHere} onPress={() => move(false)} disabled={!target} busy={busy} testID="move-here" />
          <View style={styles.cancel}>
            <TextButton label={strings.cancel} onPress={onClose} />
          </View>
        </View>
      ) : null}

      {step === "confirm-move" && target ? (
        <DialogBody
          title={strings.alreadyPlannedTitle}
          boldPart={name}
          text={duplicateTail(target)}
          cancelLabel={strings.cancel}
          confirmLabel={strings.addAgain}
          onCancel={() => setStep("move")}
          onConfirm={() => move(true)}
          busy={busy}
        />
      ) : null}

      {step === "remove" ? (
        <DialogBody
          title={strings.removeTitle}
          boldPart={name}
          text={removeText(meal.date)}
          cancelLabel={strings.cancel}
          confirmLabel={strings.remove}
          confirmTone="danger"
          onCancel={onClose}
          onConfirm={remove}
          banner={banner}
          busy={busy}
        />
      ) : null}
    </Overlay>
  );
}

function ActionRow({
  icon,
  label,
  danger,
  onPress,
  testID,
}: {
  icon: IconName;
  label: string;
  danger?: boolean;
  onPress: () => void;
  testID: string;
}) {
  const color = danger ? colors.error : colors.inkPrimary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, button`}
      testID={testID}
      style={styles.action}
    >
      <Icon name={icon} color={color} />
      <Text style={[styles.actionText, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sheetTitle: { fontSize: 18, fontWeight: "700", color: colors.inkPrimary, marginBottom: 2 },
  sub: { fontSize: 14, color: colors.inkSecondary, marginBottom: spacing.s3 },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.s3,
    height: 52,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderHairline,
  },
  actionText: { fontSize: 16, fontWeight: "600" },
  cancel: { alignItems: "center", marginTop: spacing.s1 },
});
