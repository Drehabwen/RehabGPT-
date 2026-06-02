/** Types for ScaleInteractionCard and its sub-components. */

export interface ScaleAnswer {
  questionId: number;
  questionText: string;
  category: 'pain' | 'function' | 'self_image' | 'mental_health' | 'satisfaction';
  score: number;      // 1–5
  answerText: string; // option label
}

export interface ScaleAssessmentData {
  scaleId: 'SRS-22' | 'ODI' | 'VAS';
  scaleName: string;
  filledBy: 'therapist' | 'patient' | 'parent';
  totalScore: number;
  maxScore: number;
  percentageScore: number;
  dimensions: {
    functionActive: number;
    pain: number;
    selfImage: number;
    mentalHealth: number;
    satisfaction?: number;
  };
  answers: ScaleAnswer[];
  aiInterpretation?: string;
  createdAt: number;
}

export interface ScaleQuestion {
  id: number;
  text: string;
  category: 'pain' | 'function' | 'self_image' | 'mental_health' | 'satisfaction';
  options: { score: number; text: string }[];
}

export interface ScaleTemplate {
  id: 'SRS-22' | 'ODI' | 'VAS';
  name: string;
  maxScore: number;
  questions: ScaleQuestion[];
}

export interface ScaleFriendlyMeta {
  duration: string;
  accentColor: string;
  badgeBg: string;
  themeGradient: string;
  iconColor: string;
  dimensions: string[];
  welcomeTitle: string;
  details: string;
}

export interface ScaleInteractionCardProps {
  taskId: string;
  sessionId: string;
  scaleId: 'SRS-22' | 'ODI' | 'VAS';
  onSubmitted?: (data: ScaleAssessmentData) => void;
}
