import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';

import type { PlanController } from '../controller/plan-controller';
import type { PlannedMeal } from '../domain/validation';

export type PlanStatus = 'loading' | 'ready' | 'unavailable';

interface PlanContextValue {
  controller: PlanController;
  status: PlanStatus;
  /** The device clock. Injectable so tests can fix "today". */
  now: () => Date;
}

const PlanContext = createContext<PlanContextValue | null>(null);

export function PlanProvider({
  controller,
  now,
  children,
}: {
  controller: PlanController;
  now: () => Date;
  children: React.ReactNode;
}) {
  const [status, setStatus] = useState<PlanStatus>('loading');

  useEffect(() => {
    let cancelled = false;
    controller.load().then((result) => {
      if (!cancelled) setStatus(result.ok ? 'ready' : 'unavailable');
    });
    return () => {
      cancelled = true;
    };
  }, [controller]);

  return <PlanContext.Provider value={{ controller, status, now }}>{children}</PlanContext.Provider>;
}

export function usePlan(): PlanContextValue {
  const value = useContext(PlanContext);
  if (!value) throw new Error('usePlan must be used inside PlanProvider');
  return value;
}

export function usePlannedMeals(): readonly PlannedMeal[] {
  const { controller } = usePlan();
  return useSyncExternalStore(controller.subscribe, controller.getMeals);
}
