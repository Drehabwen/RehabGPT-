/** Cross-day session consolidation — memory compression for new-day detection. */

import type { ChatMessage } from '../types';
import type { AgentState } from './agentTypes';
import { getSessionSummary } from '../utils/agentChatService';
import { useChildContextStore } from '../../context';

export async function consolidateSessionIfNewDay(
  messages: ChatMessage[],
  patientName: string,
  lastAssessmentSummary: string | null,
  set: (partial: Partial<AgentState>) => void,
): Promise<{ cleared: boolean; newSummary: string | null }> {
  if (messages.length === 0) return { cleared: false, newSummary: lastAssessmentSummary };

  const lastMsg = messages[messages.length - 1];
  const lastDateStr = new Date(lastMsg.timestamp).toDateString();
  const todayDateStr = new Date().toDateString();

  if (lastDateStr === todayDateStr) {
    return { cleared: false, newSummary: lastAssessmentSummary };
  }

  console.log("[AgentStore] New day detected. Consolidating yesterday's session...");

  // Trigger ChildContext cross-day memory cleanup
  try {
    useChildContextStore.getState().consolidateIfNewDay();
  } catch (err) {
    console.warn('[AgentStore] ChildContext consolidate failed:', err);
  }

  try {
    const apiMessages = messages.map((m) => ({
      role: (m.role === 'bot' ? 'assistant' : 'user') as 'user' | 'assistant',
      content: m.text,
    }));

    const summaryResult = await getSessionSummary(apiMessages, patientName);
    if (summaryResult && summaryResult.summary) {
      const formattedDate = new Date(lastMsg.timestamp).toISOString().split('T')[0];
      const newSummaryBlock = `[${formattedDate}] 居家总结: ${summaryResult.summary}`;

      let updatedSummary = lastAssessmentSummary
        ? `${lastAssessmentSummary}\n${newSummaryBlock}`
        : newSummaryBlock;

      // Keep only the 3 most recent summary blocks
      if (updatedSummary.length > 500) {
        updatedSummary = updatedSummary.split('\n').slice(-3).join('\n');
      }

      set({
        messages: [],
        lastAssessmentSummary: updatedSummary,
        hasHistory: true,
      });

      console.log('[AgentStore] Consolidate complete. Saved daily memory block.');
      return { cleared: true, newSummary: updatedSummary };
    }
  } catch (err) {
    console.warn('[AgentStore] Consolidate session failed:', err);
  }

  return { cleared: false, newSummary: lastAssessmentSummary };
}
