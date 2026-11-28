'use client';

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'selected-season-year';

export function useSeason(defaultYear = new Date().getFullYear()) {
  const [season, setSeasonState] = useState<number>(defaultYear);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed)) setSeasonState(parsed);
    }
  }, []);

  const setSeason = useCallback((year: number) => {
    setSeasonState(year);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, String(year));
    }
  }, []);

  return { season, setSeason };
}