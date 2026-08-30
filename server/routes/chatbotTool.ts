/**
 * chatbotTool — Tool session management routes.
 *
 * Manages in-memory tool sessions for the frontend agent
 * (e.g., screening tools started/completed during conversation).
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import { nanoid } from 'nanoid';
import { parseBody, sendJSON, sendError } from './utils';

// ── Tool session types ──

interface ToolSession {
  sessionId: string;
  toolId: string;
  patientName: string;
  patientAge: number | null;
  startedAt: string;
  config: Record<string, unknown>;
}

const toolSessions = new Map<string, ToolSession>();

// ── Route handlers ──

/** POST /api/chatbot/tool/start */
async function handleToolStart(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  try {
    const body = await parseBody<{
      toolId: string;
      patientName: string;
      patientAge?: number | null;
    }>(req);

    const session: ToolSession = {
      sessionId: nanoid(12),
      toolId: body.toolId || 'unknown',
      patientName: body.patientName || '',
      patientAge: body.patientAge ?? null,
      startedAt: new Date().toISOString(),
      config: {},
    };

    toolSessions.set(session.sessionId, session);

    sendJSON(res, 200, {
      sessionId: session.sessionId,
      toolId: session.toolId,
      patientName: session.patientName,
      startedAt: session.startedAt,
      config: session.config,
    });
    return true;
  } catch (err) {
    console.error('[Tool] start error:', err);
    sendError(res, 500, '服务器错误');
    return true;
  }
}

/** POST /api/chatbot/tool/submit */
async function handleToolSubmit(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  try {
    const body = await parseBody<{
      sessionId: string;
      toolId: string;
      patientName: string;
      results?: Record<string, unknown>;
      answers?: Array<Record<string, unknown>>;
    }>(req);

    const session = toolSessions.get(body.sessionId);
    if (session) {
      session.config = { ...session.config, results: body.results, answers: body.answers };
    }

    console.log(`[Tool] ${body.toolId} submitted for session ${body.sessionId}`);

    sendJSON(res, 200, {
      success: true,
      sessionId: body.sessionId,
    });
    return true;
  } catch (err) {
    console.error('[Tool] submit error:', err);
    sendError(res, 500, '服务器错误');
    return true;
  }
}

// ── Dispatcher ──

/**
 * Route tool/start and tool/submit. Returns true if the request was handled.
 */
export async function handleToolRoutes(req: IncomingMessage, res: ServerResponse, pathname: string): Promise<boolean> {
  if (pathname === '/api/chatbot/tool/start' && req.method === 'POST') {
    return handleToolStart(req, res);
  }
  if (pathname === '/api/chatbot/tool/submit' && req.method === 'POST') {
    return handleToolSubmit(req, res);
  }
  return false;
}
