/**
 * chatbot — Route dispatcher for chatbot support endpoints.
 *
 * Delegates to focused handler modules:
 *   chatbotAssessment.ts  — assessment-history, assessment-trend
 *   chatbotTool.ts        — tool/start, tool/submit
 *   chatbotLLM.ts         — session-summary, chat
 *
 * All CRUD data routes migrated to Rehab Python (:8000) in Phase 5.
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleAssessmentHistory, handleAssessmentTrend } from './chatbotAssessment';
import { handleToolRoutes } from './chatbotTool';
import { handleLLMRoutes } from './chatbotLLM';

/**
 * Main dispatcher. Tries each handler group in order.
 * Returns true if the request was handled.
 */
export async function handleChatbotRoutes(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<boolean> {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  // Assessment data (proxied to Rehab Python)
  if (await handleAssessmentHistory(req, res, pathname)) return true;
  if (await handleAssessmentTrend(req, res, pathname)) return true;

  // Tool sessions (in-memory)
  if (await handleToolRoutes(req, res, pathname)) return true;

  // LLM endpoints
  if (await handleLLMRoutes(req, res, pathname)) return true;

  return false;
}
