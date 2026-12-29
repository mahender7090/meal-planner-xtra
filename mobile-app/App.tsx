import React, { useMemo } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createUrqlApi } from './src/api';
import { BFF_TIMEOUT_MS, BFF_URL } from './src/config';
import { PlannerApp } from './src/PlannerApp';

export default function App() {
  const api = useMemo(() => createUrqlApi(BFF_URL!, BFF_TIMEOUT_MS), []);
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <PlannerApp api={api} />
    </SafeAreaProvider>
  );
}
