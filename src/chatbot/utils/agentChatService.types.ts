/** Types for agentChatService — shared across transport, WS, and consumers. */

import type { AgentToolId } from '../store/useAgentStore';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
}

export interface PatientContext {
  name: string;
  age: number | null;
  hasHistory: boolean;
  hasDueReminder: boolean;
  riskLevel: string | null;
  lastAssessmentSummary: string | null;
}

export interface ChatRequest {
  messages: ChatMessage[];
  patientContext: PatientContext;
  availableTools?: AgentToolId[];
  systemPrompt?: string;
}

export interface ToolCall {
  toolId: string;
  reason: string;
}

export interface ChatResponse {
  type: 'text' | 'tool_call' | 'mixed';
  content: string;
  toolCall: ToolCall | null;
}

export interface AssessmentSession {
  id: string;
  toolId: string;
  status: string;
  startedAt: string;
  completedAt: string | null;
  summary: string | null;
  patientName?: string;
  patientAge?: number;
}

export interface ToolStartResponse {
  sessionId: string;
  toolId: string;
  patientName: string;
  startedAt: string;
  config: Record<string, unknown>;
}

export interface ScaleAnswer {
  questionIndex: number;
  questionText: string;
  score: number;
  note?: string;
}

export interface ToolSubmitResponse {
  sessionId: string;
  status: string;
  completedAt?: string;
  averageScore?: number;
  level?: string;
  summary?: string;
  totalScore?: number;
  maxScore?: number;
}

export interface TrendData {
  toolId: string;
  count: number;
  trend?: string;
  first?: { date: string; summary: string };
  last?: { date: string; summary: string };
  sessions?: Array<{ id: string; date: string; summary: string }>;
}

export interface SessionSummary {
  patientName: string;
  summary: string;
  source: string;
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onDone: (result: ChatResponse) => void;
  onError: (error: string) => void;
}
