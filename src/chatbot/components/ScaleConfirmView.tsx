/** Review/confirm screen — shows all answers before final submission. */

import React from 'react';
import { CheckCircle2, Edit2, ChevronRightCircle } from 'lucide-react';
import type { ScaleQuestion } from './ScaleInteractionCard.types';
import { ScaleCardShell } from './ScaleCardShell';

interface Props {
  questions: ScaleQuestion[];
  answers: Record<number, { score: number; text: string }>;
  questionsCount: number;
  onEdit: (qIndex: number) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export const ScaleConfirmView: React.FC<Props> = ({
  questions,
  answers,
  questionsCount,
  onEdit,
  onSubmit,
  onReset,
}) => (
  <ScaleCardShell>
    {/* Header */}
    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-200">
          <CheckCircle2 size={15} />
        </div>
        <div>
          <span className="text-[10px] text-slate-400 font-bold block leading-none">检查一下回答</span>
          <span className="text-xs font-black text-slate-800 mt-0.5 block">看看有没有需要改的</span>
        </div>
      </div>
      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100/50 px-2.5 py-0.5 rounded-full">
        已完成 {questionsCount}/{questionsCount} 题
      </span>
    </div>

    {/* Tip */}
    <div className="bg-emerald-50/50 border border-emerald-100/30 rounded-xl p-3 flex items-start gap-2">
      <span className="text-xs mt-0.5">💡</span>
      <p className="text-[10px] text-slate-500 leading-normal font-medium">
        如果发现有选错的，<span className="text-emerald-600 font-bold mx-0.5 underline">直接点</span>下面的题目就能回去改啦
      </p>
    </div>

    {/* Answer list */}
    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
      {questions.map((q, idx) => {
        const answer = answers[q.id];
        return (
          <div
            key={q.id}
            onClick={() => onEdit(idx)}
            className="w-full text-left p-3 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-emerald-50/30 hover:border-emerald-200/50 transition-all duration-150 cursor-pointer flex flex-col space-y-1.5 group active:scale-[0.99] relative overflow-hidden"
          >
            <div className="flex justify-between items-start gap-2">
              <span className="text-[10px] font-black text-slate-700 leading-normal line-clamp-2 flex-1">
                Q{idx + 1}. {q.text}
              </span>
              <span className="text-[8px] font-bold text-slate-400 group-hover:text-emerald-600 shrink-0 transition-colors flex items-center gap-0.5">
                <Edit2 size={8} />
                修改
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-100/60 px-2.5 py-0.5 rounded-lg text-[10px]">
                {answer?.text || '未作答'}
              </span>
              <span className="text-[9px] text-slate-400 font-medium bg-slate-100 px-2 py-0.5 rounded-md">
                得分: {answer?.score || 0}分
              </span>
            </div>
          </div>
        );
      })}
    </div>

    {/* Actions */}
    <div className="space-y-2 pt-2.5 border-t border-slate-100">
      <button
        type="button"
        onClick={onSubmit}
        className="w-full py-3 rounded-2xl text-xs font-black text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-md shadow-emerald-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
      >
        <ChevronRightCircle size={13} fill="white" className="text-emerald-500" />
        没问题，提交给康复师
      </button>

      <button
        type="button"
        onClick={onReset}
        className="w-full py-2.5 rounded-2xl text-[10px] font-bold text-slate-400 hover:text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 transition-colors"
      >
        重新填一遍
      </button>
    </div>
  </ScaleCardShell>
);
