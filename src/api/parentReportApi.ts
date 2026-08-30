import { apiPost } from '../services/apiClient';
import type { Answers, RiskResult } from '../chatbot/types';

export interface ParentReportSubmitPayload {
  patient_id: string;
  patient_name?: string | null;
  session_id?: string | null;
  report_type: string;
  risk_level: string;
  risk_label: string;
  summary_text: string;
  recommendation?: string | null;
  payload: {
    total: number;
    maxScore: number;
    level: string;
    levelLabel: string;
    urgency: string;
    factors: RiskResult['factors'];
    answers: Answers;
  };
  source: 'parent';
}

export interface ParentReportSubmitResponse {
  report_id: string;
  patient_id: string;
  session_id: string;
  report_type: string;
  submitted_at: string;
}

export async function submitParentReport(
  payload: ParentReportSubmitPayload,
): Promise<ParentReportSubmitResponse> {
  return apiPost<ParentReportSubmitResponse>('/api/integration/parent-report/submit', payload);
}
