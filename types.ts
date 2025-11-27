
export enum AppState {
  LANDING = 'LANDING',
  CAMERA = 'CAMERA',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface PredictionResult {
  grade: string;            // e.g., "S", "S+", "왕이 될 상"
  archetype: string;        // e.g., "폭풍 추진력의 불도저 팀장상"
  features: string[];       // e.g., ["넓은 이마는 기획력을 상징", "눈매가 예리하여 실수를 용납 안함"]
  workStyle: string;       // Detailed description of work style
  careerLuck: string;      // Fortune for the year
  hiddenPotential: string; // Undiscovered talent
  luckyItem: string;       // Fun item e.g., "믹스커피 2봉"
  compatibility: string;   // Who they work well with
  cautionaryAdvice: string; // New field: Lighthearted warning/advice
  radarChart: { label: string; value: number }[]; // 5 stats (1-10)
}

// Helper type for the raw JSON response from Gemini
export interface GeminiResponseSchema {
  grade: string;
  archetype: string;
  features: string[];
  workStyle: string;
  careerLuck: string;
  hiddenPotential: string;
  luckyItem: string;
  compatibility: string;
  cautionaryAdvice: string;
  radarChart: { label: string; value: number }[];
}
