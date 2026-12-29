import React, { useMemo } from 'react';
import * as Crypto from 'expo-crypto';

import { PlannerApp } from './src/app/planner-app';
import { isKnownRecipe } from './src/catalogue';
import { createPlanController } from './src/controller/plan-controller';
import { AsyncStoragePlanStore } from './src/storage/async-storage-plan-store';

export default function App() {
  const controller = useMemo(
    () =>
      createPlanController({
        store: new AsyncStoragePlanStore(),
        isKnownRecipe,
        // Opaque and unique; never derived from the recipe or the date.
        newId: () => Crypto.randomUUID(),
      }),
    []
  );
  return <PlannerApp controller={controller} />;
}
