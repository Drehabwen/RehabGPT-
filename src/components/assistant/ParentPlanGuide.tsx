import React, { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Clock, FileText, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import type { TreatmentPlan } from '../../services/types';
import { getParentPlanExplanation } from '../../utils/parentPlanExplanation';

interface ParentPlanGuideProps {
  plan: TreatmentPlan;
}

function dosageItems(dosage: ReturnType<typeof getParentPlanExplanation>['exercises'][number]['dosage']) {
  return [
    dosage.sets ? `组数 ${dosage.sets}` : null,
    dosage.reps ? `次数 ${dosage.reps}` : null,
    dosage.duration ? `时长 ${dosage.duration}` : null,
    dosage.frequency ? dosage.frequency : null,
  ].filter((item): item is string => Boolean(item));
}

function renderMarkdownLite(content: string): string {
  return content
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-extrabold mt-4 mb-2 text-[var(--text-primary)]">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-lg font-extrabold mt-5 mb-3 text-[var(--text-primary)]">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-xl font-extrabold mt-6 mb-3 text-[var(--text-primary)]">$1</h1>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 text-[var(--text-secondary)]">$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-4 text-[var(--text-secondary)]">$1. $2</li>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-extrabold text-[var(--text-primary)]">$1</strong>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
}

export const ParentPlanGuide: React.FC<ParentPlanGuideProps> = ({ plan }) => {
  const explanation = useMemo(() => getParentPlanExplanation(plan), [plan]);

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-emerald-100 bg-emerald-50/80 p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[11px] font-extrabold text-emerald-700">
              <Sparkles size={13} className="fill-emerald-500/20" />
              家长版说明
            </div>
            <h2 className="text-xl font-black leading-tight text-slate-950">
              {explanation.parent_title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm font-medium leading-7 text-slate-700">
              {explanation.today_focus}
            </p>
          </div>
          <div className="inline-flex h-10 flex-shrink-0 items-center gap-1.5 rounded-2xl bg-white px-3 text-xs font-extrabold text-slate-700 shadow-sm">
            <Clock size={15} className="text-emerald-700" />
            预计 {explanation.estimated_minutes} 分钟
          </div>
        </div>
      </section>

      <section className="space-y-3">
        {explanation.exercises.map((exercise, index) => {
          const dosage = dosageItems(exercise.dosage);
          return (
            <article
              key={`${exercise.name}-${index}`}
              className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-sm font-black text-emerald-800">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-black leading-tight text-slate-950">
                    {exercise.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium leading-6 text-slate-600">
                    {exercise.purpose}
                  </p>

                  {dosage.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {dosage.map((item) => (
                        <span
                          key={item}
                          className="rounded-full bg-slate-50 px-3 py-1 text-[11px] font-extrabold text-slate-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-black text-slate-900">
                        <CheckCircle2 size={15} className="text-emerald-600" />
                        怎么做
                      </p>
                      <ol className="space-y-2">
                        {exercise.how_to_do.map((step, stepIndex) => (
                          <li key={step} className="flex gap-2 text-xs font-medium leading-6 text-slate-600">
                            <span className="mt-1 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-black text-slate-500">
                              {stepIndex + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-black text-slate-900">
                        <ShieldCheck size={15} className="text-amber-600" />
                        注意事项
                      </p>
                      <ul className="space-y-2">
                        {exercise.cautions.map((item) => (
                          <li key={item} className="text-xs font-medium leading-6 text-slate-600">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {exercise.child_tips && exercise.child_tips.length > 0 && (
                    <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3">
                      <p className="text-[11px] font-black text-slate-700">孩子不配合时</p>
                      <p className="mt-1 text-xs font-medium leading-6 text-slate-600">
                        {exercise.child_tips[0]}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-3xl border border-red-100 bg-red-50/80 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-black text-red-900">
            <AlertTriangle size={16} />
            先暂停训练
          </p>
          <ul className="space-y-2">
            {explanation.stop_conditions.map((item) => (
              <li key={item} className="text-xs font-medium leading-6 text-red-800">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-amber-100 bg-amber-50/80 p-4">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-black text-amber-950">
            <MessageCircle size={16} />
            联系康复师
          </p>
          <ul className="space-y-2">
            {explanation.contact_therapist_when.map((item) => (
              <li key={item} className="text-xs font-medium leading-6 text-amber-900">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <details className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-black text-slate-800">
          <FileText size={16} className="text-slate-500" />
          康复师原始处方
        </summary>
        <div
          className="mt-4 whitespace-pre-wrap text-sm font-medium leading-7 text-slate-700"
          dangerouslySetInnerHTML={{ __html: renderMarkdownLite(plan.plan_content) }}
        />
      </details>
    </div>
  );
};

export default ParentPlanGuide;
