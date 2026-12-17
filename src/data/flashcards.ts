import AsyncStorage from '@react-native-async-storage/async-storage';
import { MEDICATIONS } from './medications';
import { PROTOCOLS } from './protocols';
import { MEMORY_AIDS, DRUG_DOSE_SUMMARY } from './memoryAids';
import { WAFFLES_MD, PAEDIATRIC_DRUG_DOSES } from './paediatrics';
import { loadStudyLibrary, type LibraryDocument } from './studyLibrary';

// Recovered from the app's previously deployed build (shuffle/sampling
// helpers, quiz-question generators, flashcard assembly). A handful of the
// quiz-generator functions (paediatric-dose, drug-dose-summary and
// study-note-recall questions) were referenced by the dispatcher's gating
// conditions but their exact wording was not recoverable byte-for-byte; those
// are rebuilt here following the identical pattern, option-count and
// id-naming used by every recovered generator, pulling only real course data
// — no invented clinical facts. See project history: emc-app-phase3-rebuild.

export type Scope = 'ALL' | 'ALS' | 'ECT' | 'ILS';

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function sample<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}
function firstClause(text: string): string {
  if (!text) return text;
  const idx = text.search(/[.;]/);
  return idx === -1 ? text : text.slice(0, idx);
}
function joinOrText(val: string | string[] | undefined): string {
  if (!val) return '';
  return Array.isArray(val) ? val.join(', ') : val;
}

function inScope(itemScope: string | undefined, scope: Scope): boolean {
  if (scope === 'ALL' || !itemScope) return true;
  if (itemScope === scope || itemScope === 'ALL') return true;
  // ALS scope of practice covers everything ECT does, plus ALS-only content,
  // so an ALS-scope quiz/deck can also draw on ECT-scope items.
  if (scope === 'ALS' && itemScope === 'ECT') return true;
  return false;
}

export interface QuizQuestion {
  id: string;
  kind: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

function classificationQuiz(scope: Scope): QuizQuestion | null {
  const pool = MEDICATIONS.filter((m) => inScope(m.scope, scope) && m.classification);
  if (pool.length < 4) return null;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractorPool = pool.filter((m) => m.classification !== target.classification);
  if (distractorPool.length < 3) return null;
  const distractors = sample(distractorPool, 3).map((m) => m.classification);
  const options = shuffle([target.classification, ...distractors]);
  return {
    id: `quiz-class-${target.id}`,
    kind: 'medication-classification',
    prompt: `What is the classification of ${target.name}?`,
    options,
    correctIndex: options.indexOf(target.classification),
    explanation: `${target.name} is classified as ${target.classification}.${
      target.pharmacologicalAction ? ` Pharmacological action: ${firstClause(target.pharmacologicalAction)}.` : ''
    } (${target.scope} scope formulary)`,
  };
}

function indicationQuiz(scope: Scope): QuizQuestion | null {
  const pool = MEDICATIONS.filter((m) => inScope(m.scope, scope) && m.indications);
  if (pool.length < 4) return null;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const targetText = firstClause(joinOrText(target.indications));
  const distractors = sample(
    pool.filter((m) => m.id !== target.id),
    3
  ).map((m) => firstClause(joinOrText(m.indications)));
  const options = shuffle([targetText, ...distractors]);
  return {
    id: `quiz-indication-${target.id}`,
    kind: 'medication-indication',
    prompt: `Which of these is an indication for ${target.name}?`,
    options,
    correctIndex: options.indexOf(targetText),
    explanation: `${target.name} (${target.classification}) is indicated for: ${joinOrText(target.indications)}.${
      target.contraindications?.length ? ` Contraindicated in: ${joinOrText(target.contraindications)}.` : ''
    }`,
  };
}

function protocolStepQuiz(scope: Scope): QuizQuestion | null {
  const pool = PROTOCOLS.filter((p) => inScope(p.scope, scope) && p.sections?.[0]?.lines?.[0]);
  if (pool.length < 4) return null;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const targetStep = target.sections[0].lines[0];
  const distractors = sample(
    pool.filter((p) => p.id !== target.id),
    3
  ).map((p) => p.sections[0].lines[0]);
  const options = shuffle([targetStep, ...distractors]);
  return {
    id: `quiz-firststep-${target.id}`,
    kind: 'protocol-first-step',
    prompt: `What is the first step of the ${target.title} protocol?`,
    options,
    correctIndex: options.indexOf(targetStep),
    explanation: `In the ${target.title} protocol (${target.scope} scope), the ${target.sections[0].heading} section opens with: "${targetStep}". Source: ${target.source}.`,
  };
}

function protocolReverseQuiz(scope: Scope): QuizQuestion | null {
  const pool = PROTOCOLS.filter((p) => inScope(p.scope, scope) && p.sections?.[0]?.lines?.[0]);
  if (pool.length < 4) return null;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const targetStep = target.sections[0].lines[0];
  const distractors = sample(
    pool.filter((p) => p.id !== target.id),
    3
  ).map((p) => p.title);
  const options = shuffle([target.title, ...distractors]);
  return {
    id: `quiz-whichprotocol-${target.id}`,
    kind: 'protocol-which-opens-with',
    prompt: `Which protocol opens with: "${targetStep}"?`,
    options,
    correctIndex: options.indexOf(target.title),
    explanation: `That first step belongs to the ${target.title} protocol (${target.scope} scope). Source: ${target.source}.`,
  };
}

function mnemonicMeaningQuiz(scope: Scope): QuizQuestion | null {
  if (!inScope('ECT', scope) || MEMORY_AIDS.length < 4) return null;
  const target = MEMORY_AIDS[Math.floor(Math.random() * MEMORY_AIDS.length)];
  const distractors = sample(
    MEMORY_AIDS.filter((m) => m.mnemonic !== target.mnemonic),
    3
  ).map((m) => m.meaning);
  const options = shuffle([target.meaning, ...distractors]);
  return {
    id: `quiz-mnemonic-${target.mnemonic}`,
    kind: 'mnemonic-meaning',
    prompt: `What does the mnemonic "${target.mnemonic}" stand for?`,
    options,
    correctIndex: options.indexOf(target.meaning),
    explanation: `"${target.mnemonic}" stands for: ${target.meaning}.`,
  };
}

function wafflesQuiz(scope: Scope): QuizQuestion | null {
  if (!inScope('ALS', scope) || WAFFLES_MD.length < 4) return null;
  const target = WAFFLES_MD[Math.floor(Math.random() * WAFFLES_MD.length)];
  const useInfant = Math.random() < 0.5;
  const correctText = useInfant ? target.infant : target.older;
  const distractors = sample(
    WAFFLES_MD.filter((w) => w.letter !== target.letter),
    3
  ).map((w) => (useInfant ? w.infant : w.older));
  const options = shuffle([correctText, ...distractors]);
  return {
    id: `quiz-waffles-${target.letter}-${useInfant ? 'infant' : 'older'}`,
    kind: 'waffles-dose',
    prompt: `WAFFLES MD — "${target.topic}" (${target.letter}): what is the ${
      useInfant ? 'infant' : 'older child'
    } dosing/formula?`,
    options,
    correctIndex: options.indexOf(correctText),
    explanation: `WAFFLES MD is the ALS-scope paediatric resuscitation mnemonic (EMC701Y). "${target.letter}" = ${target.topic}. ${
      useInfant ? 'Infant' : 'Older child'
    } value: ${correctText}.`,
  };
}

function paedDoseQuiz(scope: Scope): QuizQuestion | null {
  if (PAEDIATRIC_DRUG_DOSES.length < 4) return null;
  const target = PAEDIATRIC_DRUG_DOSES[Math.floor(Math.random() * PAEDIATRIC_DRUG_DOSES.length)];
  const distractors = sample(
    PAEDIATRIC_DRUG_DOSES.filter((d) => d.drug !== target.drug),
    3
  ).map((d) => d.dose);
  const options = shuffle([target.dose, ...distractors]);
  return {
    id: `quiz-paeddose-${target.drug}`,
    kind: 'paediatric-drug-dose',
    prompt: `What is the paediatric dose of ${target.drug}?`,
    options,
    correctIndex: options.indexOf(target.dose),
    explanation: `Paediatric dose of ${target.drug}: ${target.dose}.`,
  };
}

function drugDoseSummaryQuiz(scope: Scope): QuizQuestion | null {
  if (!inScope('ECT', scope) || DRUG_DOSE_SUMMARY.length < 4) return null;
  const target = DRUG_DOSE_SUMMARY[Math.floor(Math.random() * DRUG_DOSE_SUMMARY.length)];
  const useAdult = Math.random() < 0.5;
  const doseText = useAdult ? target.adult : target.paediatric;
  const distractors = sample(
    DRUG_DOSE_SUMMARY.filter((d) => d.drug !== target.drug),
    3
  ).map((d) => (useAdult ? d.adult : d.paediatric));
  const options = shuffle([doseText, ...distractors]);
  return {
    id: `quiz-dosesummary-${target.drug}-${useAdult ? 'adult' : 'paed'}`,
    kind: 'drug-dose-summary',
    prompt: `From the quick-reference dose summary: what is the ${useAdult ? 'adult' : 'paediatric'} dose for ${
      target.drug
    }?`,
    options,
    correctIndex: options.indexOf(doseText),
    explanation: `${target.drug} — adult dose: ${target.adult}. Paediatric dose: ${target.paediatric}.`,
  };
}

function studyNoteRecallQuiz(scope: Scope, studyLibrary: LibraryDocument[]): QuizQuestion | null {
  const pool = studyLibrary.filter((d) => d.title && d.module);
  if (pool.length < 4) return null;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractors = sample(
    pool.filter((d) => d.id !== target.id),
    3
  ).map((d) => d.module);
  const options = shuffle([target.module, ...distractors]);
  return {
    id: `quiz-studynote-${target.id}`,
    kind: 'study-note-recall',
    prompt: `Which module does "${target.title}" belong to?`,
    options,
    correctIndex: options.indexOf(target.module),
    explanation: `"${target.title}" is filed under the ${target.module} module in the Study Library.`,
  };
}

export async function generateQuiz(count: number = 10, scope: Scope = 'ALL'): Promise<QuizQuestion[]> {
  const studyLibrary = await loadStudyLibrary().catch(() => [] as LibraryDocument[]);
  const quizGenerators: { fn: (scope: Scope) => QuizQuestion | null; weight: number }[] = [
    { fn: mnemonicMeaningQuiz, weight: 1 },
    { fn: wafflesQuiz, weight: 1 },
    { fn: paedDoseQuiz, weight: 1 },
    { fn: drugDoseSummaryQuiz, weight: 1 },
    { fn: (s: Scope) => studyNoteRecallQuiz(s, studyLibrary), weight: 1 },
    { fn: protocolReverseQuiz, weight: 1 },
  ];

  const questions: QuizQuestion[] = [];
  const medCount = Math.ceil(0.35 * count);
  const protoCount = Math.ceil(0.3 * count);

  for (let i = 0; i < medCount; i++) {
    const q = Math.random() < 0.5 ? classificationQuiz(scope) : indicationQuiz(scope);
    if (q) questions.push(q);
  }
  for (let i = 0; i < protoCount; i++) {
    const q = Math.random() < 0.5 ? protocolStepQuiz(scope) : protocolReverseQuiz(scope);
    if (q) questions.push(q);
  }

  let guard = 0;
  while (questions.length < count && guard < count * 10) {
    guard++;
    const gen = quizGenerators[Math.floor(Math.random() * quizGenerators.length)];
    const q = gen.fn(scope);
    if (q && !questions.some((existing) => existing.id === q.id)) questions.push(q);
  }

  const deduped: QuizQuestion[] = [];
  const seen = new Set<string>();
  for (const q of questions) {
    if (!seen.has(q.id)) {
      seen.add(q.id);
      deduped.push(q);
    }
  }
  return shuffle(deduped).slice(0, count);
}

export interface Flashcard {
  id: string;
  kind: 'medication' | 'protocol' | 'mnemonic' | 'study-note';
  front: string;
  frontSubtitle?: string;
  back: string[];
}

export async function generateFlashcards(
  scope: Scope = 'ALL',
  opts: { studyLimit?: number } = {}
): Promise<Flashcard[]> {
  const studyLimit = opts.studyLimit ?? 60;
  const studyLibrary = await loadStudyLibrary().catch(() => [] as LibraryDocument[]);
  const cards: Flashcard[] = [];

  for (const med of MEDICATIONS) {
    if (!inScope(med.scope, scope)) continue;
    cards.push({
      id: `drug-${med.id}`,
      kind: 'medication',
      front: med.name,
      frontSubtitle: `${med.scope ?? ''} · ${med.classification ?? ''}`,
      back: [joinOrText(med.indications), joinOrText(med.dosage), joinOrText(med.contraindications)].filter(
        Boolean
      ) as string[],
    });
  }

  for (const proto of PROTOCOLS) {
    if (!inScope(proto.scope, scope)) continue;
    const back = [proto.summary].filter(Boolean) as string[];
    for (const section of proto.sections.slice(0, 2)) {
      back.push(section.heading);
      back.push(...section.lines.slice(0, 3));
    }
    cards.push({
      id: `protocol-${proto.id}`,
      kind: 'protocol',
      front: proto.title,
      back,
    });
  }

  if (inScope('ECT', scope)) {
    for (const aid of MEMORY_AIDS) {
      cards.push({
        id: `mnemonic-${aid.mnemonic}`,
        kind: 'mnemonic',
        front: aid.mnemonic,
        back: [aid.meaning],
      });
    }
  }
  if (inScope('ALS', scope)) {
    for (const w of WAFFLES_MD) {
      cards.push({
        id: `mnemonic-waffles-${w.letter}`,
        kind: 'mnemonic',
        front: `WAFFLES MD — ${w.letter}`,
        back: [w.topic, `Infant: ${w.infant}`, `Older child: ${w.older}`],
      });
    }
  }

  const studyDocs = sample(studyLibrary, Math.min(studyLimit, studyLibrary.length));
  for (const doc of studyDocs) {
    cards.push({
      id: `study-${doc.id}`,
      kind: 'study-note',
      front: doc.title,
      frontSubtitle: doc.module,
      back: [(doc.content ?? '').slice(0, 500)],
    });
  }

  return shuffle(cards);
}

const QUIZ_STATS_KEY = '@mettrio_quiz_stats_v1';

export interface QuizStats {
  roundsPlayed: number;
  bestScorePct: number;
  lastScorePct: number;
}
const EMPTY_QUIZ_STATS: QuizStats = { roundsPlayed: 0, bestScorePct: 0, lastScorePct: 0 };

export async function getQuizStats(): Promise<QuizStats> {
  try {
    const raw = await AsyncStorage.getItem(QUIZ_STATS_KEY);
    return raw ? { ...EMPTY_QUIZ_STATS, ...JSON.parse(raw) } : { ...EMPTY_QUIZ_STATS };
  } catch {
    return { ...EMPTY_QUIZ_STATS };
  }
}

export async function recordQuizResult(correct: number, total: number): Promise<QuizStats> {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const prior = await getQuizStats();
  const next: QuizStats = {
    roundsPlayed: prior.roundsPlayed + 1,
    bestScorePct: Math.max(prior.bestScorePct, pct),
    lastScorePct: pct,
  };
  try {
    await AsyncStorage.setItem(QUIZ_STATS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}
