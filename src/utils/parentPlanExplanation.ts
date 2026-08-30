import type { TreatmentPlan } from '../services/types';

export interface ParentPlanExercise {
  name: string;
  purpose: string;
  how_to_do: string[];
  dosage: {
    sets?: string;
    reps?: string;
    duration?: string;
    frequency?: string;
  };
  cautions: string[];
  child_tips?: string[];
  feedback_prompts?: string[];
}

export interface ParentPlanExplanation {
  parent_title: string;
  today_focus: string;
  estimated_minutes: number;
  exercises: ParentPlanExercise[];
  stop_conditions: string[];
  contact_therapist_when: string[];
  source: 'translated' | 'local_fallback';
}

const DEFAULT_STOP_CONDITIONS = [
  '疼痛明显加重，或出现新的麻木、头晕等不适。',
  '孩子明显抗拒、哭闹，或动作无法保持安全姿势。',
  '训练后不适持续超过 30 分钟。',
];

const DEFAULT_CONTACT_RULES = [
  '不确定动作姿势是否正确。',
  '连续两次训练都无法完成原定剂量。',
  '出现处方里没有提到的新症状或明显疼痛。',
];

function normalizeText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(normalizeText).filter(Boolean);
}

function normalizeDosage(value: unknown): ParentPlanExercise['dosage'] {
  if (!value || typeof value !== 'object') return {};
  const source = value as Record<string, unknown>;
  return {
    sets: normalizeText(source.sets) || undefined,
    reps: normalizeText(source.reps) || undefined,
    duration: normalizeText(source.duration) || undefined,
    frequency: normalizeText(source.frequency) || undefined,
  };
}

function parseTranslatedPlan(raw: string | null | undefined): ParentPlanExplanation | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const exercises = Array.isArray(data.exercises)
      ? data.exercises.map((item): ParentPlanExercise => {
          const exercise = item as Record<string, unknown>;
          return {
            name: normalizeText(exercise.name) || '家庭训练动作',
            purpose: normalizeText(exercise.purpose) || '帮助孩子按康复师处方完成家庭训练。',
            how_to_do: normalizeList(exercise.how_to_do),
            dosage: normalizeDosage(exercise.dosage),
            cautions: normalizeList(exercise.cautions),
            child_tips: normalizeList(exercise.child_tips),
            feedback_prompts: normalizeList(exercise.feedback_prompts),
          };
        })
      : [];

    return {
      parent_title: normalizeText(data.parent_title) || '家庭训练执行说明',
      today_focus: normalizeText(data.today_focus) || '请按康复师原始处方执行训练。',
      estimated_minutes: typeof data.estimated_minutes === 'number' ? data.estimated_minutes : 10,
      exercises,
      stop_conditions: normalizeList(data.stop_conditions),
      contact_therapist_when: normalizeList(data.contact_therapist_when),
      source: 'translated',
    };
  } catch {
    return null;
  }
}

function stripMarkdown(line: string): string {
  return line
    .replace(/^(#{1,4}\s+|[-*]\s+|\d+[.、]\s*)/, '')
    .replace(/[*_`#>-]/g, '')
    .trim();
}

function cleanExerciseName(line: string): string {
  const cleaned = stripMarkdown(line).split(/[：:，,；;（(]/)[0]?.trim() || '';
  return cleaned.slice(0, 30) || '家庭训练动作';
}

function extractDosage(text: string): ParentPlanExercise['dosage'] {
  return {
    sets: text.match(/(\d+\s*[组組])/)?.[1],
    reps: text.match(/(\d+\s*[次遍])/)?.[1],
    duration: text.match(/(\d+\s*(?:分钟|秒|min|s))/i)?.[1],
    frequency: text.match(/((?:每天|每日|每周|一周)[^，,；;\n]{0,12})/)?.[1],
  };
}

function extractExerciseLines(content: string): string[] {
  const blocked = ['注意', '禁忌', '目标', '原则', '风险', '建议', '评估', '方案', '备注', '频率'];
  return content
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^([-*]\s+|\d+[.、]\s*)/.test(line))
    .filter((line) => !blocked.some((keyword) => line.includes(keyword)))
    .slice(0, 6);
}

function extractCautions(content: string): string[] {
  const keywords = ['注意', '避免', '暂停', '疼痛', '不适', '禁忌', '停止'];
  return content
    .split('\n')
    .map((line) => stripMarkdown(line))
    .filter((line) => line && keywords.some((keyword) => line.includes(keyword)))
    .map((line) => line.slice(0, 80))
    .slice(0, 4);
}

function estimateMinutes(content: string, exerciseCount: number): number {
  const values = Array.from(content.matchAll(/(\d+)\s*(?:分钟|min)/gi))
    .map((match) => Number(match[1]))
    .filter((value) => Number.isFinite(value) && value > 0 && value <= 90);
  if (values.length > 0) return Math.max(3, Math.min(values.reduce((sum, value) => sum + value, 0), 60));
  return Math.max(5, Math.min(exerciseCount * 5, 30));
}

function buildLocalFallback(plan: TreatmentPlan): ParentPlanExplanation {
  const exerciseLines = extractExerciseLines(plan.plan_content);
  const cautions = extractCautions(plan.plan_content);
  const exercises = exerciseLines.length > 0
    ? exerciseLines.map((line): ParentPlanExercise => {
        const name = cleanExerciseName(line);
        return {
          name,
          purpose: '帮助孩子按康复师处方完成家庭训练，具体训练目标以康复师原始说明为准。',
          how_to_do: [
            `找到康复师处方中的「${name}」这一项。`,
            '按原处方写明的顺序、组数、次数和频率执行。',
            '动作过程保持缓慢、稳定，不憋气，不追求过大幅度。',
          ],
          dosage: extractDosage(line),
          cautions: cautions.length > 0 ? cautions.slice(0, 3) : ['如果动作引起明显疼痛或不适，请先暂停。'],
          child_tips: ['可以把训练拆成短时间完成，先保证动作质量。'],
        };
      })
    : [{
        name: '康复师下达的家庭训练',
        purpose: '帮助家长按康复师原始处方执行家庭训练。',
        how_to_do: ['先阅读康复师原始说明。', '按处方中的动作、组数、次数和频率执行。', '遇到看不懂或做不准的动作，先向康复师确认。'],
        dosage: {},
        cautions: cautions.length > 0 ? cautions.slice(0, 3) : ['如出现明显不适，请先暂停训练。'],
        child_tips: ['先完成最容易配合的一项，再逐步补齐其他训练。'],
      }];

  return {
    parent_title: '家庭训练执行说明',
    today_focus: '这份说明把康复师的处方整理成家长更容易执行的步骤。动作、剂量和注意事项仍以康复师原始处方为准。',
    estimated_minutes: estimateMinutes(plan.plan_content, exercises.length),
    exercises,
    stop_conditions: DEFAULT_STOP_CONDITIONS,
    contact_therapist_when: DEFAULT_CONTACT_RULES,
    source: 'local_fallback',
  };
}

export function getParentPlanExplanation(plan: TreatmentPlan): ParentPlanExplanation {
  const translated = parseTranslatedPlan(plan.translated_plan_content);
  if (translated) {
    const fallback = buildLocalFallback(plan);
    return {
      ...translated,
      exercises: translated.exercises.length > 0 ? translated.exercises : fallback.exercises,
      stop_conditions: translated.stop_conditions.length > 0 ? translated.stop_conditions : DEFAULT_STOP_CONDITIONS,
      contact_therapist_when: translated.contact_therapist_when.length > 0 ? translated.contact_therapist_when : DEFAULT_CONTACT_RULES,
    };
  }
  return buildLocalFallback(plan);
}
