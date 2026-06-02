/**
 * useAssessmentSummary — 拉取康复师推送的评估摘要
 *
 * GET /api/integration/assessment/summary/{patientId}
 */

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { getLatest } from '../../services/assessmentService';
import { isAbortError } from '../../services/apiClient';
import type { AssessmentSummary, TranslatedAssessment } from '../../services/types';

export type { AssessmentSummary, TranslatedAssessment };

/** 安全解析 translated_summary_text JSON */
function parseTranslatedAssessment(summary: AssessmentSummary): TranslatedAssessment | null {
  if (!summary.translated_summary_text) return null;
  try {
    return JSON.parse(summary.translated_summary_text) as TranslatedAssessment;
  } catch {
    return null;
  }
}

interface UseAssessmentSummaryResult {
  assessment: AssessmentSummary | null;
  /** Phase 6: 翻译后的家长友好版评估摘要（parsed JSON） */
  translatedAssessment: TranslatedAssessment | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAssessmentSummary(patientId: string | null): UseAssessmentSummaryResult {
  const [assessment, setAssessment] = useState<AssessmentSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchAssessment = useCallback(async () => {
    if (!patientId) {
      setAssessment(null);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const data = await getLatest(patientId, controller.signal);
      setAssessment(data);
    } catch (err: unknown) {
      if (isAbortError(err)) return;
      console.warn('[useAssessmentSummary] Fetch failed:', err);
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [patientId]);

  useEffect(() => {
    fetchAssessment();
  }, [fetchAssessment]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const translatedAssessment = useMemo(
    () => (assessment ? parseTranslatedAssessment(assessment) : null),
    [assessment],
  );

  return {
    assessment,
    translatedAssessment,
    loading,
    error,
    refetch: fetchAssessment,
  };
}
