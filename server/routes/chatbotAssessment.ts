/**
 * chatbotAssessment — Assessment data routes.
 *
 * Both endpoints proxy to Rehab Python (:8000) since Phase 5 migrated
 * all CRUD data to the Python backend's SQLite.
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import { sendJSON, matchPath } from './utils';

/** GET /api/chatbot/assessment-history/:name */
export async function handleAssessmentHistory(req: IncomingMessage, res: ServerResponse, pathname: string): Promise<boolean> {
  const match = matchPath('api/chatbot/assessment-history/:name', pathname);
  if (!match || req.method !== 'GET') return false;

  const name = decodeURIComponent(match.name);
  try {
    const pyResp = await fetch(
      `http://localhost:8000/api/integration/assessment/search?name=${encodeURIComponent(name)}`,
    );
    if (!pyResp.ok) {
      sendJSON(res, 200, { assessments: [] });
      return true;
    }
    const history = await pyResp.json() as any[];
    const assessments = history.map((a: any) => ({
      id: a.summary_id,
      sessionId: a.session_id,
      toolId: 'risk_assessment',
      status: 'completed',
      startedAt: a.created_at,
      completedAt: a.created_at,
      summary: a.summary_text,
      patientName: a.patient_name,
      patientAge: null,
    }));
    sendJSON(res, 200, { assessments });
  } catch (err) {
    console.error('[Assessment] history fetch error:', err);
    sendJSON(res, 200, { assessments: [] });
  }
  return true;
}

/** GET /api/chatbot/assessment-trend/:name/:tool */
export async function handleAssessmentTrend(req: IncomingMessage, res: ServerResponse, pathname: string): Promise<boolean> {
  const match = matchPath('api/chatbot/assessment-trend/:name/:tool', pathname);
  if (!match || req.method !== 'GET') return false;

  const name = decodeURIComponent(match.name);
  try {
    const pyResp = await fetch(
      `http://localhost:8000/api/integration/assessment/search?name=${encodeURIComponent(name)}`,
    );
    if (!pyResp.ok) {
      sendJSON(res, 200, { patientName: name, toolId: match.tool, dataPoints: [] });
      return true;
    }
    const history = await pyResp.json() as any[];
    history.sort(
      (a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    sendJSON(res, 200, {
      patientName: name,
      toolId: match.tool,
      dataPoints: history.map((a: any) => ({
        date: (a.created_at || '').split('T')[0],
        riskLevel: a.risk_level,
        riskLabel: a.risk_label,
        summary: (a.summary_text || '').slice(0, 100),
      })),
    });
  } catch (err) {
    console.error('[Assessment] trend fetch error:', err);
    sendJSON(res, 200, { patientName: name, toolId: match.tool, dataPoints: [] });
  }
  return true;
}
