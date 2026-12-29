import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';

import type { PlanController } from '../controller/plan-controller';
import { AddMealScreen } from '../screens/AddMealScreen';
import { WeekScreen } from '../screens/WeekScreen';
import { colors } from '../theme';
import type { RootStackParamList } from './navigation';
import { PlanProvider } from './plan-context';

// Native builds supply real window metrics; the fallback lets tests render the tree.
const FALLBACK_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function PlannerApp({
  controller,
  now = () => new Date(),
}: {
  controller: PlanController;
  now?: () => Date;
}) {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics ?? FALLBACK_METRICS}>
      <PlanProvider controller={controller} now={now}>
        <NavigationContainer>
          <StatusBar style="light" />
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: colors.navy },
              headerTintColor: colors.surface,
            }}
          >
            <Stack.Screen name="Week" component={WeekScreen} options={{ headerShown: false }} />
            <Stack.Screen name="AddMeal" component={AddMealScreen} options={{ title: 'Add a meal' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </PlanProvider>
    </SafeAreaProvider>
  );
}
