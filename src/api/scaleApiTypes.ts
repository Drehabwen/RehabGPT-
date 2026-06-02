/** Shared types for the scale API layer. */

export interface PendingScale {
  task_id: string;
  patient_id: string;
  patient_name: string | null;
  session_id: string;
  scale_id: string;
  status: 'pending' | 'completed';
  created_at: string;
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
