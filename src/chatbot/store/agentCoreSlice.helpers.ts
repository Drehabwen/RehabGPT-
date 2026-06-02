/** Shared helpers for agentCoreSlice — pure functions with no Zustand dependency. */

import { nanoid } from 'nanoid';
import type { ChatMessage, Answers } from '../types';
import type { BranchId } from '../constants/branches';
import { BRANCH_FLOWS } from '../constants/branches';
import { buildWelcomeMessage } from '../prompts';
import type { AgentState } from './agentTypes';

/** Append one or more bot messages to the conversation. */
export function appendBotMessages(
  state: AgentState,
  messages: string[],
  imageUrl?: string,
): ChatMessage[] {
  return [
    ...state.messages,
    ...messages.map((text) => ({
      id: nanoid(8),
      role: 'bot' as const,
      text,
      timestamp: Date.now(),
      ...(imageUrl ? { imageUrl } : {}),
    })),
  ];
}

/** Check if a flow step should be skipped based on current answers. */
export function shouldSkipStep(
  step: { skipCondition?: (answers: Answers) => boolean },
  answers: Answers,
): boolean {
  if (step.skipCondition) return step.skipCondition(answers);
  return false;
}

/** Find the index of the next non-skipped step in a branch flow. */
export function findNextStepIndex(
  flow: typeof BRANCH_FLOWS[BranchId],
  currentIndex: number,
  answers: Answers,
): number {
  let next = currentIndex + 1;
  while (next < flow.length) {
    if (!shouldSkipStep(flow[next], answers)) return next;
    next++;
  }
  return next;
}

/** Build welcome messages — thin wrapper for prompt builder. */
export function buildWelcomeMessageCompat(
  patientName: string,
  hasHistory: boolean,
  hasDueReminder: boolean,
): string[] {
  return buildWelcomeMessage({ patientName, hasHistory, hasDueReminder });
}
