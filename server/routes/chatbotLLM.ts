/**
 * chatbotLLM — LLM-powered chatbot endpoints.
 *
 * session-summary: Generates a concise conversation summary for frontend cross-day
 * consolidation (called by agentLLMSlice).
 *
 * chat: Non-streaming LLM dialogue endpoint used for Xiaozhu guidance,
 * health advice, and other non-real-time LLM features.
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import { parseBody, sendJSON, sendError } from './utils';
import { chatCompletion, generateSessionSummary, type LLMMessage } from '../llmClient';

// ── Route handlers ──

/** POST /api/chatbot/session-summary */
async function handleSessionSummary(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  try {
    const body = await parseBody<{
      messages: LLMMessage[];
      patientName: string;
    }>(req);

    if (!body.messages || body.messages.length === 0) {
      sendJSON(res, 200, { summary: null, source: 'empty' });
      return true;
    }

    const result = await generateSessionSummary(body.messages, body.patientName || '孩子');

    if (result && result.summary) {
      sendJSON(res, 200, { summary: result.summary, source: 'llm' });
    } else {
      sendJSON(res, 200, { summary: null, source: 'degraded' });
    }
    return true;
  } catch (err) {
    console.error('[LLM] session-summary error:', err);
    sendJSON(res, 200, { summary: null, source: 'error' });
    return true;
  }
}

/** POST /api/chatbot/chat — non-streaming LLM dialogue */
async function handleChat(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  try {
    const body = await parseBody<{
      messages: LLMMessage[];
      patientContext?: Record<string, unknown>;
      systemPrompt?: string;
    }>(req);

    const messages: LLMMessage[] = [];
    if (body.systemPrompt) {
      messages.push({ role: 'system', content: body.systemPrompt });
    }
    if (body.messages && body.messages.length > 0) {
      for (const msg of body.messages) {
        messages.push({ role: msg.role as 'user' | 'assistant', content: msg.content });
      }
    }

    if (messages.length === 0) {
      sendJSON(res, 200, { content: '' });
      return true;
    }

    const result = await chatCompletion(messages, { temperature: 0.7, maxTokens: 512 });
    sendJSON(res, 200, { content: result.content });
    return true;
  } catch (err) {
    console.error('[LLM] /chat error:', err);
    sendError(res, 500, 'LLM chat failed');
    return true;
  }
}

// ── Dispatcher ──

/**
 * Route session-summary and chat. Returns true if the request was handled.
 */
export async function handleLLMRoutes(req: IncomingMessage, res: ServerResponse, pathname: string): Promise<boolean> {
  if (pathname === '/api/chatbot/session-summary' && req.method === 'POST') {
    return handleSessionSummary(req, res);
  }
  if (pathname === '/api/chatbot/chat' && req.method === 'POST') {
    return handleChat(req, res);
  }
  return false;
}
