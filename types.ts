
export interface Question {
  id: string;
  text: string;
  category: 'Economic' | 'Social' | 'Environmental' | 'Foreign Policy';
  description: string;
}

export interface UserAnswer {
  questionId: string;
  value: number; // 1 (Strongly Disagree) to 5 (Strongly Agree)
}

export interface AnalysisResult {
  economicAxis: number; // -10 (Left) to 10 (Right)
  socialAxis: number;   // -10 (Libertarian) to 10 (Authoritarian)
  leanTitle: string;
  summary: string;
  detailedAnalysis: {
    category: string;
    description: string;
    lean: string;
  }[];
}

export enum AppState {
  WELCOME = 'WELCOME',
  LOADING_QUESTIONS = 'LOADING_QUESTIONS',
  ASSESSMENT = 'ASSESSMENT',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS'
}
