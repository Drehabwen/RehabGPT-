/**
 * 患者日常追踪状态管理
 * 
 * 管理每日/每周追踪数据、趋势分析、预警生成
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
// Phase D: 结构化上下文同步
import { useChildContextStore } from '../../context';
import { submit as submitTracking, getHistory } from '../../services/trackingService';
import type {
  DailyTracking,
  WeeklyTracking,
  TrackingAlert,
  TrackingSummary,
  TherapistReport,
  PainRecord,
  ExerciseRecord,
  BraceRecord,
} from '../types';

// ── Store 状态 ──

interface TrackingState {
  // 当前患者
  patientId: string | null;
  patientName: string | null;

  // 追踪数据
  dailyRecords: DailyTracking[];
  weeklyRecords: WeeklyTracking[];
  alerts: TrackingAlert[];

  // UI 状态
  isSubmitting: boolean;
  lastSubmitted: string | null; // ISO date
  syncErrors: Record<string, string>; // recordId → error message，用于展示同步失败

  // Actions
  setPatient: (id: string, name: string) => void;
  submitDaily: (data: Omit<DailyTracking, 'id' | 'patientId' | 'createdAt'>) => Promise<void>;
  submitWeekly: (data: Omit<WeeklyTracking, 'id' | 'patientId' | 'createdAt'>) => void;
  retrySync: (recordId: string) => Promise<void>;
  clearSyncError: (recordId: string) => void;
  resolveAlert: (alertId: string) => void;
  getTodayRecord: () => DailyTracking | undefined;
  getThisWeekRecord: () => WeeklyTracking | undefined;
  getSummary: (days?: number) => TrackingSummary;
  getWeekCompletion: () => Array<{ day: string; label: string; completed: boolean; isToday: boolean }>;
  getAlerts: (unresolvedOnly?: boolean) => TrackingAlert[];
  loadServerHistory: () => Promise<void>;
  clearData: () => void;
}

// ── 辅助函数 ──

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function getWeekStart(date: string): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().split('T')[0];
}

function generateAlerts(record: DailyTracking): TrackingAlert[] {
  const alerts: TrackingAlert[] = [];

  // 疼痛预警
  if (record.pain.hasPain && record.pain.level >= 7) {
    alerts.push({
      id: nanoid(8),
      type: 'pain_increase',
      severity: 'high',
      message: `今日疼痛程度较高（${record.pain.level}/10），建议联系康复师`,
      date: record.date,
      resolved: false,
    });
  }

  // 训练缺失预警
  if (!record.exercise.completed) {
    alerts.push({
      id: nanoid(8),
      type: 'exercise_missed',
      severity: 'medium',
      message: '今日未完成康复训练',
      date: record.date,
      resolved: false,
    });
  }

  // 支具佩戴预警
  if (record.brace.worn && record.brace.hours < 12) {
    alerts.push({
      id: nanoid(8),
      type: 'brace_missed',
      severity: 'medium',
      message: `今日支具佩戴时间不足（${record.brace.hours}小时，建议16小时）`,
      date: record.date,
      resolved: false,
    });
  }

  // 皮肤问题预警
  if (record.brace.skinIssue && record.brace.skinIssue !== '无') {
    alerts.push({
      id: nanoid(8),
      type: 'skin_issue',
      severity: record.brace.skinIssue === '破皮' ? 'high' : 'medium',
      message: `支具相关皮肤问题：${record.brace.skinIssue}`,
      date: record.date,
      resolved: false,
    });
  }

  // 异常症状预警
  if (record.abnormalSymptoms.length > 0) {
    alerts.push({
      id: nanoid(8),
      type: 'abnormal_symptom',
      severity: 'high',
      message: `出现异常症状：${record.abnormalSymptoms.join('、')}`,
      date: record.date,
      resolved: false,
    });
  }

  // 情绪预警
  if (record.mood <= 2) {
    alerts.push({
      id: nanoid(8),
      type: 'mood_low',
      severity: 'low',
      message: '今日情绪状态较低，建议关注心理状态',
      date: record.date,
      resolved: false,
    });
  }

  return alerts;
}

// ── Store 实现 ──

export const useTrackingStore = create<TrackingState>()(
  persist(
    (set, get) => ({
      // 初始状态
      patientId: null,
      patientName: null,
      dailyRecords: [],
      weeklyRecords: [],
      alerts: [],
      isSubmitting: false,
      lastSubmitted: null,
      syncErrors: {},

      // 设置患者
      setPatient: (id, name) => {
        set({ patientId: id, patientName: name });
      },

      // 提交每日追踪
      submitDaily: async (data) => {
        const state = get();
        if (!state.patientId) return;

        const record: DailyTracking = {
          ...data,
          id: nanoid(8),
          patientId: state.patientId,
          createdAt: Date.now(),
        };

        // 生成预警
        const newAlerts = generateAlerts(record);

        set((s) => ({
          dailyRecords: [...s.dailyRecords, record],
          alerts: [...s.alerts, ...newAlerts],
          lastSubmitted: data.date,
          isSubmitting: false,
        }));

        // Phase D: 更新 ChildContext 进度
        try {
          const childCtxStore = useChildContextStore.getState();
          const ctx = childCtxStore.context;
          const now = new Date().toISOString().split('T')[0];

          // 计算连续打卡天数
          const lastDate = ctx.progress.lastCheckinDate;
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];
          const isConsecutive = lastDate === yesterdayStr || lastDate === now;
          const streakDays = isConsecutive ? ctx.progress.streakDays + 1 : 1;

          // 计算完成率
          const completedDays = ctx.progress.completedDays + 1;
          const totalDays = Math.max(ctx.progress.totalPlanDays, completedDays);
          const complianceRate = Math.round((completedDays / totalDays) * 100);

          // 计算疼痛趋势（近7天）
          const painLevel = data.pain?.hasPain ? data.pain.level || 0 : 0;
          childCtxStore.updateProgress({
            completedDays,
            streakDays,
            lastCheckinDate: now,
            avgPainLevel: painLevel,
            painTrend: painLevel > ctx.progress.avgPainLevel ? 'worsening' : painLevel < ctx.progress.avgPainLevel ? 'improving' : 'stable',
            recentMood: data.mood != null ? [String(data.mood)] : [],
            complianceRate,
          });
        } catch (err) {
          console.warn('[TrackingStore] ChildContext update failed:', err);
        }

        // Phase 3: 同步到后端（失败记录到 syncErrors，支持重试）
        try {
          await submitTracking({
            patient_id: state.patientId,
            patient_name: state.patientName,
            tracking_date: data.date,
            exercises_completed: data.exercise.completed
              ? [{ name: '康复训练', duration: data.exercise.duration, completed: true }]
              : [],
            total_duration_min: data.exercise.completed ? data.exercise.duration : 0,
            symptoms: {
              pain_level: data.pain.hasPain ? data.pain.level : 0,
              pain_location: data.pain.hasPain ? data.pain.location.join('、') : '',
              abnormal_symptoms: data.abnormalSymptoms,
              mood: data.mood,
            },
            notes: data.notes || '',
          });
          // 同步成功，清除该日期的错误
          set((s) => {
            const next = { ...s.syncErrors };
            delete next[data.date];
            return { syncErrors: next };
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : '同步失败';
          set((s) => ({
            syncErrors: { ...s.syncErrors, [data.date]: msg },
          }));
          console.warn(`[TrackingStore] Sync failed for ${data.date}:`, msg);
        }
      },

      // 提交每周追踪
      submitWeekly: (data) => {
        const state = get();
        if (!state.patientId) return;

        const record: WeeklyTracking = {
          ...data,
          id: nanoid(8),
          patientId: state.patientId,
          createdAt: Date.now(),
        };

        set((s) => ({
          weeklyRecords: [...s.weeklyRecords, record],
          lastSubmitted: data.weekStart,
          isSubmitting: false,
        }));
      },

      // 解决预警
      resolveAlert: (alertId) => {
        set((s) => ({
          alerts: (s.alerts || []).map((a) =>
            a.id === alertId ? { ...a, resolved: true } : a
          ),
        }));
      },

      // 重试同步失败的单日记录
      retrySync: async (recordId) => {
        const state = get();
        const record = state.dailyRecords.find((r) => r.id === recordId);
        if (!record || !state.patientId) return;

        try {
          await submitTracking({
            patient_id: state.patientId,
            patient_name: state.patientName,
            tracking_date: record.date,
            exercises_completed: record.exercise.completed
              ? [{ name: '康复训练', duration: record.exercise.duration, completed: true }]
              : [],
            total_duration_min: record.exercise.completed ? record.exercise.duration : 0,
            symptoms: {
              pain_level: record.pain.hasPain ? record.pain.level : 0,
              pain_location: record.pain.hasPain ? record.pain.location.join('、') : '',
              abnormal_symptoms: record.abnormalSymptoms,
              mood: record.mood,
            },
            notes: record.notes || '',
          });
          set((s) => {
            const next = { ...s.syncErrors };
            delete next[record.date];
            return { syncErrors: next };
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : '重试失败';
          set((s) => ({
            syncErrors: { ...s.syncErrors, [record.date]: msg },
          }));
          throw err;
        }
      },

      // 清除单日同步错误
      clearSyncError: (recordId) => {
        const record = get().dailyRecords.find((r) => r.id === recordId);
        if (!record) return;
        set((s) => {
          const next = { ...s.syncErrors };
          delete next[record.date];
          return { syncErrors: next };
        });
      },

      // 从服务器拉取历史打卡，合并到本地（去重）
      loadServerHistory: async () => {
        const state = get();
        if (!state.patientId) return;

        try {
          const serverRecords = await getHistory(state.patientId);
          const localDates = new Set(state.dailyRecords.map((r) => r.date));

          const newRecords: DailyTracking[] = [];
          for (const sr of serverRecords) {
            if (localDates.has(sr.tracking_date)) continue; // 本地已有，跳过
            const synched: DailyTracking = {
              id: `svr_${sr.id}`,
              patientId: state.patientId!,
              date: sr.tracking_date,
              pain: {
                id: `svr_p_${sr.id}`,
                date: sr.tracking_date,
                hasPain: (sr.symptoms as any)?.pain_level > 0,
                level: (sr.symptoms as any)?.pain_level || 0,
                location: (sr.symptoms as any)?.pain_location?.split('、') || [],
              },
              exercise: {
                id: `svr_e_${sr.id}`,
                date: sr.tracking_date,
                completed: sr.total_duration_min > 0,
                exercises: [],
                duration: sr.total_duration_min,
              },
              brace: {
                id: `svr_b_${sr.id}`,
                date: sr.tracking_date,
                worn: false,
                hours: 0,
                comfort: 3,
                skinIssue: '无',
              },
              mood: (sr.symptoms as any)?.mood || 3,
              sleep: 3,
              abnormalSymptoms: (sr.symptoms as any)?.abnormal_symptoms || [],
              notes: sr.notes || '',
              createdAt: new Date(sr.submitted_at).getTime(),
            };
            newRecords.push(synched);
          }

          if (newRecords.length > 0) {
            set((s) => ({
              dailyRecords: [...s.dailyRecords, ...newRecords],
            }));
            console.log(`[TrackingStore] Loaded ${newRecords.length} records from server`);
          }
        } catch (err) {
          console.warn('[TrackingStore] Failed to load server history:', err);
        }
      },

      // 获取今日记录
      getTodayRecord: () => {
        const today = getToday();
        return (get().dailyRecords || []).find((r) => r.date === today);
      },

      // 获取本周记录
      getThisWeekRecord: () => {
        const weekStart = getWeekStart(getToday());
        return get().weeklyRecords.find((r) => r.weekStart === weekStart);
      },

      // 获取汇总数据
      getSummary: (days = 7) => {
        const state = get();
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - days);

        const safeDays = Math.max(days, 1);
        const records = (state.dailyRecords || []).filter(
          (r) => r && r.date && new Date(r.date) >= startDate && new Date(r.date) <= endDate
        );

        const dates = records.map((r) => r.date);
        const painLevels = records.map((r) => {
          if (!r || !r.pain) return 0;
          return r.pain.hasPain ? r.pain.level || 0 : 0;
        });
        const exerciseCompleted = records.map((r) => {
          if (!r || !r.exercise) return false;
          return !!r.exercise.completed;
        });
        const exerciseDurations = records.map((r) => {
          if (!r || !r.exercise) return 0;
          return r.exercise.duration || 0;
        });
        const braceHours = records.map((r) => {
          if (!r || !r.brace) return 0;
          return r.brace.worn ? r.brace.hours || 0 : 0;
        });

        const exerciseDays = exerciseCompleted.filter(Boolean).length;
        const braceDays = braceHours.filter((h) => h > 0).length;

        return {
          patientId: state.patientId || '',
          patientName: state.patientName || '',
          period: {
            start: startDate.toISOString().split('T')[0],
            end: endDate.toISOString().split('T')[0],
          },
          painTrend: { dates, levels: painLevels },
          exerciseTrend: {
            dates,
            completed: exerciseCompleted,
            durations: exerciseDurations,
          },
          braceTrend: { dates, hours: braceHours },
          adherence: {
            exercise: Math.round((exerciseDays / safeDays) * 100),
            brace: Math.round((braceDays / safeDays) * 100),
          },
          abnormalCount: records.filter((r) => {
            if (!r || !r.abnormalSymptoms) return false;
            return r.abnormalSymptoms.length > 0;
          }).length,
          alerts: (state.alerts || []).filter((a) => a && !a.resolved),
        };
      },

      // 获取本周 7 天完成状态
      getWeekCompletion: () => {
        const state = get();
        const today = new Date();
        const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
        const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        const monday = new Date(today);
        monday.setDate(today.getDate() + mondayOffset);

        const dayLabels = ['一', '二', '三', '四', '五', '六', '日'];
        const todayStr = today.toISOString().split('T')[0];
        const safeRecords = state.dailyRecords || [];

        return dayLabels.map((label, i) => {
          const date = new Date(monday);
          date.setDate(monday.getDate() + i);
          const dateStr = date.toISOString().split('T')[0];
          const hasRecord = safeRecords.some((r) => r.date === dateStr);

          return {
            day: label,
            label,
            completed: hasRecord,
            isToday: dateStr === todayStr,
          };
        });
      },

      // 获取预警
      getAlerts: (unresolvedOnly = true) => {
        const alerts = get().alerts || [];
        return unresolvedOnly ? alerts.filter((a) => a && !a.resolved) : alerts;
      },

      // 清除数据
      clearData: () => {
        set({
          dailyRecords: [],
          weeklyRecords: [],
          alerts: [],
          lastSubmitted: null,
          syncErrors: {},
        });
      },
    }),
    {
      name: 'tracking-storage',
      partialize: (state) => ({
        patientId: state.patientId,
        patientName: state.patientName,
        dailyRecords: state.dailyRecords,
        weeklyRecords: state.weeklyRecords,
        alerts: state.alerts,
        lastSubmitted: state.lastSubmitted,
      }),
    }
  )
);
