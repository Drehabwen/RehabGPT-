import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BellRing, ClipboardList, Clock, X } from 'lucide-react';
import { getScaleDefinition, type PendingScale } from '../../api/scaleApi';

const STORAGE_PREFIX = 'qingyue-family-scale-notice';

function storageKey(patientId: string): string {
  return `${STORAGE_PREFIX}:${patientId}`;
}

function readNotifiedTaskIds(patientId: string): string[] {
  if (!patientId || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(storageKey(patientId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function writeNotifiedTaskIds(patientId: string, ids: string[]) {
  if (!patientId || typeof window === 'undefined') return;
  window.localStorage.setItem(storageKey(patientId), JSON.stringify(ids));
}

function formatAssignedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '刚刚下达';
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface FamilyScaleTaskNoticeProps {
  patientId: string;
  patientName?: string;
  pendingScales: PendingScale[];
  loading?: boolean;
  error?: string | null;
  onStartTask: (taskId: string) => void;
}

export const FamilyScaleTaskNotice: React.FC<FamilyScaleTaskNoticeProps> = ({
  patientId,
  patientName = '孩子',
  pendingScales,
  loading = false,
  error = null,
  onStartTask,
}) => {
  const [notifiedTaskIds, setNotifiedTaskIds] = useState<string[]>(() => readNotifiedTaskIds(patientId));

  useEffect(() => {
    setNotifiedTaskIds(readNotifiedTaskIds(patientId));
  }, [patientId]);

  const firstTask = pendingScales[0] ?? null;
  const activeTask = useMemo(
    () => pendingScales.find((task) => !notifiedTaskIds.includes(task.task_id)) ?? null,
    [pendingScales, notifiedTaskIds],
  );

  const rememberTask = (taskId: string) => {
    const next = Array.from(new Set([...notifiedTaskIds, taskId]));
    setNotifiedTaskIds(next);
    writeNotifiedTaskIds(patientId, next);
  };

  const handleLater = () => {
    if (!activeTask) return;
    rememberTask(activeTask.task_id);
  };

  const handleStart = (taskId: string) => {
    rememberTask(taskId);
    onStartTask(taskId);
  };

  if (!loading && pendingScales.length === 0 && !error) return null;

  const bannerDefinition = firstTask ? getScaleDefinition(firstTask.scale_id) : null;
  const modalDefinition = activeTask ? getScaleDefinition(activeTask.scale_id) : null;
  const bannerTitle = error && !loading && pendingScales.length === 0
    ? '暂时无法检查量表待办'
    : loading
      ? '正在检查康复师下达的量表'
      : `有 ${pendingScales.length} 个待完成评估`;

  return (
    <>
      <section className="mb-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <BellRing size={18} className="stroke-[2.4]" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-amber-950">
                {bannerTitle}
              </p>
              <p className="mt-1 truncate text-xs font-medium text-amber-800">
                {error
                  ? '待办检查暂时失败，稍后会自动重试'
                  : firstTask
                    ? `${bannerDefinition?.name || firstTask.scale_id} · ${formatAssignedAt(firstTask.created_at)}`
                    : '康复师下达后会在这里提醒'}
              </p>
            </div>
          </div>

          {firstTask && (
            <button
              type="button"
              onClick={() => handleStart(firstTask.task_id)}
              className="inline-flex h-10 flex-shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 text-xs font-extrabold text-white shadow-sm transition-all hover:bg-amber-700 active:scale-[0.98]"
            >
              立即填写
              <ArrowRight size={15} className="stroke-[2.5]" />
            </button>
          )}
        </div>
      </section>

      {activeTask && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center px-4 py-6" role="presentation">
          <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="family-scale-task-title"
            className="relative z-10 w-full max-w-md rounded-[24px] border border-white/80 bg-white p-5 shadow-[0_24px_70px_rgba(15,23,42,0.24)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <ClipboardList size={21} className="stroke-[2.4]" />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-emerald-700">
                    康复师新任务
                  </p>
                  <h2 id="family-scale-task-title" className="mt-0.5 text-lg font-black leading-tight text-slate-950">
                    请完成量表评估
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLater}
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                aria-label="关闭提醒"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-4">
              <p className="text-sm font-extrabold text-slate-900">
                {modalDefinition?.name || activeTask.scale_id}
              </p>
              <p className="mt-2 text-xs font-medium leading-6 text-slate-600">
                康复师已为{patientName}下达新的评估，请按实际情况填写。完成后结果会回传给康复师，用于后续跟进。
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-500">
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1">
                  <Clock size={13} />
                  预计 {modalDefinition?.estimatedMinutes || '?'} 分钟
                </span>
                <span className="rounded-full bg-white px-2.5 py-1">
                  {formatAssignedAt(activeTask.created_at)}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleLater}
                className="h-11 rounded-2xl border border-slate-200 bg-white text-sm font-extrabold text-slate-600 transition-colors hover:bg-slate-50 active:scale-[0.98]"
              >
                稍后
              </button>
              <button
                type="button"
                onClick={() => handleStart(activeTask.task_id)}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 text-sm font-extrabold text-white shadow-md shadow-emerald-600/15 transition-all hover:bg-emerald-700 active:scale-[0.98]"
              >
                立即填写
                <ArrowRight size={16} className="stroke-[2.5]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FamilyScaleTaskNotice;
