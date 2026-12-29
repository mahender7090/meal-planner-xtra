import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { movePlannedMeal, slotLabel, type PlannedMeal, type Slot, type Week } from "../api";
import { DayStrip } from "../components/DayStrip";
import { SlotGrid } from "../components/SlotGrid";
import { Back, Button, Sheet } from "../components/ui";
import { longDate, weekdayName } from "../dates";
import { CHANGE_FAILED } from "../messages";
import { s } from "../theme";

export function MoveScreen({ meal, week, onBack, onMoved, onGone, onFailed }: {
  meal: PlannedMeal; week: Week; onBack: () => void;
  onMoved: (date: string, slot: Slot) => void; onGone: () => void; onFailed: (message: string) => void;
}) {
  const [date, setDate] = useState(meal.date);
  const [slot, setSlot] = useState<Slot>(meal.slot);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const move = async (confirmed: boolean) => {
    setSaving(true);
    setMessage(null);
    try {
      if (date === meal.date && slot === meal.slot) return onBack(); // nothing to do, no toast
      const res = await movePlannedMeal({ weekId: week.id, mealId: meal.id, date, slot, confirmed });
      if (res.needsConfirmation) { setConfirming(true); return; }
      if (res.meal) return onMoved(date, slot);
      if (res.userErrors[0]?.code === "MEAL_NOT_FOUND") return onGone();
      setMessage(res.userErrors[0]?.message ?? CHANGE_FAILED);
    } catch {
      onFailed(CHANGE_FAILED); // refetch and show the last saved plan (E02-REQ-05)
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <View style={[s.row, { paddingHorizontal: 8 }]}><Back onPress={onBack} /><Text style={s.heading}>Move to another day</Text></View>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.heading}>{meal.recipe?.name}</Text>
        <Text style={s.muted}>Now: {slotLabel(meal.slot)} · {longDate(meal.date)}</Text>
        <Text style={s.label}>Day</Text>
        <DayStrip week={week} selected={date} onSelect={setDate} />
        <Text style={s.label}>Slot</Text>
        <SlotGrid slot={slot} onSelect={setSlot} />
        {message && <Text accessibilityRole="alert" style={s.error}>⚠ {message}</Text>}
      </ScrollView>
      <View style={s.footer}><Button label={saving ? "Moving…" : "Move meal"} disabled={saving} onPress={() => move(false)} /></View>
      <Sheet visible={confirming} title={`Already planned on ${weekdayName(date)}`}
        text={`${meal.recipe?.name} is already planned on ${weekdayName(date)}. Move it there anyway?`} onClose={() => setConfirming(false)}>
        <Button label="Move anyway" onPress={() => { setConfirming(false); move(true); }} />
        <Button label="Don't move" kind="secondary" onPress={() => setConfirming(false)} />
      </Sheet>
    </>
  );
}
