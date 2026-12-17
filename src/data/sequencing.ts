import { PROTOCOLS, type Protocol } from './protocols';
import type { Scope } from './flashcards';

// Protocol Sequencing drill. No old-bundle version of this screen was found
// during data recovery (Phases 1-2), so this is fresh work — built entirely
// from the real, already-recovered PROTOCOLS step data, not invented content.
// The project has no drag-and-drop library installed, so the drill uses a
// tap-to-place interaction: the learner taps shuffled steps in what they
// believe is the correct order.

const MIN_STEPS = 4;
const MAX_STEPS = 8;

function inScope(itemScope: string | undefined, scope: Scope): boolean {
  if (scope === 'ALL' || !itemScope) return true;
  return itemScope === scope || itemScope === 'ALL';
}

function stepsFor(protocol: Protocol): string[] {
  const lines: string[] = [];
  for (const section of protocol.sections) {
    for (const line of section.lines) {
      lines.push(line);
      if (lines.length >= MAX_STEPS) return lines;
    }
  }
  return lines;
}

export interface SequenceableProtocol {
  id: string;
  title: string;
  scope: string;
  stepCount: number;
}

export function getSequenceableProtocols(scope: Scope = 'ALL'): SequenceableProtocol[] {
  return PROTOCOLS.filter((p) => inScope(p.scope, scope) && stepsFor(p).length >= MIN_STEPS).map((p) => ({
    id: p.id,
    title: p.title,
    scope: p.scope,
    stepCount: stepsFor(p).length,
  }));
}

export interface SequenceChallenge {
  protocolId: string;
  title: string;
  correctOrder: string[];
  shuffled: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildSequenceChallenge(protocolId: string): SequenceChallenge | null {
  const protocol = PROTOCOLS.find((p) => p.id === protocolId);
  if (!protocol) return null;
  const correctOrder = stepsFor(protocol);
  if (correctOrder.length < MIN_STEPS) return null;
  let shuffled = shuffle(correctOrder);
  // Guard against an accidental already-correct shuffle.
  let guard = 0;
  while (shuffled.every((s, i) => s === correctOrder[i]) && guard < 10) {
    shuffled = shuffle(correctOrder);
    guard++;
  }
  return { protocolId, title: protocol.title, correctOrder, shuffled };
}

export interface SequenceResult {
  correctCount: number;
  totalCount: number;
  perfect: boolean;
}

export function checkSequence(correctOrder: string[], userOrder: string[]): SequenceResult {
  let correctCount = 0;
  for (let i = 0; i < correctOrder.length; i++) {
    if (userOrder[i] === correctOrder[i]) correctCount++;
  }
  return {
    correctCount,
    totalCount: correctOrder.length,
    perfect: correctCount === correctOrder.length && userOrder.length === correctOrder.length,
  };
}
