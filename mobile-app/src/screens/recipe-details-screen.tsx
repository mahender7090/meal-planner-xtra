import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { getRecipe } from "../catalogue/catalogue";
import { Eyebrow, Message, PrimaryButton, RecipePhoto } from "../components/ui";
import { strings } from "../strings/strings";
import { colors, rounded, spacing, type } from "../theme/theme";
import type { RootStackParamList } from "./types";

type Props = NativeStackScreenProps<RootStackParamList, "RecipeDetails">;

// INV-1: everything shown here is read from the catalogue; the plan holds only the recipe id.
export function RecipeDetailsScreen({ navigation, route }: Props) {
  const recipe = getRecipe(route.params.recipeId);

  if (!recipe) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={{ padding: spacing[4] }}>
          <Message kind="error" text={strings.recipeCannotLoad} />
          <View style={{ height: spacing[3] }} />
          <PrimaryButton label={strings.back} onPress={() => navigation.goBack()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <ScrollView>
        <RecipePhoto recipeId={recipe.id} name={recipe.name} category={recipe.category} height={spacing.photoHero} />
        <View style={styles.panel}>
          <View style={styles.chip}>
            <Text style={styles.chipText}>{strings.plannedChip(route.params.date)}</Text>
          </View>
          <Text style={styles.category}>{recipe.category}</Text>
          <Text accessibilityRole="header" style={styles.name}>{recipe.name}</Text>
          <Text style={styles.yield}>{strings.yield}: {recipe.yield}</Text>

          <Eyebrow>{strings.ingredients}</Eyebrow>
          {recipe.ingredients.map((line, i) => (
            <Text key={i} style={styles.body}>• {line}</Text>
          ))}

          <Eyebrow>{strings.steps}</Eyebrow>
          {recipe.steps.map((step, i) => (
            <Text key={i} style={[styles.body, { marginBottom: spacing[2] }]}>{i + 1}. {step}</Text>
          ))}
          {recipe.source ? <Text style={styles.source}>{strings.source}: {recipe.source}</Text> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  panel: {
    backgroundColor: colors.surface, borderTopLeftRadius: rounded.xl, borderTopRightRadius: rounded.xl,
    marginTop: -spacing[5], padding: spacing[4], paddingBottom: spacing[5],
  },
  chip: {
    alignSelf: "flex-start", backgroundColor: colors.tealTint, borderRadius: rounded.full,
    paddingHorizontal: spacing[3], paddingVertical: spacing[1], marginBottom: spacing[2],
  },
  chipText: { ...type.meta, color: colors.tealDeep, fontWeight: "700" },
  category: { ...type.meta, color: colors.tealDeep },
  name: { ...type.display, color: colors.ink },
  yield: { ...type.body, color: colors.inkMuted, marginTop: spacing[1] },
  body: { ...type.body, color: colors.ink },
  source: { ...type.meta, color: colors.inkMuted, marginTop: spacing[4] },
});
