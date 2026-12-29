import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { addPlannedMeal, type Slot, type Week } from "../api";
import { DayStrip } from "../components/DayStrip";
import { SlotGrid } from "../components/SlotGrid";
import { Back, Button, Sheet } from "../components/ui";
import { weekdayName } from "../dates";
import { c, s } from "../theme";

export function PlanScreen(p: {
  recipe: { id: string; name: string }; week: Week; initialDate: string;
  onBack: () => void; onChangeRecipe: () => void; onSaved: (date: string, slot: Slot) => void;
}) {
  const [date, setDate] = useState(p.initialDate);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const save = async (confirmed: boolean) => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await addPlannedMeal({ weekId: p.week.id, recipeId: p.recipe.id, date, slot, confirmed });
      if (res.needsConfirmation) { setConfirming(true); return; }
      if (res.meal) { p.onSaved(date, slot!); return; }
      setMessage(res.userErrors[0]?.message ?? "We couldn't save your meal. Your plan hasn't changed.");
    } catch {
      setMessage("We couldn't save your meal. Your plan hasn't changed."); // never show it as saved (INV-5)
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <View style={[s.row, { paddingHorizontal: 8 }]}><Back onPress={p.onBack} /><Text style={s.heading}>Plan this meal</Text></View>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.heading}>{p.recipe.name}</Text>
        <Pressable accessibilityRole="button" onPress={p.onChangeRecipe}><Text style={{ color: c.primary, fontSize: 16 }}>Change recipe</Text></Pressable>
        <Text style={s.label}>Day</Text>
        <DayStrip week={p.week} selected={date} onSelect={setDate} />
        <Text style={s.label}>Slot</Text>
        <SlotGrid slot={slot} onSelect={setSlot} />
        {message && <Text accessibilityRole="alert" style={s.error}>⚠ {message}</Text>}
      </ScrollView>
      <View style={s.footer}><Button label={saving ? "Saving…" : "Add to plan"} disabled={saving} onPress={() => save(false)} /></View>
      <Sheet visible={confirming} title={`Already planned on ${weekdayName(date)}`}
        text={`${p.recipe.name} is already planned on ${weekdayName(date)}. Add it again?`} onClose={() => setConfirming(false)}>
        <Button label="Add again" onPress={() => { setConfirming(false); save(true); }} />
        <Button label="Don't add" kind="secondary" onPress={() => setConfirming(false)} />
      </Sheet>
    </>
  );
}
