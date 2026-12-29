// The open week, loaded from the BFF. No optimistic updates (AD-4): the week only ever shows what the backend returned.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Api } from './api';
import { todayInBrussels } from './dates';
import type { Week } from './types';

export type PlannerState =
  | { status: 'loading'; week: Week | null }
  | { status: 'ready'; week: Week }
  | { status: 'error'; week: Week | null; message: string }; // week = last good one, kept so an open sheet survives

export function usePlanner(api: Api) {
  const [weekId, setWeekId] = useState<string | null>(null); // null = the week containing today
  const [state, setState] = useState<PlannerState>({ status: 'loading', week: null });
  const latest = useRef(0);

  const load = useCallback(async () => {
    const mine = ++latest.current;
    setState(s => ({ status: 'loading', week: s.week }));
    try {
      const week = weekId ? await api.week(weekId) : await api.weekContaining(todayInBrussels());
      if (mine === latest.current) setState({ status: 'ready', week });
    } catch (e: any) {
      if (mine === latest.current) setState(s => ({ status: 'error', week: s.week, message: e.message }));
    }
  }, [api, weekId]);

  useEffect(() => { load(); }, [load]);

  // Stepping clears the shown week (skeleton, never a stale week) and always reloads, so Next after a failed step retries.
  const goToWeek = useCallback((id: string) => {
    setState({ status: 'loading', week: null });
    if (id === weekId) load(); else setWeekId(id);
  }, [weekId, load]);

  return { state, reload: load, goToWeek };
}
