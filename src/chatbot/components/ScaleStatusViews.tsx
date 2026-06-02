/** Status screens: success, submitting, error. */

import React from 'react';
import { CheckCircle2, Loader2, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import type { ScaleAssessmentData } from './ScaleInteractionCard.types';

export const ScaleSuccessView: React.FC<{ data: ScaleAssessmentData }> = ({ data }) => (
  <div className="rounded-3xl border border-emerald-100 bg-gradient-to-b from-emerald-50/50 to-teal-50/30 p-6 text-center shadow-lg shadow-emerald-100/20 backdrop-blur-lg">
    <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-3 border border-emerald-200">
      <CheckCircle2 size={30} className="text-emerald-500 animate-pulse" />
    </div>
    <h3 className="text-sm font-black text-emerald-800">问卷已提交成功！</h3>
    <p className="text-[11px] text-emerald-600 mt-1 leading-relaxed">
      您填的信息已经发送给康复师啦，这样ta就能更了解孩子的情况，为宝贝安排好下一步的训练方案😊
    </p>

    <div className="mt-4 rounded-2xl bg-white/90 border border-emerald-100/50 p-4 space-y-3 shadow-sm">
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-500 font-bold">{data.scaleName}</span>
        <span className="font-extrabold text-emerald-600 tabular-nums bg-emerald-50 border border-emerald-200/50 px-2.5 py-0.5 rounded-full">
          {data.totalScore} / {data.maxScore} 分
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100/80 text-center">
        {([
          ['疼痛', data.dimensions.pain],
          ['功能', data.dimensions.functionActive],
          ['体态', data.dimensions.selfImage],
          ['心理', data.dimensions.mentalHealth],
        ] as const).map(([label, value]) => (
          <div key={label} className="bg-slate-50/50 p-1.5 rounded-xl border border-slate-100">
            <div className="text-[9px] text-slate-400 font-bold">{label}</div>
            <span className="text-xs font-black text-slate-700">{value}</span>
          </div>
        ))}
      </div>
    </div>

    <p className="text-[10px] text-slate-400 mt-4 flex items-center justify-center gap-1 bg-white/40 py-1.5 rounded-lg border border-slate-200/40">
      <Sparkles size={10} className="text-amber-500 animate-spin" />
      信息已安全保存，康复师会及时查看的😊
    </p>
  </div>
);

export const ScaleSubmittingView: React.FC = () => (
  <div className="rounded-3xl border border-emerald-100 bg-white/90 p-8 text-center shadow-lg backdrop-blur-lg flex flex-col items-center justify-center min-h-[220px]">
    <Loader2 size={36} className="text-emerald-500 animate-spin mb-4" />
    <h4 className="text-xs font-bold text-slate-800">正在保存您的回答</h4>
    <p className="text-[10px] text-slate-400 mt-1.5">马上就好了，请稍等一下哦😊</p>
  </div>
);

export const ScaleErrorView: React.FC<{
  errorMsg: string;
  onRetry: () => void;
}> = ({ errorMsg, onRetry }) => (
  <div className="rounded-3xl border border-rose-100 bg-rose-50/40 p-6 text-center shadow-lg backdrop-blur-lg">
    <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-2.5">
      <AlertCircle size={26} className="text-rose-500" />
    </div>
    <h4 className="text-xs font-black text-rose-800">提交出了一点小问题</h4>
    <p className="text-[10px] text-rose-600 mt-1 leading-relaxed">{errorMsg}</p>
    <button
      onClick={onRetry}
      className="mt-4 inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold text-slate-600 border border-slate-200 bg-white hover:bg-slate-50 transition-all active:scale-[0.98] shadow-sm"
    >
      <RefreshCw size={12} className="animate-spin" />
      再试一次 🔄
    </button>
  </div>
);
