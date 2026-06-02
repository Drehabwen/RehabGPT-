/** Scoring algorithms for standard scales. */

import type { ScaleAnswer } from './scaleApiTypes';

export interface ScaleScoreResult {
  totalScore: number;
  maxScore: number;
  percentageScore: number;
  dimensions: Record<string, number>;
}

/**
 * Generic scale scoring — works with any answer array that has category + score.
 * Used by both chatbot ScaleInteractionCard and Rehab-main ScaleAssessmentPanel.
 */
export function computeScaleScore(answers: ScaleAnswer[], maxScore: number): ScaleScoreResult {
  const totalScore = answers.reduce((sum, a) => sum + a.score, 0);
  const percentageScore = Math.round((totalScore / maxScore) * 10000) / 100;

  const getCatAvg = (cat: string): number => {
    const catAnswers = answers.filter(a => a.category === cat);
    if (catAnswers.length === 0) return 5.0;
    return Math.round((catAnswers.reduce((s, a) => s + a.score, 0) / catAnswers.length) * 10) / 10;
  };

  return {
    totalScore, maxScore, percentageScore,
    dimensions: {
      functionActive: getCatAvg('function'),
      pain: getCatAvg('pain'),
      selfImage: getCatAvg('self_image'),
      mentalHealth: getCatAvg('mental_health'),
      satisfaction: getCatAvg('satisfaction'),
    },
  };
}

/**
 * Calculate SRS-22 total and dimension scores using its specific question IDs.
 */
export function calculateSRS22Score(answers: Record<string, number>): ScaleScoreResult {
  const dimensionMap: Record<string, string[]> = {
    functionActive: ['f1', 'f2', 'f3', 'f4'],
    pain: ['p1', 'p2'],
    selfImage: ['s1', 's2'],
    mentalHealth: ['m1', 'm2'],
    satisfaction: ['sat1', 'sat2'],
  };

  const dimensions: Record<string, number> = {};
  let totalScore = 0;
  let totalQuestions = 0;

  for (const [dim, qids] of Object.entries(dimensionMap)) {
    let dimScore = 0;
    let dimCount = 0;
    for (const qid of qids) {
      if (answers[qid] !== undefined) {
        dimScore += answers[qid];
        dimCount++;
      }
    }
    dimensions[dim] = dimCount > 0 ? parseFloat((dimScore / dimCount).toFixed(2)) : 0;
    totalScore += dimScore;
    totalQuestions += dimCount;
  }

  const maxScore = totalQuestions * 5;
  const percentageScore = maxScore > 0 ? parseFloat(((totalScore / maxScore) * 100).toFixed(2)) : 0;

  return { totalScore, maxScore, percentageScore, dimensions };
}
