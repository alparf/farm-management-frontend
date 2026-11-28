'use client';

import { useCallback, useEffect, useState } from 'react';

const YEAR_KEY = 'shipments-period-year';
const MONTH_KEY = 'shipments-period-month'; // 'all' или '1'..'12'

export function useShipmentPeriod() {
  const now = new Date();
  const [year, setYearState] = useState<number>(now.getFullYear());
  const [month, setMonthState] = useState<number | null>(now.getMonth() + 1);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const storedYear = window.localStorage.getItem(YEAR_KEY);
    if (storedYear) {
      const parsed = parseInt(storedYear, 10);
      if (!isNaN(parsed)) setYearState(parsed);
    }
    const storedMonth = window.localStorage.getItem(MONTH_KEY);
    if (storedMonth === 'all') {
      setMonthState(null);
    } else if (storedMonth) {
      const parsed = parseInt(storedMonth, 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 12) setMonthState(parsed);
    }
  }, []);

  const setYear = useCallback((y: number) => {
    setYearState(y);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(YEAR_KEY, String(y));
    }
  }, []);

  const setMonth = useCallback((m: number | null) => {
    setMonthState(m);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(MONTH_KEY, m === null ? 'all' : String(m));
    }
  }, []);

  return { year, month, setYear, setMonth };
}