import React from 'react';
import { AlertCircle, Dumbbell, Loader2 } from 'lucide-react';
import { useChatbotStore } from '../chatbot/store/useChatbotStore';
import { AppLayout } from '../chatbot/components/AppLayout';
import { useTreatmentPlan } from './hooks/useTreatmentPlan';
import { ParentPlanGuide } from '../components/assistant/ParentPlanGuide';

export const PrescriptionsPage: React.FC = () => {
  const patientId = useChatbotStore((s) => s.patientId);
  const patientName = useChatbotStore((s) => s.patientName);
  const { latestPlan, loading, error, refetch } = useTreatmentPlan(patientId);

  return (
    <AppLayout
      title={patientName ? `${patientName} 的训练方案` : '训练方案'}
      backPath="/chat"
    >
      {loading && (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-24 text-center">
          <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
          <span className="text-xs font-semibold text-slate-400">正在调取康复师方案...</span>
        </div>
      )}

      {!loading && error && (
        <div role="alert" aria-live="polite" className="flex items-start gap-3 rounded-3xl border border-red-100 bg-red-50/80 p-5 text-sm text-red-800 shadow-sm">
          <AlertCircle size={18} className="mt-0.5 flex-shrink-0 text-red-500" />
          <div className="flex-1">
            <p className="font-extrabold text-red-950">无法拉取训练方案</p>
            <p className="mt-1 text-xs font-medium leading-relaxed text-red-600">{error}</p>
            <button
              type="button"
              onClick={refetch}
              className="mt-3 inline-flex items-center justify-center rounded-xl bg-red-100 px-4 py-1.5 text-xs font-bold text-red-800 transition-all hover:bg-red-200 active:scale-95"
            >
              重新拉取
            </button>
          </div>
        </div>
      )}

      {!loading && !error && !latestPlan && (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-28 text-center text-slate-400/80">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/70 text-slate-400 shadow-sm">
            <Dumbbell size={32} strokeWidth={1.5} />
          </div>
          <p className="text-sm font-bold text-slate-600">康复师还没有下达训练方案</p>
          <p className="max-w-xs text-xs font-medium leading-relaxed text-slate-400">
            康复师下达后，这里会显示家长版说明，并保留原始处方供核对。
          </p>
        </div>
      )}

      {!loading && !error && latestPlan && <ParentPlanGuide plan={latestPlan} />}
    </AppLayout>
  );
};

export default PrescriptionsPage;
