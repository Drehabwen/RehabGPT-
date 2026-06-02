/**
 * scaleService — 量表任务
 *
 * GET  /api/integration/scale/pending/{patientId}
 * GET  /api/integration/scale/results/by-patient/{patientId}
 * POST /api/integration/scale/submit
 */

import { apiGet, apiPost, ApiError } from './apiClient';
import type { PendingScale, ScaleSubmitPayload, ScaleSubmitResponse } from './types';

/**
 * 量表结果（来自服务端返回的已完成量表记录）
 */
export interface ScaleResultRecord {
  task_id: string;
  patient_id: string;
  session_id: string;
  scale_id: string;
  status: string;
  scale_data: {
    scaleId: string;
    scaleName: string;
    filledBy: string;
    totalScore?: number;
    maxScore?: number;
    percentageScore?: number;
    dimensions?: Record<string, number>;
    answers?: Array<{
      questionId: string | number;
      questionText: string;
      category?: string;
      score?: number;
      answerText: string;
    }>;
  } | null;
  created_at: string;
  submitted_at: string | null;
}

/**
 * 获取患者待处理的量表任务列表。
 */
export async function getPending(patientId: string): Promise<PendingScale[]> {
  return apiGet<PendingScale[]>(
    `/api/integration/scale/pending/${encodeURIComponent(patientId)}`,
  );
}

/**
 * 获取患者已完成的所有量表结果列表。
 * @returns 量表结果数组，404 或患者不存在时返回空数组
 */
export async function getResultsByPatient(
  patientId: string,
  signal?: AbortSignal,
): Promise<ScaleResultRecord[]> {
  try {
    return await apiGet<ScaleResultRecord[]>(
      `/api/integration/scale/results/by-patient/${encodeURIComponent(patientId)}`,
      signal,
    );
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return [];
    }
    throw err;
  }
}

/**
 * 提交量表填写结果。
 */
export async function submitScale<T = unknown>(
  payload: ScaleSubmitPayload<T>,
): Promise<ScaleSubmitResponse> {
  return apiPost<ScaleSubmitResponse>('/api/integration/scale/submit', payload);
}
