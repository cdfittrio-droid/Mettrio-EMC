import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateFlashcards, type Flashcard, type Scope } from './flashcards';

// Recovered verbatim (SM-2 spaced-repetition logic) from the app's previously
// deployed build. See project history: emc-app-phase3-rebuild.

const SRS_KEY = '@mettrio_srs_v1';
const STREAK_KEY = '@mettrio_review_streak_v1';

export type Grade = 'again' | 'hard' | 'good' | 'easy';

const GRADE_QUALITY: Record<Grade, number> = { again: 1, hard: 3, good: 4, easy: 5 };

export interface CardState {
  easiness: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string;
  lastGrade: Grade;
  lastReviewed: string;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysIso(dateStr: string, deltaDays: number): string {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

async function readAllStates(): Promise<Record<string, CardState>> {
  try {
    const raw = await AsyncStorage.getItem(SRS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
async function writeAllStates(map: Record<string, CardState>): Promise<void> {
  try {
    await AsyncStorage.setItem(SRS_KEY, JSON.stringify(map));
  } catch {}
}

/** Exact SM-2 grading step recovered from the original build. */
function gradeCard(prior: CardState | undefined, grade: Grade): CardState {
  const quality = GRADE_QUALITY[grade];
  let easiness = prior?.easiness ?? 2.5;
  let repetitions = prior?.repetitions ?? 0;
  let intervalDays = prior?.intervalDays ?? 0;

  easiness += 0.1 - (5 - quality) * (0.08 + 0.02 * (5 - quality));
  if (easiness < 1.3) easiness = 1.3;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions += 1;
    intervalDays =
      repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.max(1, Math.round(intervalDays * easiness));
  }
  if (intervalDays > 180) intervalDays = 180;

  const today = todayIso();
  return {
    easiness: Math.round(easiness * 100) / 100,
    intervalDays,
    repetitions,
    dueDate: addDaysIso(today, intervalDays),
    lastGrade: grade,
    lastReviewed: today,
  };
}

interface StreakState {
  lastDate: string;
  current: number;
  longest: number;
}
const EMPTY_STREAK: StreakState = { lastDate: '', current: 0, longest: 0 };

async function readStreak(): Promise<StreakState> {
  try {
    const raw = await AsyncStorage.getItem(STREAK_KEY);
    return raw ? { ...EMPTY_STREAK, ...JSON.parse(raw) } : { ...EMPTY_STREAK };
  } catch {
    return { ...EMPTY_STREAK };
  }
}
async function writeStreak(s: StreakState): Promise<void> {
  try {
    await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(s));
  } catch {}
}

async function updateStreak(): Promise<void> {
  const streak = await readStreak();
  const today = todayIso();
  if (streak.lastDate === today) return;
  const yesterday = addDaysIso(today, -1);
  const current = streak.lastDate === yesterday ? streak.current + 1 : 1;
  const longest = Math.max(streak.longest, current);
  await writeStreak({ lastDate: today, current, longest });
}

export async function getReviewStreak(): Promise<StreakState> {
  return readStreak();
}

export async function recordReview(cardId: string, grade: Grade): Promise<CardState> {
  const states = await readAllStates();
  const newState = gradeCard(states[cardId], grade);
  states[cardId] = newState;
  await writeAllStates(states);
  await updateStreak();
  return newState;
}

export async function getReviewUniverse(scope: Scope = 'ALL'): Promise<Flashcard[]> {
  return await generateFlashcards(scope, { studyLimit: 100000 });
}

export interface DueCard {
  card: Flashcard;
  state: CardState | undefined;
  isNew: boolean;
}

/** Round-robin interleave due cards by kind, so review sessions mix content types. */
function interleaveByKind(dueList: DueCard[]): DueCard[] {
  const groups = new Map<string, DueCard[]>();
  for (const item of dueList) {
    const key = item.card.kind;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }
  const buckets = Array.from(groups.values());
  const result: DueCard[] = [];
  let remaining = dueList.length;
  let i = 0;
  while (remaining > 0) {
    for (const bucket of buckets) {
      if (i < bucket.length) {
        result.push(bucket[i]);
        remaining--;
      }
    }
    i++;
  }
  return result;
}

export async function getDueQueue(limit: number = 20, scope: Scope = 'ALL'): Promise<DueCard[]> {
  const universe = await getReviewUniverse(scope);
  const states = await readAllStates();
  const today = todayIso();
  const mapped: DueCard[] = universe.map((card) => {
    const state = states[card.id];
    return { card, state, isNew: !state };
  });
  const due = mapped.filter((item) => !item.state || item.state.dueDate <= today);
  due.sort((a, b) => (a.state?.dueDate ?? '0000-00-00').localeCompare(b.state?.dueDate ?? '0000-00-00'));
  return interleaveByKind(due).slice(0, limit);
}

export async function getDueCount(scope: Scope = 'ALL'): Promise<number> {
  return (await getDueQueue(1000000, scope)).length;
}
