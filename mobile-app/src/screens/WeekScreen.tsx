import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SLOTS, slotLabel, type PlannedMeal, type Week } from "../api";
import { DayStrip } from "../components/DayStrip";
import { Button } from "../components/ui";
import { longDate, weekNumber, weekRange } from "../dates";
import { c, s } from "../theme";

export function WeekScreen(p: {
  week: Week | null; loadError: boolean; selected: string; today: string;
  onSelect: (d: string) => void; onStep: (id: string) => void; onRetry: () => void; onAdd: () => void; onOpen: (m: PlannedMeal) => void;
}) {
  const { week } = p;
  if (p.loadError) {
    return (
      <View style={s.scroll}>
        <Text style={s.error}>We couldn't load your plan. Try again.</Text>
        <Button label="Try again" onPress={p.onRetry} />
      </View>
    );
  }
  if (!week) return <View style={s.scroll}><ActivityIndicator color={c.primary} /></View>;
  const day = week.days.find((d) => d.date === p.selected) ?? week.days[0];
  const isThisWeek = week.days.some((d) => d.date === p.today);
  const weekEmpty = week.days.every((d) => d.meals.length === 0);
  return (
    <>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={[s.row, { justifyContent: "space-between" }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous week" style={s.iconBtn} onPress={() => p.onStep(week.previousWeekId)}>
            <Text style={s.heading}>‹</Text>
          </Pressable>
          <View style={{ alignItems: "center" }}>
            <Text style={s.heading}>{isThisWeek ? "This week" : `Week ${weekNumber(week.id)}`}</Text>
            <Text style={s.muted}>{weekRange(week.startDate, week.endDate)}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Next week" style={s.iconBtn} onPress={() => p.onStep(week.nextWeekId)}>
            <Text style={s.heading}>›</Text>
          </Pressable>
        </View>
        <DayStrip week={week} selected={day.date} onSelect={p.onSelect} today={p.today} />
        {weekEmpty && <Text style={s.muted}>Tap a day, then Add a meal.</Text>}
        <Text style={s.heading}>{longDate(day.date)}</Text>
        {SLOTS.map((slot) => {
          const meals = day.meals.filter((m) => m.slot === slot);
          return (
            <View key={slot} style={{ gap: 8 }}>
              <Text style={s.label}>{slotLabel(slot)}</Text>
              {meals.length === 0 ? (
                <View style={s.empty}><Text style={s.muted}>Nothing planned</Text></View>
              ) : meals.map((m) => (
                <Pressable key={m.id} accessibilityRole="button" onPress={() => p.onOpen(m)} style={s.card}>
                  <Text style={s.body}>{m.recipe?.name ?? "Recipe not available"}</Text>
                </Pressable>
              ))}
            </View>
          );
        })}
      </ScrollView>
      <View style={s.footer}><Button label="Add a meal" onPress={p.onAdd} /></View>
    </>
  );
}
