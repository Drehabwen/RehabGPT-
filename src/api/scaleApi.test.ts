import { describe, expect, it } from 'vitest';

import {
  SCALE_DEFINITIONS,
  calculateScaleScore,
  getScaleDefinition,
  type SupportedScaleId,
} from './scaleApi';

const supportedIds: SupportedScaleId[] = [
  'SRS-22',
  'ODI',
  'VAS',
  'MBI',
  'Berg',
  'MMT',
  'MAS',
  'HAM-A',
  'HOME_WEEKLY_FEEDBACK_V1',
];

describe('family scale registry', () => {
  it('preserves every supported scale id and provides questions', () => {
    for (const id of supportedIds) {
      const definition = getScaleDefinition(id);
      expect(definition?.id).toBe(id);
      expect(definition?.questions.length).toBeGreaterThan(0);
    }
    expect(Object.keys(SCALE_DEFINITIONS)).toEqual(supportedIds);
  });

  it('keeps professionally administered scales out of family self-completion', () => {
    expect(getScaleDefinition('MAS')?.adminLevel).toBe('clinician_only');
    expect(getScaleDefinition('MMT')?.adminLevel).toBe('clinician_only');
    expect(getScaleDefinition('Berg')?.adminLevel).toBe('clinician_only');
    expect(getScaleDefinition('SRS-22')?.adminLevel).toBe('parent');
    expect(getScaleDefinition('MBI')?.adminLevel).toBe('parent_adapted');
  });

  it('scores MAS without normalizing its id or losing half grades', () => {
    const definition = getScaleDefinition('MAS');
    expect(definition).toBeDefined();
    const result = calculateScaleScore(definition!, {
      mas_upper_left: 0,
      mas_upper_right: 1.5,
      mas_lower_left: 2,
      mas_lower_right: 4,
    });
    expect(result.totalScore).toBe(7.5);
    expect(result.maxScore).toBe(16);
    expect(result.percentageScore).toBe(46.88);
  });
});
