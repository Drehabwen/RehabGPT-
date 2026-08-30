/**
 * useAbortRef — reusable AbortController hook.
 *
 * 3 hooks (useTreatmentPlan, useAssessmentSummary, useChatPageData)
 * duplicate the same 6-line abort pattern. This hook replaces it.
 *
 * Usage:
 *   const getSignal = useAbortRef();
 *   const data = await fetch(url, { signal: getSignal() });
 */

import { useRef, useCallback } from 'react';

export function useAbortRef(): () => AbortSignal {
  const ref = useRef<AbortController | null>(null);

  return useCallback(() => {
    ref.current?.abort();
    const controller = new AbortController();
    ref.current = controller;
    return controller.signal;
  }, []);
}
