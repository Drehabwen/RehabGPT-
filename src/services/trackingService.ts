/**
 * trackingService — 打卡数据上传 & 历史拉取
 *
 * POST /api/integration/tracking/submit
 * GET  /api/integration/tracking/{patient_id}
 */

import { apiPost, apiGet } from './apiClient';
import type { TrackingSubmitPayload } from './types';

export interface TrackingRecord {
  id: number;
  patient_id: string;
  patient_name: string | null;
  tracking_date: string;
  exercises_completed: Array<{ name: string; duration: number; completed: boolean }>;
  total_duration_min: number;
  symptoms: Record<string, unknown>;
  notes: string | null;
  submitted_at: string;
}

/**
 * 提交每日打卡数据到后端。
 * 失败时抛出异常，由调用方决定是否重试。
 */
export async function submit(payload: TrackingSubmitPayload): Promise<void> {
  await apiPost('/api/integration/tracking/submit', payload);
}

/**
 * 拉取患者历史打卡记录。
 */
export async function getHistory(patientId: string): Promise<TrackingRecord[]> {
  try {
    return await apiGet(`/api/integration/tracking/${encodeURIComponent(patientId)}`);
  } catch (err) {
    console.warn('[trackingService] Failed to fetch server history:', err);
    return [];
  }
}
