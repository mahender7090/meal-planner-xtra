import { Pressable, Text, View } from "react-native";
import { SLOTS, slotLabel, type Slot } from "../api";
import { s } from "../theme";

export function SlotGrid({ slot, onSelect }: { slot: Slot | null; onSelect: (s: Slot) => void }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {SLOTS.map((sl) => {
        const on = slot === sl;
        return (
          <Pressable key={sl} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onSelect(sl)}
            style={[on ? s.primaryBtn : s.secondaryBtn, { width: "48%" }]}>
            <Text style={on ? s.primaryTxt : s.secondaryTxt}>{on ? "✓ " : ""}{slotLabel(sl)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
