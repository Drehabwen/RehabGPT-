import type { ChildContext } from '../model/types';
import { mapRiskLevel } from '../model/risk';

export interface AssessmentSummaryLike {
  risk_level: string;
  risk_label?: string | null;
  summary_text?: string | null;
  concerns?: string[] | null;
  recommendations?: string[] | null;
  created_at: string;
  reassess_due_at?: string | null;
}

export interface TreatmentPlanLike {
  plan_id: string;
  therapist_name?: string | null;
  plan_content: string;
  translated_plan_content?: string | null;
  created_at: string;
  expires_at?: string | null;
}

export function mapAssessmentSummaryToContext(
  data: AssessmentSummaryLike,
): NonNullable<ChildContext['assessment']> {
  return {
    riskLevel: mapRiskLevel(data.risk_level),
    riskLabel: data.risk_label || '评估完成',
    summaryText: data.summary_text || '',
    concerns: data.concerns || [],
    recommendations: data.recommendations || [],
    assessedAt: data.created_at,
    reassessDueAt: data.reassess_due_at || null,
  };
}

export function mapTreatmentPlanToContext(
  plan: TreatmentPlanLike,
): NonNullable<ChildContext['treatment']> {
  let translated: {
    parent_title?: string;
    today_focus?: string;
    exercises?: Array<{ name?: string; dosage?: { sets?: string; reps?: string; duration?: string }; purpose?: string }>;
  } | null = null;
  if (plan.translated_plan_content) {
    try {
      translated = JSON.parse(plan.translated_plan_content);
    } catch {
      translated = null;
    }
  }

  if (translated) {
    const translatedActions = (translated.exercises || []).slice(0, 5).map((exercise) => ({
      name: exercise.name || '家庭训练动作',
      sets: [exercise.dosage?.sets, exercise.dosage?.reps, exercise.dosage?.duration].filter(Boolean).join(' · '),
      note: exercise.purpose || '',
    }));
    return {
      planId: plan.plan_id,
      therapistName: plan.therapist_name || '康复师',
      title: (translated.parent_title || '家庭训练执行说明').slice(0, 40),
      summaryText: translated.today_focus || plan.plan_content.slice(0, 200),
      keyActions: translatedActions,
      durationWeeks: 4,
      createdAt: plan.created_at,
      expiresAt: plan.expires_at || null,
    };
  }

  const actionMatches = plan.plan_content.match(/[-*]\s*(.+?)(?:\n|$)/g) || [];
  const keyActions = actionMatches.slice(0, 5).map((line) => {
    const cleaned = line.replace(/^[-*]\s*/, '').trim();
    const parts = cleaned.split(/[，,]\s*/);
    return { name: parts[0] || cleaned.slice(0, 30), sets: parts[1] || '', note: parts[2] || '' };
  });
  const firstLine = plan.plan_content.split('\n')[0]?.replace(/^#+\s*/, '') || '康复训练计划';

  return {
    planId: plan.plan_id,
    therapistName: plan.therapist_name || '康复师',
    title: firstLine.slice(0, 40),
    summaryText: plan.plan_content.slice(0, 200),
    keyActions,
    durationWeeks: 4,
    createdAt: plan.created_at,
    expiresAt: plan.expires_at || null,
  };
}
