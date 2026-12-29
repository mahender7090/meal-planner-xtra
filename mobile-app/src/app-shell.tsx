import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AddMealScreen } from "./screens/add-meal-screen";
import { RecipeDetailsScreen } from "./screens/recipe-details-screen";
import type { RootStackParamList } from "./screens/types";
import { WeekScreen } from "./screens/week-screen";
import { strings } from "./strings/strings";
import { colors } from "./theme/theme";

const Stack = createNativeStackNavigator<RootStackParamList>();

const headerStyle = {
  headerStyle: { backgroundColor: colors.navy },
  headerTintColor: colors.surface,
  headerBackTitle: strings.back,
} as const;

export function AppShell() {
  return (
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Week">
            <Stack.Screen name="Week" component={WeekScreen} options={{ headerShown: false }} />
            <Stack.Screen name="AddMeal" component={AddMealScreen} options={{ ...headerStyle, title: strings.addMeal }} />
            <Stack.Screen
              name="RecipeDetails"
              component={RecipeDetailsScreen}
              options={{ ...headerStyle, title: "", headerTransparent: true }}
            />
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
