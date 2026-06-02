/**
 * agentChatService — Unified entry point.
 *
 * Re-exports types from agentChatService.types.ts and transport functions
 * from agentChatService.transport.ts. Consumers don't need to know the split.
 */

// ── Types ──
export type {
  ChatMessage, PatientContext, ChatRequest, ToolCall, ChatResponse,
  AssessmentSession, ToolStartResponse, ScaleAnswer, ToolSubmitResponse,
  TrendData, SessionSummary, StreamCallbacks,
} from './agentChatService.types';

// ── Transport ──
export {
  checkLLMAvailable, shouldFallback, resetFailureCount,
  sendChatMessageStream, getPatientHistory, getAssessmentTrend,
  startToolSession, submitToolResults, getSessionSummary,
} from './agentChatService.transport';
