/**
 * TranslatedPlanView — 家长友好版训练处方卡片
 *
 * Phase 6: 渲染翻译后的训练处方（TranslatedPlan JSON），
 * 将康复师专业内容转为家长可理解和执行的训练卡片。
 *
 * 每个训练动作独立成卡，包含：
 * - 动作名称和目的
 * - 分步骤操作说明
 * - 组数/次数/频率
 * - 注意事项
 * - 亲子互动提示
 */

import React from 'react';
import {
  Dumbbell,
  Clock,
  AlertTriangle,
  Heart,
  Baby,
  ChevronRight,
  Target,
} from 'lucide-react';
import type { TranslatedPlan, TranslatedExercise } from '../../services/types';

export interface TranslatedPlanViewProps {
  plan: TranslatedPlan;
  therapistName?: string;
  createdAt?: string;
}

/** 单个训练动作卡片 */
const ExerciseCard: React.FC<{ exercise: TranslatedExercise; index: number }> = ({
  exercise,
  index,
}) => (
  <div className="rounded-2xl border border-[var(--border-light)] bg-white/80 shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md">
    {/* 动作头部 */}
    <div className="px-4 py-3 border-b border-[var(--border-light)] bg-gradient-to-r from-[var(--color-primary-light)]/50 to-white flex items-center gap-3">
      <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-xs font-extrabold flex-shrink-0">
        {index + 1}
      </div>
      <div className="min-w-0">
        <h4 className="text-sm font-extrabold text-[var(--text-primary)] truncate">
          {exercise.name}
        </h4>
        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-snug">
          <Target className="w-3 h-3 inline mr-1 text-[var(--color-primary)]" />
          {exercise.purpose}
        </p>
      </div>
    </div>

    {/* 操作步骤 */}
    <div className="px-4 py-3">
      <p className="text-[10px] font-extrabold text-[var(--text-tertiary)] uppercase tracking-wider mb-2 select-none">
        怎么做的
      </p>
      <ol className="space-y-1.5">
        {exercise.how_to_do.map((step, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-xs text-[var(--text-primary)] font-medium leading-relaxed"
          >
            <span className="text-[var(--color-primary)] font-extrabold flex-shrink-0">
              {i + 1}.
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>

    {/* 剂量/频率 */}
    {exercise.dosage && (
      <div className="px-4 pb-2">
        <div className="flex flex-wrap gap-2">
          {exercise.dosage.sets && (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-1 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
              <Dumbbell className="w-3 h-3" />
              {exercise.dosage.sets}
            </span>
          )}
          {exercise.dosage.reps && (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-1 rounded-full bg-[var(--color-secondary-light)] text-[var(--color-secondary)]">
              {exercise.dosage.reps}
            </span>
          )}
          {exercise.dosage.frequency && (
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-1 rounded-full bg-[var(--color-accent-light)] text-[var(--color-accent)]">
              <Clock className="w-3 h-3" />
              {exercise.dosage.frequency}
            </span>
          )}
        </div>
      </div>
    )}

    {/* 注意事项 */}
    {exercise.cautions.length > 0 && (
      <div className="px-4 pb-2">
        <div className="rounded-xl bg-[var(--color-accent-light)]/50 border border-[var(--color-accent-border)]/30 p-2.5">
          <p className="text-[10px] font-extrabold text-[var(--color-accent)] flex items-center gap-1 mb-1.5 uppercase tracking-wider select-none">
            <AlertTriangle className="w-3 h-3" />
            注意事项
          </p>
          <ul className="space-y-1">
            {exercise.cautions.map((caution, i) => (
              <li
                key={i}
                className="text-[11px] text-[var(--text-primary)] font-medium flex items-start gap-1.5"
              >
                <span className="text-[var(--color-accent)] flex-shrink-0 mt-0.5">•</span>
                {caution}
              </li>
            ))}
          </ul>
        </div>
      </div>
    )}

    {/* 亲子互动提示 */}
    {exercise.child_tips.length > 0 && (
      <div className="px-4 pb-3">
        <div className="rounded-xl bg-[var(--color-success-light)]/50 border border-[var(--color-success-border)]/30 p-2.5">
          <p className="text-[10px] font-extrabold text-[var(--color-success)] flex items-center gap-1 mb-1.5 uppercase tracking-wider select-none">
            <Baby className="w-3 h-3" />
            亲子互动提示
          </p>
          <ul className="space-y-1">
            {exercise.child_tips.map((tip, i) => (
              <li
                key={i}
                className="text-[11px] text-[var(--text-primary)] font-medium flex items-start gap-1.5"
              >
                <span className="text-[var(--color-success)] flex-shrink-0 mt-0.5">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    )}
  </div>
);

/** 主组件 */
export const TranslatedPlanView: React.FC<TranslatedPlanViewProps> = ({
  plan,
  therapistName,
  createdAt,
}) => {
  return (
    <div className="space-y-4">
      {/* 处方头部 */}
      <div className="rounded-2xl border border-[var(--border-light)] bg-gradient-to-br from-[var(--color-primary-light)]/30 to-white p-5 shadow-sm">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-extrabold text-[var(--text-primary)] mb-1.5 flex items-center gap-2">
              <span className="w-1.5 h-4.5 rounded-full bg-[var(--color-primary)] inline-block" />
              {plan.parent_title}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {plan.today_focus}
            </p>
          </div>
          {plan.estimated_minutes > 0 && (
            <div className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] text-xs font-extrabold ml-3">
              <Clock className="w-3.5 h-3.5" />
              约{plan.estimated_minutes}分钟
            </div>
          )}
        </div>

        {/* 康复师信息 */}
        {therapistName && (
          <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <span className="font-bold text-[var(--text-secondary)]">开具人：</span>
            <span>{therapistName}</span>
            {createdAt && (
              <>
                <span className="text-[var(--border-default)]">|</span>
                <span>{createdAt.split('T')[0]}</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* 训练动作列表 */}
      <div className="space-y-3">
        {plan.exercises.map((exercise, i) => (
          <ExerciseCard key={i} exercise={exercise} index={i} />
        ))}
      </div>

      {/* 停止条件 */}
      {plan.stop_conditions.length > 0 && (
        <div className="rounded-2xl border border-[var(--color-accent-border)]/40 bg-[var(--color-accent-light)]/20 p-4">
          <h4 className="text-xs font-extrabold text-[var(--color-accent)] flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4" />
            什么情况下要停止训练？
          </h4>
          <ul className="space-y-1.5">
            {plan.stop_conditions.map((cond, i) => (
              <li
                key={i}
                className="text-xs text-[var(--text-primary)] font-medium flex items-start gap-2"
              >
                <span className="text-[var(--color-accent)] flex-shrink-0 mt-0.5">•</span>
                {cond}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 何时联系康复师 */}
      {plan.contact_therapist_when.length > 0 && (
        <div className="rounded-2xl border border-[var(--color-primary-border)]/40 bg-[var(--color-primary-light)]/20 p-4">
          <h4 className="text-xs font-extrabold text-[var(--color-primary)] flex items-center gap-2 mb-2">
            <Heart className="w-4 h-4" />
            什么时候要联系康复师？
          </h4>
          <ul className="space-y-1.5">
            {plan.contact_therapist_when.map((item, i) => (
              <li
                key={i}
                className="text-xs text-[var(--text-primary)] font-medium flex items-start gap-2"
              >
                <ChevronRight className="w-3 h-3 text-[var(--color-primary)] flex-shrink-0 mt-0.5" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default TranslatedPlanView;
