/**
 * LLM Client — DeepSeek-compatible API (OpenAI SDK format).
 *
 * Public API:
 *   chatCompletion()        — non-streaming
 *   streamChatCompletion()  — SSE streaming (async generator)
 *   generateSessionSummary()— conversation summarization
 *   isConfigured()          — check if API key is set
 *
 * Transport is handled by llmTransport.ts (raw HTTPS + optional proxy).
 */

import { createProxyAgent, httpsRequest, httpsStreamRequest } from './llmTransport';

const BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
const API_KEY = process.env.DEEPSEEK_API_KEY || '';
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash';

// ── Types ──

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMResponse {
  content: string;
  finishReason: string;
}

// ── Helpers ──

interface CompletionOptions {
  temperature?: number;
  maxTokens?: number;
}

function buildRequestBody(messages: LLMMessage[], options?: CompletionOptions, stream = false): string {
  return JSON.stringify({
    model: MODEL,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 1024,
    stream,
  });
}

function authHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${API_KEY}`,
  };
}

function requireApiKey(): void {
  if (!API_KEY) throw new Error('DEEPSEEK_API_KEY not configured');
}

// ── Public API ──

/** Non-streaming chat completion. */
export async function chatCompletion(
  messages: LLMMessage[],
  options?: CompletionOptions,
): Promise<LLMResponse> {
  requireApiKey();

  const { status, body } = await httpsRequest(`${BASE_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: authHeaders(),
    body: buildRequestBody(messages, options, false),
    agent: createProxyAgent(BASE_URL),
  });

  if (status !== 200) {
    throw new Error(`LLM API error ${status}: ${body}`);
  }

  const data = JSON.parse(body) as {
    choices: Array<{ message: { content: string }; finish_reason: string }>;
  };

  return {
    content: data.choices[0]?.message?.content ?? '',
    finishReason: data.choices[0]?.finish_reason ?? 'stop',
  };
}

/** Streaming chat completion — yields tokens via async generator. */
export async function* streamChatCompletion(
  messages: LLMMessage[],
  options?: CompletionOptions,
): AsyncGenerator<string> {
  requireApiKey();

  const resp = await httpsStreamRequest(`${BASE_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: authHeaders(),
    body: buildRequestBody(messages, options, true),
    agent: createProxyAgent(BASE_URL),
  });

  if (resp.statusCode !== 200) {
    let errBody = '';
    for await (const chunk of resp) errBody += chunk.toString();
    throw new Error(`LLM stream API error ${resp.statusCode}: ${errBody}`);
  }

  let buffer = '';
  for await (const chunk of resp) {
    buffer += chunk.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;
      const data = trimmed.slice(6);
      if (data === '[DONE]') return;

      try {
        const parsed = JSON.parse(data);
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) yield delta;
      } catch { /* skip unparseable chunks */ }
    }
  }
}

/** Check if the LLM API is configured. */
export function isConfigured(): boolean {
  return API_KEY.length > 0;
}

// ── Higher-level helpers ──

/**
 * Generate a concise session summary from conversation messages.
 * Used by the cross-day consolidation flow in the frontend agentLLMSlice.
 */
export async function generateSessionSummary(
  messages: LLMMessage[],
  patientName: string,
): Promise<{ summary: string } | null> {
  if (!API_KEY) return null;

  const prompt: LLMMessage[] = [
    {
      role: 'system',
      content: `你是小柱的会话总结助手。请用一段中文总结以下对话的关键信息，重点关注：
1. 家长提出的问题和担忧
2. 孩子的症状和身体状况变化
3. 康复训练的执行情况
4. 需要跟进的事项

用2-3句话总结，不超过150字。`,
    },
    {
      role: 'user',
      content: `请总结以下与${patientName}家长的对话：\n\n${messages.map((m) => `${m.role === 'assistant' ? '小柱' : '家长'}：${m.content}`).join('\n')}`,
    },
  ];

  try {
    const result = await chatCompletion(prompt, { temperature: 0.3, maxTokens: 200 });
    return { summary: result.content };
  } catch (err) {
    console.error('[LLM] Summary generation failed:', err);
    return null;
  }
}
