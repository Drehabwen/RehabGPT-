/**
 * useScaleResultsByPatient — 拉取患者已完成的所有量表结果
 *
 * GET /api/integration/scale/results/by-patient/{patientId}
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { getResultsByPatient } from '../../services/scaleService';
import { isAbortError } from '../../services/apiClient';
import type { ScaleResultRecord } from '../../services/scaleService';

interface UseScaleResultsByPatientResult {
  results: ScaleResultRecord[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useScaleResultsByPatient(
  patientId: string | null,
): UseScaleResultsByPatientResult {
  const [results, setResults] = useState<ScaleResultRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchResults = useCallback(async () => {
    if (!patientId) {
      setResults([]);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const data = await getResultsByPatient(patientId, controller.signal);
      setResults(data);
    } catch (err: unknown) {
      if (isAbortError(err)) return;
      console.warn('[useScaleResultsByPatient] Fetch failed:', err);
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [patientId]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return {
    results,
    loading,
    error,
    refetch: fetchResults,
  };
}
