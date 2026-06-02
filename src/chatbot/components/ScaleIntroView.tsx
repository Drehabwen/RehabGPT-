/** Intro / welcome screen shown before starting the scale questionnaire. */

import React from 'react';
import { ClipboardList, Clock, Sparkles, Play } from 'lucide-react';
import type { ScaleTemplate, ScaleFriendlyMeta } from './ScaleInteractionCard.types';
import { ScaleCardShell } from './ScaleCardShell';

interface Props {
  template: ScaleTemplate;
  meta: ScaleFriendlyMeta;
  onStart: () => void;
}

export const ScaleIntroView: React.FC<Props> = ({ template, meta, onStart }) => (
  <ScaleCardShell>
    {/* Header */}
    <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-200">
          <ClipboardList size={15} />
        </div>
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block leading-none">了解孩子身体状况</span>
          <span className="text-xs font-black text-slate-800 mt-0.5 block">{meta.welcomeTitle}</span>
        </div>
      </div>
      <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 border border-emerald-100/50 px-2 py-0.5 rounded-full flex items-center gap-1">
        <Clock size={9} />
        仅需 {meta.duration}
      </span>
    </div>

    {/* Assistant bubble */}
    <div className="rounded-2xl bg-gradient-to-br from-emerald-500/[0.03] to-teal-500/[0.01] p-4 space-y-2.5 border border-emerald-500/[0.05] relative overflow-hidden">
      <div className="absolute right-0 bottom-0 opacity-[0.03] text-emerald-500 select-none pointer-events-none translate-x-4 translate-y-4">
        <Sparkles size={120} />
      </div>
      <div className="flex items-center gap-2">
        <div className="relative">
          <div className="absolute inset-0 bg-emerald-400/20 rounded-full animate-ping" />
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-[10px] font-black relative border border-white">
            柱
          </div>
        </div>
        <span className="text-[11px] font-black text-emerald-950">小柱助手：</span>
      </div>
      <p className="text-xs text-slate-600 leading-relaxed font-medium">
        您好呀！我是小柱😊 康复师让我帮忙了解一下孩子最近的情况。下面有几个简单的问题，您按实际感觉选就行——没什么对错的。填完后我会把结果告诉康复师，这样ta就能为宝贝调整最适合的训练方案啦！
      </p>
    </div>

    {/* Scale details card */}
    <div className={`rounded-2xl border p-4 space-y-3 bg-gradient-to-br ${meta.accentColor}`}>
      <h4 className="text-xs font-black text-slate-900">{template.name}</h4>
      <p className="text-[10px] text-slate-500 leading-relaxed font-medium">{meta.details}</p>

      <div className="pt-2.5 border-t border-slate-200/50 space-y-1.5">
        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">本次评定涵盖的核心维度：</div>
        <div className="flex flex-wrap gap-1">
          {meta.dimensions.map((dim, i) => (
            <span key={i} className="text-[9px] text-slate-600 bg-white border border-slate-200/80 px-2 py-0.5 rounded-lg font-bold shadow-sm">
              {dim}
            </span>
          ))}
        </div>
      </div>
    </div>

    {/* CTA */}
    <button
      type="button"
      onClick={onStart}
      className={`w-full py-3 rounded-2xl text-xs font-black text-white bg-gradient-to-r ${meta.themeGradient} shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-1.5`}
    >
      <Play size={11} fill="white" />
      我知道了，开始回答 ({template.questions.length}题)
    </button>
  </ScaleCardShell>
);
