export interface ProPlayer {
  id: string;
  nome: string;
  apelido: string;
  jogo: string;
  time: string;
  dpi: number;
  sensibilidade: number;
  edpi: number;
  mouse: string;
  mousepad: string;
  urlAvatar?: string;
}

export interface GameConfig {
  id: string;
  nome: string;
  fatorValorant: number; // Factor to convert to Valorant sens
  yaw: number; // Degrees per count per sens multiplier
  sensPadrao: number;
  dpiPadrao: number;
}

export interface PSARange {
  step: number;
  min: number;
  max: number;
  current: number;
  multiplier: number;
  history: {
    step: number;
    choice: 'high' | 'low';
    min: number;
    max: number;
    result: number;
  }[];
}

export interface AimTrainerStats {
  score: number;
  hits: number;
  misses: number;
  accuracy: number;
  avgReactionMs: number;
}

export interface AICoachResponse {
  sensibilidadeRecomendada: string;
  analiseProblema: string;
  espacoFisicoFeedback: string;
  treinoSugerido: string[];
  dicasErgonomia: string[];
}
