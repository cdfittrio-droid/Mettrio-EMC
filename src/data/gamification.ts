import AsyncStorage from '@react-native-async-storage/async-storage';
import { getReviewStreak } from './srs';
import { getQuizStats } from './flashcards';

// Recovered verbatim (constants, formula and unlock logic) from the app's
// previously deployed build. See project history: emc-app-phase3-rebuild.

const XP_KEY = '@mettrio_xp_v1';
const STATS_KEY = '@mettrio_gamify_stats_v1';
const BADGES_KEY = '@mettrio_badges_v1';

export const XP_AWARDS = {
  reviewCard: 4,
  quizComplete: 15,
  quizCorrectBonus: 2,
  scenarioStepCorrect: 5,
  scenarioCleanBonus: 20,
  scenarioCompleteBonus: 15,
  sequenceCheck: 10,
  sequencePerfectBonus: 15,
  osceAttempt: 10,
  oscePassBonus: 25,
  brainGameComplete: 12,
  brainGamePerfectBonus: 10,
};

export const LEVEL_TITLES = [
  'First Responder Recruit',
  'Basic Life Support Trainee',
  'Field Responder',
  'Emergency Care Technician',
  'Intermediate Life Support Provider',
  'Advanced Life Support Provider',
  'Senior Paramedic',
  'Lead Clinician',
  'Resuscitation Specialist',
  'Master Clinician',
];

const LEVEL_CURVE_BASE = 75;

export function xpForLevel(n: number): number {
  return Math.round(LEVEL_CURVE_BASE * n * (n + 1) / 2);
}

export interface LevelInfo {
  level: number;
  title: string;
  xpTotal: number;
  xpIntoLevel: number;
  xpForThisLevel: number;
  progress: number;
}

export function getLevelInfo(xpTotal: number): LevelInfo {
  let level = 1;
  while (xpForLevel(level) <= xpTotal && level < 50) level++;
  const floor = level === 1 ? 0 : xpForLevel(level - 1);
  const span = xpForLevel(level) - floor;
  const into = xpTotal - floor;
  return {
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    xpTotal,
    xpIntoLevel: into,
    xpForThisLevel: span,
    progress: span > 0 ? Math.min(1, into / span) : 1,
  };
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: 'teal' | 'gold' | 'purple' | 'blue';
}

export const BADGES: Badge[] = [
  { id: 'first-steps', title: 'First Steps', description: 'Review your first card in Daily Review.', icon: 'footsteps', color: 'teal' },
  { id: 'on-a-roll', title: 'On a Roll', description: 'Reach a 7-day review streak.', icon: 'flame', color: 'gold' },
  { id: 'unstoppable', title: 'Unstoppable', description: 'Reach a 30-day review streak.', icon: 'flash', color: 'gold' },
  { id: 'dedicated-learner', title: 'Dedicated Learner', description: 'Review 100 cards in Daily Review.', icon: 'book', color: 'teal' },
  { id: 'marathoner', title: 'Marathoner', description: 'Review 378 cards — your whole library, once through.', icon: 'ribbon', color: 'teal' },
  { id: 'quiz-whiz', title: 'Quiz Whiz', description: 'Score 80% or higher on a quiz round.', icon: 'bulb', color: 'purple' },
  { id: 'perfect-score', title: 'Perfect Score', description: 'Score 100% on a quiz round.', icon: 'star', color: 'purple' },
  { id: 'case-closed', title: 'Case Closed', description: 'Complete your first Case Simulation.', icon: 'medkit', color: 'blue' },
  { id: 'clean-sweep', title: 'Clean Sweep', description: 'Complete a Case Simulation with every decision correct first try.', icon: 'checkmark-done-circle', color: 'blue' },
  { id: 'sequence-master', title: 'Sequence Master', description: 'Get a Protocol Sequencing drill perfectly in order.', icon: 'list', color: 'purple' },
  { id: 'osce-ready', title: 'OSCE Ready', description: 'Pass your first OSCE Station.', icon: 'clipboard', color: 'blue' },
  { id: 'station-sweep', title: 'Station Sweep', description: 'Pass 5 different OSCE Stations.', icon: 'checkmark-done-circle', color: 'blue' },
  { id: 'puzzle-master', title: 'Puzzle Master', description: 'Complete 10 Brain Games puzzles.', icon: 'extension-puzzle', color: 'gold' },
  { id: 'all-rounder', title: 'All-Rounder', description: 'Try Daily Review, Case Simulations, Protocol Sequencing, and an OSCE Station at least once each.', icon: 'apps', color: 'gold' },
];

interface GamifyStats {
  cardsReviewed: number;
  scenariosCompleted: number;
  scenariosClean: number;
  sequencesChecked: number;
  sequencesPerfect: number;
  oscesAttempted: number;
  oscesPassed: number;
  brainGamesCompleted: number;
  brainGamesPerfect: number;
  distinctModesUsed: string[];
}

const EMPTY_STATS: GamifyStats = {
  cardsReviewed: 0,
  scenariosCompleted: 0,
  scenariosClean: 0,
  sequencesChecked: 0,
  sequencesPerfect: 0,
  oscesAttempted: 0,
  oscesPassed: 0,
  brainGamesCompleted: 0,
  brainGamesPerfect: 0,
  distinctModesUsed: [],
};

async function getStats(): Promise<GamifyStats> {
  try {
    const raw = await AsyncStorage.getItem(STATS_KEY);
    return raw ? { ...EMPTY_STATS, ...JSON.parse(raw) } : { ...EMPTY_STATS };
  } catch {
    return { ...EMPTY_STATS };
  }
}
async function setStats(s: GamifyStats): Promise<void> {
  try {
    await AsyncStorage.setItem(STATS_KEY, JSON.stringify(s));
  } catch {}
}

async function getTotalXp(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(XP_KEY);
    return (raw && parseInt(raw, 10)) || 0;
  } catch {
    return 0;
  }
}
async function addXp(amount: number): Promise<{ total: number; before: number }> {
  const before = await getTotalXp();
  const total = before + amount;
  try {
    await AsyncStorage.setItem(XP_KEY, String(total));
  } catch {}
  return { total, before };
}

async function getEarnedBadgeIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(BADGES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
async function setEarnedBadgeIds(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(BADGES_KEY, JSON.stringify(ids));
  } catch {}
}

export async function getEarnedBadges(): Promise<string[]> {
  return getEarnedBadgeIds();
}

async function checkNewBadges(stats: GamifyStats): Promise<Badge[]> {
  const earned = new Set(await getEarnedBadgeIds());
  const newly: Badge[] = [];
  const streak = await getReviewStreak();
  const quiz = await getQuizStats();
  const unlocked: Record<string, boolean> = {
    'first-steps': stats.cardsReviewed >= 1,
    'on-a-roll': streak.longest >= 7,
    unstoppable: streak.longest >= 30,
    'dedicated-learner': stats.cardsReviewed >= 100,
    marathoner: stats.cardsReviewed >= 378,
    'quiz-whiz': quiz.bestScorePct >= 80,
    'perfect-score': quiz.bestScorePct >= 100,
    'case-closed': stats.scenariosCompleted >= 1,
    'clean-sweep': stats.scenariosClean >= 1,
    'sequence-master': stats.sequencesPerfect >= 1,
    'osce-ready': stats.oscesPassed >= 1,
    'station-sweep': stats.oscesPassed >= 5,
    'puzzle-master': stats.brainGamesCompleted >= 10,
    'all-rounder':
      stats.distinctModesUsed.includes('review') &&
      stats.distinctModesUsed.includes('scenario') &&
      stats.distinctModesUsed.includes('sequence') &&
      stats.distinctModesUsed.includes('osce'),
  };
  for (const badge of BADGES) {
    if (!earned.has(badge.id) && unlocked[badge.id]) {
      earned.add(badge.id);
      newly.push(badge);
    }
  }
  if (newly.length > 0) await setEarnedBadgeIds(Array.from(earned));
  return newly;
}

export type GamifyEvent =
  | { type: 'review' }
  | { type: 'quiz-complete'; correct: number }
  | { type: 'scenario-step-correct' }
  | { type: 'scenario-complete'; clean: boolean }
  | { type: 'sequence-check'; correctCount: number; totalCount: number }
  | { type: 'osce-complete'; passed: boolean }
  | { type: 'brain-game-complete'; game: string; level: number; perfect: boolean };

export interface RecordEventResult {
  xpGained: number;
  xpTotal: number;
  leveledUp: boolean;
  level: LevelInfo;
  newBadges: Badge[];
}

export async function recordEvent(event: GamifyEvent): Promise<RecordEventResult> {
  const stats = await getStats();
  let xp = 0;
  if (event.type === 'review') {
    xp += XP_AWARDS.reviewCard;
    stats.cardsReviewed += 1;
    if (!stats.distinctModesUsed.includes('review')) stats.distinctModesUsed.push('review');
  } else if (event.type === 'quiz-complete') {
    xp += XP_AWARDS.quizComplete + event.correct * XP_AWARDS.quizCorrectBonus;
    if (!stats.distinctModesUsed.includes('quiz')) stats.distinctModesUsed.push('quiz');
  } else if (event.type === 'scenario-step-correct') {
    xp += XP_AWARDS.scenarioStepCorrect;
  } else if (event.type === 'scenario-complete') {
    xp += XP_AWARDS.scenarioCompleteBonus + (event.clean ? XP_AWARDS.scenarioCleanBonus : 0);
    stats.scenariosCompleted += 1;
    if (event.clean) stats.scenariosClean += 1;
    if (!stats.distinctModesUsed.includes('scenario')) stats.distinctModesUsed.push('scenario');
  } else if (event.type === 'sequence-check') {
    const perfect = event.correctCount === event.totalCount;
    xp += XP_AWARDS.sequenceCheck + (perfect ? XP_AWARDS.sequencePerfectBonus : 0);
    stats.sequencesChecked += 1;
    if (perfect) stats.sequencesPerfect += 1;
    if (!stats.distinctModesUsed.includes('sequence')) stats.distinctModesUsed.push('sequence');
  } else if (event.type === 'osce-complete') {
    xp += XP_AWARDS.osceAttempt + (event.passed ? XP_AWARDS.oscePassBonus : 0);
    stats.oscesAttempted += 1;
    if (event.passed) stats.oscesPassed += 1;
    if (!stats.distinctModesUsed.includes('osce')) stats.distinctModesUsed.push('osce');
  } else if (event.type === 'brain-game-complete') {
    xp += XP_AWARDS.brainGameComplete + (event.perfect ? XP_AWARDS.brainGamePerfectBonus : 0);
    stats.brainGamesCompleted += 1;
    if (event.perfect) stats.brainGamesPerfect += 1;
    if (!stats.distinctModesUsed.includes('brain-game')) stats.distinctModesUsed.push('brain-game');
  }
  await setStats(stats);
  const { total, before } = await addXp(xp);
  const newBadges = await checkNewBadges(stats);
  const levelBefore = getLevelInfo(before).level;
  const levelAfter = getLevelInfo(total);
  return {
    xpGained: xp,
    xpTotal: total,
    leveledUp: levelAfter.level > levelBefore,
    level: levelAfter,
    newBadges,
  };
}

export async function getGamifyStats(): Promise<GamifyStats> {
  return getStats();
}
