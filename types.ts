export enum BloomLevel {
  ALL = 'all',
  REMEMBER = 'remember',
  UNDERSTAND = 'understand',
  APPLY = 'apply',
  ANALYZE = 'analyze',
  EVALUATE = 'evaluate',
  CREATE = 'create',
}

export interface Question {
  id: string;
  q: string; // The question text (supports HTML/line breaks)
  a: string; // The final answer
  steps: string[]; // Array of solution steps
  type: string; // Type identifier for internal tracking
  bloomLevel: BloomLevel; // The approximate cognitive level
}

export interface GeneratorOptions {
  level: BloomLevel;
  count: number;
  seed: string;
}

export type RNG = () => number;