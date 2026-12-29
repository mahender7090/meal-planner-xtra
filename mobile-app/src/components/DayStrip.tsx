import { Pressable, Text, View } from "react-native";
import type { Week } from "../api";
import { dayNumber, shortWeekday, weekdayName } from "../dates";
import { c, s } from "../theme";

export function DayStrip({ week, selected, onSelect, today }: { week: Week; selected: string; onSelect: (d: string) => void; today?: string }) {
  return (
    <View style={[s.row, { justifyContent: "space-between" }]}>
      {week.days.map((d) => {
        const sel = d.date === selected;
        return (
          <Pressable key={d.date} accessibilityRole="button" accessibilityState={{ selected: sel }}
            accessibilityLabel={`${weekdayName(d.date)} ${dayNumber(d.date)}`} onPress={() => onSelect(d.date)}
            style={{
              minWidth: 44, minHeight: 56, borderRadius: 16, alignItems: "center", justifyContent: "center",
              backgroundColor: sel ? c.primary : c.card, borderWidth: d.date === today ? 2 : 1,
              borderColor: d.date === today ? c.focus : c.border,
            }}>
            <Text style={{ fontSize: 12, color: sel ? c.onPrimary : c.muted }}>{shortWeekday(d.date)}</Text>
            <Text style={{ fontSize: 16, fontWeight: "700", color: sel ? c.onPrimary : c.ink }}>{dayNumber(d.date)}</Text>
            <Text style={{ fontSize: 8, color: sel ? c.onPrimary : c.primary }}>{d.meals.length > 0 ? "●" : " "}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
