export interface TechniqueCard {
  id: string;
  name: string;
  description: string;
  effect: {
    emotional?: Record<string, number>;
    narrative?: Record<string, number>;
    rhythm?: string;
  };
  chainBonus?: Record<string, string>;
}

export interface AnalysisResult {
  detectedTechniques: string[];
  structureMatch: Record<string, { score: number; elements: any }>;
  effectImpact: Record<string, any>;
}

export interface NarrativeState {
  emotional: {
    浸润性: number;
    疏离感: number;
    紧张度: number;
  };
  narrative: {
    意象密度: number;
    情节密度: number;
  };
  rhythm: {
    current: string;
    intensity: number;
  };
}

export interface Chain {
  cards: string[];
  bonus: string;
  multiplier: number;
}

export interface StoryFragment {
  id: string;
  content: string;
  author?: string;
  timestamp: number;
  techniquesUsed: string[];
  stateImpact: Partial<NarrativeState>;
}

export interface StorySegment {
  id: string;
  text: string;
  playerId: string;
  playerName: string;
  techniques: string[];
  chains: Chain[];
  timestamp: number;
}

export interface GamePhase {
  id: string;
  name: string;
  description: string;
  duration: number;
  rules: string[];
}
