const API_BASE = '/api/integration';

export type SupportedScaleId =
  | 'SRS-22'
  | 'ODI'
  | 'VAS'
  | 'MBI'
  | 'Berg'
  | 'MMT'
  | 'MAS'
  | 'HAM-A'
  | 'HOME_WEEKLY_FEEDBACK_V1';

export interface PendingScale {
  task_id: string;
  patient_id: string;
  patient_name: string | null;
  session_id: string;
  scale_id: string;
  status: 'pending' | 'completed';
  created_at: string;
  submitted_at?: string | null;
}

export interface ScaleAnswer {
  questionId: string | number;
  questionText: string;
  category?: string;
  score?: number;
  answerText: string;
}

export interface StandardScaleData {
  scaleId: string;
  scaleName: string;
  filledBy: string;
  totalScore?: number;
  maxScore?: number;
  percentageScore?: number;
  dimensions?: Record<string, number>;
  answers: ScaleAnswer[];
  aiInterpretation?: string;
  createdAt?: number;
}

export interface CustomScaleData {
  scaleId: string;
  scaleName: string;
  filledBy: string;
  answers: {
    questionId: string;
    questionText: string;
    answerText: string;
  }[];
  createdAt?: number;
}

export type ScaleData = StandardScaleData | CustomScaleData;

export interface ScaleSubmitPayload {
  task_id: string;
  session_id: string;
  patient_id?: string;
  scale_data: ScaleData;
}

export interface ScaleResult {
  task_id: string;
  patient_id: string;
  session_id: string;
  scale_id: string;
  status: 'pending' | 'completed';
  scale_data: ScaleData | null;
  created_at: string;
  submitted_at: string | null;
}

export async function getPendingScales(patientId: string): Promise<PendingScale[]> {
  const res = await fetch(`${API_BASE}/scale/pending/${encodeURIComponent(patientId)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  return res.json();
}

export async function submitScale(payload: ScaleSubmitPayload): Promise<{ status: string; task_id: string }> {
  const res = await fetch(`${API_BASE}/scale/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  return res.json();
}

export async function getScaleResults(sessionId: string): Promise<ScaleResult[]> {
  const res = await fetch(`${API_BASE}/scale/results/${encodeURIComponent(sessionId)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  return res.json();
}

export type ScaleAdminLevel = 'parent' | 'parent_adapted' | 'clinician_only';

export interface ScaleDefinition {
  id: SupportedScaleId;
  name: string;
  description: string;
  type: 'standard' | 'custom';
  estimatedMinutes: number;
  adminLevel: ScaleAdminLevel;
  questions: ScaleQuestion[];
}

export interface ScaleQuestion {
  id: string;
  text: string;
  category?: string;
  type: 'rating' | 'choice' | 'text' | 'multiline';
  options?: { value: number | string; label: string }[];
  min?: number;
  max?: number;
  required?: boolean;
}

const fivePoint = [
  { value: 1, label: '非常严重' },
  { value: 2, label: '比较严重' },
  { value: 3, label: '一般' },
  { value: 4, label: '轻度影响' },
  { value: 5, label: '没有影响' },
];

const agreementFivePoint = [
  { value: 1, label: '完全不能' },
  { value: 2, label: '很困难' },
  { value: 3, label: '需要一些帮助' },
  { value: 4, label: '基本可以' },
  { value: 5, label: '可以独立完成' },
];

export const SRS22_SCALE: ScaleDefinition = {
  id: 'SRS-22',
  name: 'SRS-22 脊柱侧弯生活质量问卷',
  description: '用于了解孩子在功能活动、疼痛、身体形象、心理状态和康复满意度上的主观感受。',
  adminLevel: 'parent',
  type: 'standard',
  estimatedMinutes: 5,
  questions: [
    { id: 'function_1', text: '日常走路、上下楼或久坐后，身体活动是否受限？', category: 'functionActive', type: 'rating', options: fivePoint, required: true },
    { id: 'function_2', text: '学习、家务或外出活动是否因为背部问题受到影响？', category: 'functionActive', type: 'rating', options: fivePoint, required: true },
    { id: 'pain_1', text: '过去一周背部或腰部疼痛的频率如何？', category: 'pain', type: 'rating', options: fivePoint, required: true },
    { id: 'pain_2', text: '疼痛对睡眠或休息的影响程度如何？', category: 'pain', type: 'rating', options: fivePoint, required: true },
    { id: 'self_1', text: '孩子对自己体态或外观的在意程度如何？', category: 'selfImage', type: 'rating', options: fivePoint, required: true },
    { id: 'self_2', text: '孩子是否会因为体态问题回避运动、拍照或社交？', category: 'selfImage', type: 'rating', options: fivePoint, required: true },
    { id: 'mental_1', text: '孩子是否因为身体情况感到担心、焦虑或沮丧？', category: 'mentalHealth', type: 'rating', options: fivePoint, required: true },
    { id: 'mental_2', text: '孩子对继续康复训练的信心如何？', category: 'mentalHealth', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'satisfaction_1', text: '家长对当前康复训练安排的满意度如何？', category: 'satisfaction', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'satisfaction_2', text: '目前的训练是否容易在家庭中坚持执行？', category: 'satisfaction', type: 'rating', options: agreementFivePoint, required: true },
  ],
};

export const ODI_SCALE: ScaleDefinition = {
  id: 'ODI',
  name: 'ODI 功能障碍指数',
  description: '用于了解腰背疼痛对日常生活、移动和自理能力的影响。',
  adminLevel: 'parent',
  type: 'standard',
  estimatedMinutes: 4,
  questions: [
    { id: 'odi_pain', text: '当前腰背疼痛对孩子活动的影响程度如何？', category: 'pain', type: 'rating', options: fivePoint, required: true },
    { id: 'odi_self_care', text: '洗漱、穿衣等自理活动是否受到影响？', category: 'functionActive', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'odi_lift', text: '弯腰、拿书包或搬轻物时是否困难？', category: 'functionActive', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'odi_walk', text: '步行、站立或上下楼是否受到限制？', category: 'functionActive', type: 'rating', options: fivePoint, required: true },
    { id: 'odi_mood', text: '疼痛是否影响孩子的情绪和参与意愿？', category: 'mentalHealth', type: 'rating', options: fivePoint, required: true },
  ],
};

export const VAS_SCALE: ScaleDefinition = {
  id: 'VAS',
  name: 'VAS 疼痛视觉模拟评分',
  description: '快速记录当前主观疼痛强度，0 表示无痛，10 表示最严重疼痛。',
  adminLevel: 'parent',
  type: 'standard',
  estimatedMinutes: 1,
  questions: [
    {
      id: 'vas_pain',
      text: '请按孩子当前疼痛程度选择一个分值。',
      category: 'pain',
      type: 'rating',
      options: Array.from({ length: 11 }, (_, value) => ({
        value,
        label: value === 0 ? '0 无痛' : value === 10 ? '10 最严重疼痛' : `${value} 分`,
      })),
      required: true,
    },
  ],
};

export const MBI_SCALE: ScaleDefinition = {
  id: 'MBI',
  name: 'MBI 改良 Barthel 指数',
  description: '用于了解日常生活活动能力和自理程度。',
  adminLevel: 'parent_adapted',
  type: 'standard',
  estimatedMinutes: 5,
  questions: [
    { id: 'mbi_eating', text: '进食是否可以独立完成？', category: 'functionActive', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'mbi_dressing', text: '穿衣、洗漱和个人卫生是否可以独立完成？', category: 'functionActive', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'mbi_toilet', text: '如厕和洗澡是否需要他人帮助？', category: 'functionActive', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'mbi_transfer', text: '床椅转移、坐起或站起是否安全稳定？', category: 'functionActive', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'mbi_walk', text: '平地步行和上下楼是否可以完成？', category: 'functionActive', type: 'rating', options: agreementFivePoint, required: true },
  ],
};

export const BERG_SCALE: ScaleDefinition = {
  id: 'Berg',
  name: 'Berg 平衡量表',
  description: '用于了解静态和动态平衡能力，辅助康复师判断跌倒风险和训练进展。',
  adminLevel: 'clinician_only',
  type: 'standard',
  estimatedMinutes: 5,
  questions: [
    { id: 'berg_stand', text: '无支撑站立时是否稳定？', category: 'balance', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'berg_sit_stand', text: '从坐位到站立、再坐下时是否平稳？', category: 'balance', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'berg_reach', text: '站立时向前伸手或轻微转身是否稳定？', category: 'balance', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'berg_turn', text: '转身、改变方向或跨过小障碍时是否安全？', category: 'balance', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'berg_single_leg', text: '单脚站立或窄基底站立是否容易失衡？', category: 'balance', type: 'rating', options: fivePoint, required: true },
  ],
};

export const MMT_SCALE: ScaleDefinition = {
  id: 'MMT',
  name: 'MMT 徒手肌力检查',
  description: '用于家庭侧粗略记录核心、上下肢主要肌群的抗重力和抗阻表现。',
  adminLevel: 'clinician_only',
  type: 'standard',
  estimatedMinutes: 4,
  questions: [
    { id: 'mmt_core', text: '核心和躯干控制力量如何？', category: 'strength', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'mmt_upper', text: '上肢抬举、支撑或抓握力量如何？', category: 'strength', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'mmt_hip', text: '髋部和大腿发力是否稳定？', category: 'strength', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'mmt_knee', text: '膝关节伸直、蹲起或站立发力是否困难？', category: 'strength', type: 'rating', options: agreementFivePoint, required: true },
    { id: 'mmt_ankle', text: '踝足控制和脚尖/脚跟支撑能力如何？', category: 'strength', type: 'rating', options: agreementFivePoint, required: true },
  ],
};

const masOptions = [
  { value: 0, label: '0 级：无肌张力增加' },
  { value: 1, label: '1 级：轻微增加，活动末端阻力' },
  { value: 1.5, label: '1+ 级：轻微增加，后半程阻力' },
  { value: 2, label: '2 级：明显增加，但活动较容易' },
  { value: 3, label: '3 级：显著增加，被动活动困难' },
  { value: 4, label: '4 级：僵直，难以被动活动' },
];

export const MAS_SCALE: ScaleDefinition = {
  id: 'MAS',
  name: 'MAS 改良 Ashworth 痉挛量表',
  description: '用于记录肌张力或痉挛表现。0 分代表无肌张力增加，分值越高代表张力越明显。',
  adminLevel: 'clinician_only',
  type: 'standard',
  estimatedMinutes: 3,
  questions: [
    { id: 'mas_upper_left', text: '左上肢被动活动时的肌张力表现如何？', category: 'tone', type: 'rating', options: masOptions, required: true },
    { id: 'mas_upper_right', text: '右上肢被动活动时的肌张力表现如何？', category: 'tone', type: 'rating', options: masOptions, required: true },
    { id: 'mas_lower_left', text: '左下肢被动活动时的肌张力表现如何？', category: 'tone', type: 'rating', options: masOptions, required: true },
    { id: 'mas_lower_right', text: '右下肢被动活动时的肌张力表现如何？', category: 'tone', type: 'rating', options: masOptions, required: true },
  ],
};

export const HAM_A_SCALE: ScaleDefinition = {
  id: 'HAM-A',
  name: '汉密尔顿焦虑量表 (HAM-A)',
  description: '帮康复师了解孩子最近的情绪、睡眠和身体感受，这样咱们才能更好地判断训练节奏是不是需要调整～',
  adminLevel: 'parent_adapted',
  type: 'standard',
  estimatedMinutes: 5,
  questions: [
    { id: 'hama_mood', text: '孩子最近一周是否感到焦虑、紧张、担忧或预感有不幸的事情要发生？', category: 'mentalHealth', type: 'rating', options: fivePoint, required: true },
    { id: 'hama_tension', text: '孩子最近一周是否有身体紧张感（如肌肉紧绷、坐立不安、易疲劳、易受惊吓）？', category: 'mentalHealth', type: 'rating', options: fivePoint, required: true },
    { id: 'hama_fears', text: '孩子最近一周是否有莫名的恐惧感（如害怕独处、害怕陌生人、害怕去某些场所）？', category: 'mentalHealth', type: 'rating', options: fivePoint, required: true },
    { id: 'hama_sleep', text: '孩子最近一周的睡眠质量如何（入睡困难、睡眠不深、易醒或早醒）？', category: 'functionActive', type: 'rating', options: fivePoint, required: true },
    { id: 'hama_somatic', text: '孩子最近一周是否出现与焦虑相关的身体不适（如头痛、肌肉酸痛、心慌胸闷、胃部不适等）？', category: 'pain', type: 'rating', options: fivePoint, required: true },
  ],
};

export const HOME_WEEKLY_FEEDBACK_SCALE: ScaleDefinition = {
  id: 'HOME_WEEKLY_FEEDBACK_V1',
  name: '居家康复训练周反馈表',
  description: '记录本周康复训练执行情况，帮助康复师调整后续安排。',
  adminLevel: 'parent',
  type: 'custom',
  estimatedMinutes: 3,
  questions: [
    { id: 'training_freq', text: '本周训练频次', category: 'training', type: 'multiline', required: true },
    { id: 'pain_status', text: '是否有异常疼痛或不适？', category: 'pain', type: 'text', required: true },
    { id: 'difficulties', text: '训练过程中遇到什么困难？', category: 'difficulty', type: 'multiline', required: false },
    { id: 'improvements', text: '本周有哪些改善或进步？', category: 'improvement', type: 'multiline', required: false },
    { id: 'questions', text: '有什么问题想咨询康复师？', category: 'question', type: 'multiline', required: false },
  ],
};

export const SCALE_DEFINITIONS: Record<SupportedScaleId, ScaleDefinition> = {
  'SRS-22': SRS22_SCALE,
  ODI: ODI_SCALE,
  VAS: VAS_SCALE,
  MBI: MBI_SCALE,
  Berg: BERG_SCALE,
  MMT: MMT_SCALE,
  MAS: MAS_SCALE,
  'HAM-A': HAM_A_SCALE,
  HOME_WEEKLY_FEEDBACK_V1: HOME_WEEKLY_FEEDBACK_SCALE,
};

export function getScaleDefinition(scaleId: string): ScaleDefinition | undefined {
  return SCALE_DEFINITIONS[scaleId as SupportedScaleId];
}

export function getScaleCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    functionActive: '功能活动',
    function: '功能活动',
    pain: '疼痛',
    selfImage: '身体形象',
    mentalHealth: '心理状态',
    satisfaction: '满意度',
    balance: '平衡',
    strength: '肌力',
    tone: '肌张力',
    training: '训练情况',
    difficulty: '困难',
    improvement: '改善',
    question: '问题',
    other: '其他',
  };
  return labels[category] || category;
}

type DimensionKey = 'functionActive' | 'pain' | 'selfImage' | 'mentalHealth' | 'satisfaction';

const CATEGORY_TO_DIMENSION: Record<string, DimensionKey> = {
  functionActive: 'functionActive',
  function: 'functionActive',
  adl: 'functionActive',
  balance: 'functionActive',
  strength: 'functionActive',
  tone: 'functionActive',
  pain: 'pain',
  selfImage: 'selfImage',
  mentalHealth: 'mentalHealth',
  satisfaction: 'satisfaction',
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function average(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  return round2(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function numericOptions(question: ScaleQuestion): number[] {
  return (question.options || [])
    .map((option) => Number(option.value))
    .filter((value) => Number.isFinite(value));
}

export function calculateScaleScore(
  definition: ScaleDefinition,
  answers: Record<string, number | string>,
): {
  totalScore: number;
  maxScore: number;
  percentageScore: number;
  dimensions: Record<DimensionKey, number>;
} {
  const buckets: Record<DimensionKey, number[]> = {
    functionActive: [],
    pain: [],
    selfImage: [],
    mentalHealth: [],
    satisfaction: [],
  };

  let totalScore = 0;
  let maxScore = 0;

  for (const question of definition.questions) {
    if (question.type !== 'rating' && question.type !== 'choice') continue;

    const selected = Number(answers[question.id]);
    if (!Number.isFinite(selected)) continue;

    const options = numericOptions(question);
    const questionMax = options.length > 0 ? Math.max(...options) : question.max || 5;
    maxScore += questionMax;
    totalScore += selected;

    const dimension = CATEGORY_TO_DIMENSION[question.category || 'functionActive'] || 'functionActive';
    buckets[dimension].push(selected);
  }

  const safeMaxScore = maxScore > 0 ? maxScore : 1;
  return {
    totalScore: round2(totalScore),
    maxScore: round2(safeMaxScore),
    percentageScore: round2((totalScore / safeMaxScore) * 100),
    dimensions: {
      functionActive: average(buckets.functionActive, 5),
      pain: average(buckets.pain, 5),
      selfImage: average(buckets.selfImage, 5),
      mentalHealth: average(buckets.mentalHealth, 5),
      satisfaction: average(buckets.satisfaction, 5),
    },
  };
}

export function calculateSRS22Score(answers: Record<string, number>) {
  return calculateScaleScore(SRS22_SCALE, answers);
}
