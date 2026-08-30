import React from 'react';
import { ClipboardCheck, Dumbbell, TrendingUp } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import type { TreatmentPlan } from '../../pages/hooks/useTreatmentPlan';
import { getParentPlanExplanation } from '../../utils/parentPlanExplanation';

export interface TodayActionsProps {
  childName?: string;
  treatmentPlan?: TreatmentPlan | null;
  onViewTraining?: () => void;
  onRecordChange?: () => void;
}

export const TodayActions: React.FC<TodayActionsProps> = ({
  treatmentPlan,
  onViewTraining,
  onRecordChange,
}) => {
  const parentPlan = treatmentPlan ? getParentPlanExplanation(treatmentPlan) : null;

  const trainingTitle = treatmentPlan
    ? parentPlan?.parent_title || '今日训练计划'
    : '等待训练处方';
  const trainingDesc = treatmentPlan
    ? `${parentPlan?.today_focus || `康复师${treatmentPlan.therapist_name || ''} 已为孩子制定训练计划`} 预计 ${parentPlan?.estimated_minutes || 10} 分钟。`
    : '康复师正在为孩子制定个性化训练计划';
  const trainingBtn = treatmentPlan ? '查看家长版说明' : '查看详情';

  const actions = [
    {
      id: 'training',
      icon: treatmentPlan ? ClipboardCheck : Dumbbell,
      title: trainingTitle,
      desc: trainingDesc,
      buttonText: trainingBtn,
      btnVariant: 'primary' as const,
      bgColor: 'bg-gradient-to-br from-[var(--color-primary-light)] to-white',
      iconColor: 'text-[var(--color-primary)] bg-[var(--color-primary-light)] border border-[var(--color-primary-border)]',
      onClick: onViewTraining,
    },
    {
      id: 'record',
      icon: TrendingUp,
      title: '记录孩子的变化',
      desc: '打卡训练 · 记录感受 · 追踪进展',
      buttonText: '去记录',
      btnVariant: 'secondary' as const,
      bgColor: 'bg-gradient-to-br from-[var(--color-secondary-light)] to-white',
      iconColor: 'text-[var(--color-secondary)] bg-[var(--color-secondary-light)] border border-[var(--color-primary-border)]',
      onClick: onRecordChange,
    },
  ];

  return (
    <div className="w-full">
      <h2 className="mb-4 flex items-center gap-2 text-base font-extrabold text-[var(--text-primary)] select-none">
        <span className="inline-block h-4.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
        今天可以做什么
      </h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Card
              key={action.id}
              variant="interactive"
              padding="lg"
              radius="3xl"
              onClick={action.onClick}
              className={`${action.bgColor} flex min-h-[170px] flex-col items-start justify-between transition-all duration-300 hover:translate-y-[-2px]`}
            >
              <div className="w-full">
                <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-[var(--radius-lg)] ${action.iconColor} shadow-inner`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <h3 className="mb-1.5 text-xs font-extrabold leading-tight tracking-wide text-[var(--text-primary)]">
                  {action.title}
                </h3>
                <p className="mb-4 line-clamp-3 text-[10px] font-medium leading-relaxed text-[var(--text-secondary)]">
                  {action.desc}
                </p>
              </div>

              <div className="w-full">
                <Button
                  variant={action.btnVariant}
                  size="sm"
                  radius="full"
                  shadow
                  fullWidth
                  onClick={action.onClick}
                >
                  {action.buttonText}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default TodayActions;
