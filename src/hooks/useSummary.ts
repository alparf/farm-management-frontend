'use client';

import { useCallback, useEffect, useState } from 'react';
import { useApi } from './useApi';
import { SummaryResponse } from '@/types';

export function useSummary() {
  const { getBaseUrl } = useApi();
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getBaseUrl()}/summary`);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json: SummaryResponse = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch summary');
    } finally {
      setIsLoading(false);
    }
  }, [getBaseUrl]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, isLoading, error, refetch };
}