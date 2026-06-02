/**
 * LastScreeningResult — 康复师评估结果卡片
 *
 * 数据来源从「家长自筛」切换为「康复师推送的评估摘要」。
 * 当前过渡期复用 riskResult，API 返回空则显示「等待康复师评估」。
 *
 * Phase 6: 当 translatedAssessment 可用时，优先展示翻译后的家长友好版内容。
 * 有评估数据时显示醒目的「前往报告中心」入口。
 */

import React from 'react';
import { CheckCircle2, ChevronRight, Stethoscope, Heart, AlertCircle, FileText } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import type { TranslatedAssessment } from '../../services/types';

export interface LastScreeningResultProps {
  screeningDate?: string;
  riskLevel?: 'none' | 'low' | 'medium' | 'high';
  riskLabel?: string;
  recommendation?: string;
  concerns?: string[];
  onViewFullReport?: () => void;
  isEmpty?: boolean;
  /** Phase 6: 翻译后的家长友好版评估 */
  translatedAssessment?: TranslatedAssessment | null;
}

export const LastScreeningResult: React.FC<LastScreeningResultProps> = ({
  screeningDate = '今日',
  riskLevel = 'none',
  riskLabel = '当前建议继续观察',
  recommendation = '暂未发现明显异常提示，建议保持良好习惯，定期观察。',
  concerns = [],
  onViewFullReport,
  isEmpty = false,
  translatedAssessment,
}) => {
  if (isEmpty) {
    return (
      <Card
        variant="default"
        padding="lg"
        radius="3xl"
        className="flex flex-col justify-center items-center text-center min-h-[200px]"
      >
        <div className="w-12 h-12 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] flex items-center justify-center mb-4">
          <Stethoscope className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-extrabold text-[var(--text-primary)] mb-1">等待康复师评估</h3>
        <p className="text-xs text-[var(--text-secondary)] mb-5 leading-relaxed max-w-xs">
          康复师完成专业评估后，结果将显示在这里
        </p>
        <Button
          variant="primary"
          size="md"
          radius="full"
          shadow
          onClick={onViewFullReport}
          icon={<ChevronRight className="w-3.5 h-3.5" />}
        >
          查看完整报告
        </Button>
      </Card>
    );
  }

  const statusColor = riskLevel === 'none' || riskLevel === 'low'
    ? 'bg-[var(--color-success-light)] text-[var(--color-success)] border border-[var(--color-success-border)]'
    : 'bg-[var(--color-accent-light)] text-[var(--color-accent)] border border-[var(--color-accent-border)]';

  return (
    <Card
      variant="default"
      padding="lg"
      radius="3xl"
      className="flex flex-col justify-between min-h-[200px] relative overflow-hidden"
    >
      {/* 醒目的报告入口指示器 — 左上角渐变装饰条 */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500" />

      <div>
        <div className="flex items-center justify-between mb-4 select-none mt-0.5">
          <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
            <span className="w-1.5 h-4.5 rounded-full bg-[var(--color-primary)] inline-block" />
            康复师评估结果
          </h3>
          <span className="text-[11px] text-[var(--text-secondary)] font-medium">{screeningDate}</span>
        </div>

        {/* 状态标记 */}
        <div className="flex items-center gap-2.5 mb-3.5">
          <CheckCircle2 className="w-4.5 h-4.5 text-[var(--color-primary)] flex-shrink-0" />
          <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${statusColor}`}>
            {riskLabel}
          </span>
        </div>

        {/* Phase 6: 翻译后的家长友好版优先 */}
        {translatedAssessment ? (
          <div className="space-y-3">
            {/* 总结 */}
            <div className="rounded-xl bg-[var(--color-success-light)]/40 border border-[var(--color-success-border)]/30 p-3">
              <p className="text-xs text-[var(--text-primary)] font-bold leading-relaxed">
                {translatedAssessment.parent_summary}
              </p>
            </div>
            {/* 这意味着什么 */}
            {translatedAssessment.what_this_means && (
              <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                {translatedAssessment.what_this_means}
              </p>
            )}
            {/* 积极方面 */}
            {translatedAssessment.positive_note && (
              <div className="flex items-start gap-1.5 text-[11px] text-[var(--color-success)] font-medium">
                <Heart className="w-3 h-3 flex-shrink-0 mt-0.5" />
                <span>{translatedAssessment.positive_note}</span>
              </div>
            )}
            {/* 需要关注的方面 */}
            {translatedAssessment.key_concerns.length > 0 && (
              <div className="rounded-xl bg-[var(--color-accent-light)]/40 border border-[var(--color-accent-border)]/30 p-2.5">
                <p className="text-[10px] font-extrabold text-[var(--color-accent)] flex items-center gap-1 mb-1.5 select-none">
                  <AlertCircle className="w-3 h-3" />
                  需要关注的方面
                </p>
                <ul className="space-y-1">
                  {translatedAssessment.key_concerns.map((c, i) => (
                    <li key={i} className="text-[11px] text-[var(--text-primary)] font-medium flex items-start gap-1.5">
                      <span className="text-[var(--color-accent)] flex-shrink-0">•</span>
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* 建议说明（无翻译时的fallback） */}
            <p className="text-xs text-[var(--text-secondary)] font-semibold leading-relaxed mb-5">
              {recommendation}
            </p>

            {/* 评估要点 */}
            {concerns && concerns.length > 0 && (
              <div className="mt-2.5">
                <p className="text-[10px] text-[var(--text-tertiary)] font-extrabold mb-2 uppercase tracking-wider select-none">
                  评估要点
                </p>
                <ul className="space-y-2">
                  {concerns.map((concern, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-[var(--text-primary)] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] flex-shrink-0" />
                      {concern}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      {/* 前往报告中心按钮 */}
      <div className="mt-5 w-full">
        <Button
          variant="primary"
          size="md"
          radius="full"
          shadow
          fullWidth
          onClick={onViewFullReport}
          icon={<FileText className="w-3.5 h-3.5" />}
        >
          前往报告中心
        </Button>
      </div>
    </Card>
  );
};

export default LastScreeningResult;
