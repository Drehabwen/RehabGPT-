/**
 * ResultPage — 康复师评估报告
 *
 * 数据源优先级：
 * 1. GET /api/integration/assessment/summary/{patientId}（康复师推送的评估摘要）
 * 2. useAgentStore.riskResult（本地自筛结果，过渡期兼容）
 * 3. 空状态："等待康复师完成评估"
 */

import React, { useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, MessageCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useChatbotStore } from '../chatbot/store/useChatbotStore';
import { useAgentStore } from '../chatbot/store/useAgentStore';
import { useAssessmentSummary } from './hooks/useAssessmentSummary';
import { RiskResult } from '../chatbot/components/RiskResult';
import { AppLayout } from '../chatbot/components/AppLayout';
import type { AssessmentSummary } from '../services/types';
import { submitParentReport } from '../api/parentReportApi';

/** risk_level → 展示用的颜色和标签 */
function riskLevelMeta(level: string) {
  switch (level) {
    case 'high':   return { bg: 'bg-rose-50 border-rose-200 text-rose-700', label: '需关注', icon: AlertTriangle, iconCls: 'text-rose-500' };
    case 'medium': return { bg: 'bg-amber-50 border-amber-200 text-amber-700', label: '中等风险', icon: AlertTriangle, iconCls: 'text-amber-500' };
    case 'low':    return { bg: 'bg-emerald-50 border-emerald-200 text-emerald-700', label: '低风险', icon: CheckCircle2, iconCls: 'text-emerald-500' };
    default:       return { bg: 'bg-slate-50 border-slate-200 text-slate-600', label: '待评估', icon: Info, iconCls: 'text-slate-400' };
  }
}

/** 渲染 API 评估摘要 */
const AssessmentSummaryView: React.FC<{ data: AssessmentSummary }> = ({ data }) => {
  const meta = riskLevelMeta(data.risk_level);
  const Icon = meta.icon;

  return (
    <div className="space-y-4">
      {/* Risk badge */}
      <div className={`flex items-center gap-2 px-4 py-3 rounded-2xl border ${meta.bg}`}>
        <Icon size={20} className={meta.iconCls} />
        <div>
          <span className="text-sm font-extrabold">{data.risk_label || meta.label}</span>
          <span className="text-xs text-slate-400 ml-2">
            {data.created_at ? data.created_at.split('T')[0] : '最近'}
          </span>
        </div>
      </div>

      {/* Summary text — 优先展示 DeepSeek 翻译后的家长友好版本 */}
      {(data.translated_summary_text || data.summary_text) && (
        <div className="rounded-2xl border border-slate-100 bg-white p-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">评估摘要</h3>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
            {data.translated_summary_text || data.summary_text}
          </p>
        </div>
      )}

      {/* Concerns */}
      {data.concerns && data.concerns.length > 0 && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
          <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <AlertTriangle size={12} />
            需关注的问题
          </h3>
          <ul className="space-y-1">
            {data.concerns.map((c, i) => (
              <li key={i} className="text-sm text-slate-700 flex items-start gap-1.5">
                <span className="text-rose-400 mt-1 shrink-0">•</span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommendations */}
      {data.recommendations && data.recommendations.length > 0 && (
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
          <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <CheckCircle2 size={12} />
            康复师建议
          </h3>
          <ul className="space-y-1">
            {data.recommendations.map((r, i) => (
              <li key={i} className="text-sm text-slate-700 flex items-start gap-1.5">
                <span className="text-emerald-400 mt-1 shrink-0">•</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export const ResultPage: React.FC = () => {
  const navigate = useNavigate();
  const patientId = useChatbotStore((s) => s.patientId);
  const patientName = useChatbotStore((s) => s.patientName);
  const riskResult = useAgentStore((s) => s.riskResult);
  const answers = useAgentStore((s) => s.answers);
  const patientSessionId = useAgentStore((s) => s.patientSessionId);
  const patientAge = (answers.age as number) || null;
  const reportSyncKeyRef = useRef<string | null>(null);

  const { assessment, loading } = useAssessmentSummary(patientId);

  // 优先使用 API 评估摘要，其次使用本地自筛结果
  const hasAssessment = !!assessment;
  const hasRiskResult = !!riskResult;
  const hasAnyData = hasAssessment || hasRiskResult;

  useEffect(() => {
    if (!patientId || !riskResult || hasAssessment) return;

    const sessionId = patientSessionId || (answers.screening_session_id as string | undefined) || `parent_${patientId}`;
    const syncKey = `parent-report:${patientId}:${sessionId}:${riskResult.level}:${riskResult.total}`;
    if (reportSyncKeyRef.current === syncKey || window.localStorage.getItem(syncKey) === 'synced') return;
    reportSyncKeyRef.current = syncKey;

    submitParentReport({
      patient_id: patientId,
      patient_name: patientName || null,
      session_id: sessionId,
      report_type: 'self_screening',
      risk_level: riskResult.level,
      risk_label: riskResult.levelLabel,
      summary_text: riskResult.recommendation,
      recommendation: riskResult.recommendation,
      payload: {
        total: riskResult.total,
        maxScore: 160,
        level: riskResult.level,
        levelLabel: riskResult.levelLabel,
        urgency: riskResult.urgency,
        factors: riskResult.factors,
        answers,
      },
      source: 'parent',
    })
      .then(() => {
        window.localStorage.setItem(syncKey, 'synced');
      })
      .catch((err) => {
        reportSyncKeyRef.current = null;
        console.warn('[ParentReport] submit failed:', err);
      });
  }, [answers, hasAssessment, patientId, patientName, patientSessionId, riskResult]);

  if (!hasAnyData) {
    return (
      <AppLayout title="评估报告" backPath="/chat">
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <div className="w-16 h-16 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] flex items-center justify-center mb-5">
            <HeartPulse className="w-8 h-8" />
          </div>
          <h2 className="text-base font-extrabold text-[var(--text-primary)] mb-2">
            等待康复师完成评估
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6 max-w-xs leading-relaxed">
            康复师正在为孩子进行专业评估，完成后报告将自动推送到这里
          </p>
          <button
            onClick={() => navigate('/chat')}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-bold text-sm transition-all hover:shadow-lg hover:shadow-emerald-500/15 active:scale-[0.98] cursor-pointer"
          >
            <MessageCircle size={16} />
            返回首页咨询小柱
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="评估报告" backPath="/chat">
      {/* Patient info card */}
      <div className="rounded-3xl border border-white/80 bg-white/70 shadow-sm px-5 py-4 mb-4 backdrop-blur-md flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-700 font-bold">
          {patientName?.slice(-1) || '孩'}
        </div>
        <div>
          <h2 className="text-base font-extrabold text-slate-800 flex items-center gap-1">
            <HeartPulse size={16} className="text-emerald-600" />
            康复师评估报告
          </h2>
          <p className="mt-0.5 text-xs text-slate-400 font-semibold">
            {patientName || '孩子'} ·{' '}
            {patientAge ? `${patientAge} 岁` : '年龄未知'}
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="rounded-3xl border border-slate-200/50 bg-white/80 shadow-md p-5 backdrop-blur-md">
        {hasAssessment && assessment ? (
          <AssessmentSummaryView data={assessment} />
        ) : hasRiskResult && riskResult ? (
          <RiskResult result={riskResult} />
        ) : null}

        {/* Actions */}
        <div className="flex flex-col gap-2 mt-5">
          <button
            type="button"
            onClick={() => navigate('/chat')}
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-bold text-sm transition-all hover:shadow-lg hover:shadow-emerald-500/15 active:scale-[0.98] cursor-pointer"
          >
            <MessageCircle size={16} />
            返回首页咨询小柱
          </button>
          <button
            type="button"
            onClick={() => navigate('/tracking')}
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-600 font-bold text-sm transition-all hover:bg-slate-50 active:scale-[0.98] cursor-pointer shadow-sm"
          >
            <HeartPulse size={16} />
            查看训练打卡
          </button>
        </div>
      </div>
    </AppLayout>
  );
};

export default ResultPage;
