import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { fetchRecipes } from "../api";
import { Back, Button } from "../components/ui";
import { c, s } from "../theme";

export function RecipesScreen({ onBack, onPick }: { onBack: () => void; onPick: (r: { id: string; name: string }) => void }) {
  const [recipes, setRecipes] = useState<{ id: string; name: string }[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    fetchRecipes().then(setRecipes).catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);
  return (
    <>
      <View style={[s.row, { paddingHorizontal: 8 }]}><Back onPress={onBack} /><Text style={s.heading}>Choose a recipe</Text></View>
      <ScrollView contentContainerStyle={s.scroll}>
        {failed && (<><Text style={s.error}>We couldn't load the recipes. Try again.</Text><Button label="Try again" onPress={load} /></>)}
        {!failed && !recipes && <ActivityIndicator color={c.primary} />}
        {recipes?.map((r) => (
          <Pressable key={r.id} accessibilityRole="button" onPress={() => onPick(r)} style={[s.card, { minHeight: 56, justifyContent: "center" }]}>
            <Text style={s.body}>{r.name}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </>
  );
}
