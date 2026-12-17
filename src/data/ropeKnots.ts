import raw from './ropeKnots.json';

export interface KnotTyingStep {
  step: number;
  instruction: string;
}

export interface RopeKnot {
  id: string;
  name: string;
  category: string;
  facts: string[];
  tyingSteps?: KnotTyingStep[];
}

export interface GlossaryTerm {
  term: string;
  meaning: string;
}

const data = raw as unknown as {
  glossary: GlossaryTerm[];
  knots: RopeKnot[];
  honestyNoteKnots: string;
  honestyNoteTying: string;
  sourceNote: string;
};

export const ROPE_KNOTS = data.knots;
export const RESCUE_GLOSSARY = data.glossary;
export const KNOTS_HONESTY_NOTE = data.honestyNoteKnots;
export const TYING_STEPS_SOURCE_NOTE = data.honestyNoteTying;
export const TECHNICAL_RESCUE_SOURCE = data.sourceNote;
