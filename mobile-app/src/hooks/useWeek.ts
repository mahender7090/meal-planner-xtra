import { useCallback, useState } from "react";
import { fetchWeek, fetchWeekContaining, type Week } from "../api";

/** Owns the open week and which day is selected. The backend is the only source of truth (AD-11). */
export function useWeek(today: string) {
  const [week, setWeek] = useState<Week | null>(null);
  const [selected, setSelected] = useState(today);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback((fetcher: () => Promise<Week>, keepDate?: string) => {
    setLoadError(false);
    return fetcher()
      .then((w) => {
        setWeek(w);
        setSelected(keepDate && w.days.some((d) => d.date === keepDate) ? keepDate : w.days[0].date);
      })
      .catch(() => setLoadError(true)); // never show an empty week as if nothing was planned
  }, []);

  return {
    week,
    selected,
    loadError,
    select: setSelected,
    openCurrent: () => load(() => fetchWeekContaining(today), today),
    openWeek: (id: string, keepDate?: string) => load(() => fetchWeek(id), keepDate),
    retry: () => load(week ? () => fetchWeek(week.id) : () => fetchWeekContaining(today), today),
  };
}
