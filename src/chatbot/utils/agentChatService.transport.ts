/** Transport layer — WebSocket streaming + REST API calls + failure tracking. */

import { safeOrNull, safeAsync } from './safeAsync';
import type {
  ChatMessage, ChatRequest, ChatResponse, AssessmentSession,
  ToolStartResponse, ScaleAnswer, ToolSubmitResponse, TrendData, SessionSummary,
  StreamCallbacks,
} from './agentChatService.types';

const API_BASE = import.meta.env.VITE_API_BASE ?? '';
const WS_BASE = (window.location.protocol === 'https:' ? 'wss://' : 'ws://') + window.location.host;
const API_TIMEOUT = 30000;
const HEALTH_TIMEOUT = 5000;

// ── Failure tracking ──

let consecutiveFailures = 0;
const MAX_CONSECUTIVE_FAILURES = 3;

export function resetFailureCount(): void { consecutiveFailures = 0; }
export function shouldFallback(): boolean { return consecutiveFailures >= MAX_CONSECUTIVE_FAILURES; }

// ── Health check ──

export async function checkLLMAvailable(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), HEALTH_TIMEOUT);
    const response = await fetch(`${API_BASE}/api/chatbot/health`, { method: 'GET', signal: controller.signal });
    clearTimeout(timeoutId);
    if (!response.ok) return false;
    const data = await response.json();
    return data.llm === true;
  } catch { return false; }
}

// ── Helper ──

function fetchWithTimeout(url: string, init?: RequestInit, timeout = API_TIMEOUT): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  return fetch(url, { ...init, signal: controller.signal }).finally(() => clearTimeout(timeoutId));
}

// ── WebSocket streaming ──

export function sendChatMessageStream(req: ChatRequest, callbacks: StreamCallbacks): { close: () => void } {
  const ws = new WebSocket(`${WS_BASE}/api/chatbot/ws/chat`);
  let closed = false;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const close = () => {
    if (!closed) {
      closed = true;
      if (timeoutId) clearTimeout(timeoutId);
      ws.close();
    }
  };

  timeoutId = setTimeout(() => {
    if (!closed) { closed = true; callbacks.onError('连接超时，请检查网络或稍后重试'); ws.close(); }
  }, 10000);

  ws.onopen = () => {
    if (timeoutId) clearTimeout(timeoutId);
    ws.send(JSON.stringify({
      messages: req.messages, patientContext: req.patientContext,
      availableTools: req.availableTools || [], systemPrompt: req.systemPrompt,
    }));
  };

  ws.onmessage = (event) => {
    if (closed) return;
    try {
      const data = JSON.parse(event.data);
      switch (data.type) {
        case 'token': callbacks.onToken(data.content); break;
        case 'done': resetFailureCount(); callbacks.onDone(data.result as ChatResponse); close(); break;
        case 'error': consecutiveFailures++; callbacks.onError(data.content); close(); break;
      }
    } catch { /* ignore parse errors */ }
  };

  ws.onerror = () => { consecutiveFailures++; if (!closed) { callbacks.onError('WebSocket connection failed'); close(); } };
  ws.onclose = () => { closed = true; };

  return { close };
}

// ── REST API ──

const LABEL = 'AgentChat';

export async function getPatientHistory(patientName: string): Promise<AssessmentSession[]> {
  return safeAsync(async () => {
    const response = await fetchWithTimeout(`${API_BASE}/api/chatbot/assessment-history/${encodeURIComponent(patientName)}`);
    if (!response.ok) return [];
    const data = await response.json();
    return (data.assessments || []).map((a: Record<string, unknown>) => ({
      id: a.id || a.sessionId, toolId: a.toolId || a.tool_id, status: a.status,
      startedAt: a.startedAt || a.started_at, completedAt: a.completedAt || a.completed_at || null,
      summary: a.summary || null, patientName: a.patientName || a.patient_name, patientAge: a.patientAge || a.patient_age,
    }));
  }, [], `${LABEL}.getPatientHistory`);
}

export async function getAssessmentTrend(patientName: string, toolId: string): Promise<TrendData | null> {
  return safeOrNull(async () => {
    const resp = await fetchWithTimeout(`${API_BASE}/api/chatbot/assessment-trend/${encodeURIComponent(patientName)}/${encodeURIComponent(toolId)}`);
    return resp.ok ? resp.json() : null;
  }, `${LABEL}.getAssessmentTrend`);
}

export async function startToolSession(toolId: string, patientName: string, patientAge?: number | null): Promise<ToolStartResponse | null> {
  return safeOrNull(async () => {
    const resp = await fetchWithTimeout(`${API_BASE}/api/chatbot/tool/start`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolId, patientName, patientAge: patientAge ?? null }),
    });
    if (!resp.ok) return null;
    const d = await resp.json();
    return { sessionId: d.sessionId || d.session_id, toolId: d.toolId || d.tool_id, patientName: d.patientName || d.patient_name, startedAt: d.startedAt || d.started_at, config: d.config || {} };
  }, `${LABEL}.startToolSession`);
}

export async function submitToolResults(
  sessionId: string, toolId: string, patientName: string,
  results?: Record<string, unknown>, answers?: ScaleAnswer[],
): Promise<ToolSubmitResponse | null> {
  return safeOrNull(async () => {
    const resp = await fetchWithTimeout(`${API_BASE}/api/chatbot/tool/submit`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, toolId, patientName, results: results || {}, answers: answers || [] }),
    });
    return resp.ok ? resp.json() : null;
  }, `${LABEL}.submitToolResults`);
}

export async function getSessionSummary(messages: ChatMessage[], patientName: string): Promise<SessionSummary | null> {
  return safeOrNull(async () => {
    const resp = await fetchWithTimeout(`${API_BASE}/api/chatbot/session-summary`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, patientName }),
    });
    return resp.ok ? resp.json() : null;
  }, `${LABEL}.getSessionSummary`);
}
