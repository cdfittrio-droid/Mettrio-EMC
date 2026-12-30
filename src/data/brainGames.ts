// Brain Games — procedurally generated puzzles built entirely from the app's
// own real course content (drug names/classifications, mnemonics, protocol
// approach acronyms). No invented clinical facts: every clue/answer pair
// traces back to MEDICATIONS, MEMORY_AIDS or PROTOCOLS.
//
// Levels run 1..MAX_LEVEL for every game. Each level's puzzle is derived
// deterministically from a seed built from (game id, level, scope), so the
// same level always re-generates identically for that player, but different
// levels draw a different word subset, order and layout — with a content
// pool this size the chance of two levels producing an identical puzzle
// across 2000 levels is negligible, and grid layout/order differs even on
// the rare word-set overlap.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MEDICATIONS } from './medications';
import { MEMORY_AIDS } from './memoryAids';
import type { Scope } from './flashcards';

export const MAX_LEVEL = 2000;

export type BrainGameId = 'word-search' | 'match' | 'crossword';

const PROGRESS_KEY = '@mettrio_brain_games_progress_v1';
const DEFAULT_PROGRESS: Record<BrainGameId, number> = { 'word-search': 1, match: 1, crossword: 1 };

export async function loadBrainGameProgress(): Promise<Record<BrainGameId, number>> {
  try {
    const raw = await AsyncStorage.getItem(PROGRESS_KEY);
    return raw ? { ...DEFAULT_PROGRESS, ...JSON.parse(raw) } : { ...DEFAULT_PROGRESS };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export async function saveBrainGameLevel(id: BrainGameId, level: number): Promise<void> {
  const current = await loadBrainGameProgress();
  current[id] = Math.max(1, Math.min(MAX_LEVEL, level));
  try {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(current));
  } catch {}
}

// ---------------------------------------------------------------------------
// Seeded randomness
// ---------------------------------------------------------------------------

function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function rng(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededRng(gameId: string, level: number, scope: Scope): () => number {
  return mulberry32(hashString(`${gameId}:${level}:${scope}`));
}

function shuffleWith<T>(arr: T[], rng: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------------------
// Content bank — every entry traces back to real course data
// ---------------------------------------------------------------------------

export interface WordEntry {
  answer: string; // letters only, uppercase, 3-12 chars
  clue: string;
  scope: Scope;
  source: 'medication' | 'classification' | 'mnemonic';
}

function cleanToken(raw: string): string {
  return raw.replace(/[^a-zA-Z]/g, '').toUpperCase();
}

// Generic qualifiers that precede the actual drug name in a few entries
// ("Medical Oxygen", "Activated Charcoal", "Oral Glucose Powder / Gel") —
// taking the literal first word there produces a meaningless puzzle answer
// ("MEDICAL") instead of the drug itself, so these are skipped in favour of
// the next word. For every other multi-word name (e.g. "Morphine Sulphate",
// "Atropine Sulphate") the first word already is the active drug, with the
// second word just naming its salt form, so the default (first word) stands.
const GENERIC_QUALIFIERS = new Set(['MEDICAL', 'ORAL', 'ACTIVATED', 'INTRAVENOUS', 'NEBULISED', 'INHALED', 'TOPICAL']);

function medicationAnswer(name: string): string {
  const alias = name.match(/\(([^)]+)\)/);
  if (alias) {
    // A parenthetical can itself list several alternative drug names
    // ("Fenoterol/Salbutamol") rather than one alias — cleaning the whole
    // thing concatenates them into an over-length, meaningless string, so
    // each alternative is tried on its own first.
    for (const part of alias[1].split(/[\/,]/)) {
      const cleaned = cleanToken(part);
      if (cleaned.length >= 3 && cleaned.length <= 12) return cleaned;
    }
  }
  const words = name.split(/[\s(]/).filter(Boolean);
  for (const word of words) {
    const cleaned = cleanToken(word);
    if (cleaned.length >= 3 && !GENERIC_QUALIFIERS.has(cleaned)) return cleaned;
  }
  return cleanToken(words[0] || name);
}

// Splits text at the first top-level "/" or "," — one that isn't inside
// parentheses — so a classification like "Peripherally-acting muscle
// relaxant (non-depolarising, aminosteroid)" keeps its parenthetical whole
// instead of being cut off mid-bracket by the comma inside it.
function firstSegment(text: string): string {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if ((ch === '/' || ch === ',') && depth <= 0) return text.slice(0, i);
  }
  return text;
}

function buildBank(): WordEntry[] {
  const entries: WordEntry[] = [];
  const seenAnswers = new Set<string>();

  const add = (answer: string, clue: string, scope: string | undefined, source: WordEntry['source']) => {
    const a = cleanToken(answer);
    if (a.length < 3 || a.length > 12) return;
    const key = `${a}:${source}`;
    if (seenAnswers.has(key)) return;
    seenAnswers.add(key);
    const sc: Scope = scope === 'ALS' || scope === 'ECT' || scope === 'ILS' ? scope : 'ALL';
    entries.push({ answer: a, clue, scope: sc, source });
  };

  for (const med of MEDICATIONS) {
    const answer = medicationAnswer(med.name);
    if (answer) {
      const clue = `Medication: ${firstSegment(med.classification).trim()}`;
      add(answer, clue, med.scope, 'medication');
    }
    const classification = firstSegment(med.classification).trim();
    if (classification) {
      add(classification, `Drug classification (e.g. ${med.name.split('(')[0].trim()})`, med.scope, 'classification');
    }
  }

  for (const aid of MEMORY_AIDS) {
    // Mnemonics are only split into separate puzzle answers where the
    // source data itself lists more than one standalone mnemonic, joined
    // with "/" (e.g. "BM / LLF"), with its meaning split the same way so
    // each piece keeps its own real definition as the clue. A single
    // mnemonic (even a multi-word one like "Hs and Ts" or a hyphenated one
    // like "AEIOU-TIPS") stays one answer with its full meaning as the clue
    // — splitting it on whitespace produced meaningless fragments (and a
    // stray "AND") with no matching definition.
    const mnemonicParts = aid.mnemonic.split('/').map((m) => m.trim()).filter(Boolean);
    const meaningParts = aid.meaning.split('/').map((m) => m.trim()).filter(Boolean);
    mnemonicParts.forEach((part, i) => {
      let clue = meaningParts.length === mnemonicParts.length ? meaningParts[i] : aid.meaning;
      // A couple of meanings lead with a scenario sentence before the actual
      // letter-by-letter expansion ("Newborn chest not moving: Mask,
      // Obstruction, ..."), which spells the answer ("MOVING") right there
      // in its own clue. Keep only the part after that colon — the real
      // expansion — when one is present.
      const colonIndex = clue.indexOf(':');
      if (colonIndex !== -1) clue = clue.slice(colonIndex + 1).trim();
      const answer = part.replace(/\band\b/gi, '').trim();
      add(answer, `Mnemonic: ${clue}`, 'ALL', 'mnemonic');
    });
  }

  return entries;
}

let _bank: WordEntry[] | null = null;
export function getWordBank(): WordEntry[] {
  if (!_bank) _bank = buildBank();
  return _bank;
}

function inScope(itemScope: Scope, scope: Scope): boolean {
  if (scope === 'ALL' || itemScope === 'ALL') return true;
  if (itemScope === scope) return true;
  if (scope === 'ALS' && itemScope === 'ECT') return true;
  return false;
}

function bankForScope(scope: Scope): WordEntry[] {
  const bank = getWordBank().filter((e) => inScope(e.scope, scope));
  return bank.length >= 10 ? bank : getWordBank();
}

function pickUniqueWords(bank: WordEntry[], count: number, rng: () => number): WordEntry[] {
  const shuffled = shuffleWith(bank, rng);
  const chosen: WordEntry[] = [];
  const seen = new Set<string>();
  for (const entry of shuffled) {
    if (chosen.length >= count) break;
    if (seen.has(entry.answer)) continue;
    seen.add(entry.answer);
    chosen.push(entry);
  }
  return chosen;
}

function difficultyCount(level: number, min: number, max: number): number {
  const span = max - min;
  const t = Math.min(1, level / MAX_LEVEL);
  return min + Math.round(span * t);
}

// ---------------------------------------------------------------------------
// Word Search
// ---------------------------------------------------------------------------

export interface WordSearchWord {
  answer: string;
  clue: string;
  cells: [number, number][];
  found: boolean;
}

export interface WordSearchPuzzle {
  level: number;
  size: number;
  grid: string[][];
  words: WordSearchWord[];
}

const DIRECTIONS: [number, number][] = [
  [0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1],
];

export function generateWordSearch(level: number, scope: Scope): WordSearchPuzzle {
  const rng = seededRng('word-search', level, scope);
  const size = difficultyCount(level, 8, 15);
  const wordCount = difficultyCount(level, 5, 10);
  const bank = bankForScope(scope).filter((e) => e.answer.length <= size);
  const words = pickUniqueWords(bank, wordCount, rng);

  const grid: (string | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
  const placed: WordSearchWord[] = [];

  for (const word of words) {
    const letters = word.answer;
    let bestCells: [number, number][] | null = null;
    const dirs = shuffleWith(DIRECTIONS, rng);
    for (const [dr, dc] of dirs) {
      const startRows = shuffleWith(
        Array.from({ length: size }, (_, i) => i),
        rng
      );
      const startCols = shuffleWith(
        Array.from({ length: size }, (_, i) => i),
        rng
      );
      let found = false;
      for (const r of startRows) {
        if (found) break;
        for (const c of startCols) {
          const endR = r + dr * (letters.length - 1);
          const endC = c + dc * (letters.length - 1);
          if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;
          let ok = true;
          const cells: [number, number][] = [];
          for (let i = 0; i < letters.length; i++) {
            const rr = r + dr * i;
            const cc = c + dc * i;
            const existing = grid[rr][cc];
            if (existing !== null && existing !== letters[i]) {
              ok = false;
              break;
            }
            cells.push([rr, cc]);
          }
          if (ok) {
            bestCells = cells;
            found = true;
            break;
          }
        }
      }
      if (bestCells) break;
    }
    if (!bestCells) continue;
    bestCells.forEach(([r, c], i) => {
      grid[r][c] = letters[i];
    });
    placed.push({ answer: word.answer, clue: word.clue, cells: bestCells, found: false });
  }

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const finalGrid: string[][] = grid.map((row) =>
    row.map((cell) => cell ?? alphabet[Math.floor(rng() * alphabet.length)])
  );

  return { level, size, grid: finalGrid, words: placed };
}

export function checkWordSearchSelection(
  puzzle: WordSearchPuzzle,
  start: [number, number],
  end: [number, number]
): WordSearchWord | null {
  const [r1, c1] = start;
  const [r2, c2] = end;
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  const len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) + 1;
  const cells: [number, number][] = [];
  for (let i = 0; i < len; i++) cells.push([r1 + dr * i, c1 + dc * i]);
  const cellKey = (cells: [number, number][]) => cells.map((c) => c.join(',')).join('|');
  const forward = cellKey(cells);
  const backward = cellKey(cells.slice().reverse());
  for (const word of puzzle.words) {
    if (word.found) continue;
    const wordKey = cellKey(word.cells);
    if (wordKey === forward || wordKey === backward) return word;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Memory Match
// ---------------------------------------------------------------------------

export interface MatchPair {
  id: string;
  term: string;
  clue: string;
}

export function generateMatch(level: number, scope: Scope): MatchPair[] {
  const rng = seededRng('match', level, scope);
  const pairCount = difficultyCount(level, 4, 10);
  const bank = bankForScope(scope);
  const words = pickUniqueWords(bank, pairCount, rng);
  return words.map((w, i) => ({ id: `${w.answer}-${i}`, term: w.answer, clue: w.clue }));
}

// ---------------------------------------------------------------------------
// Crossword (CodyCross-style: shared letter tray, tap clue then tap letters)
// ---------------------------------------------------------------------------

export interface CrosswordEntry {
  answer: string;
  clue: string;
  direction: 'across' | 'down';
  row: number;
  col: number;
  cells: [number, number][];
  solved: boolean;
}

export interface CrosswordPuzzle {
  level: number;
  width: number;
  height: number;
  grid: (string | null)[][]; // letter at each filled cell, null elsewhere
  entries: CrosswordEntry[];
  tray: { id: string; letter: string }[]; // one tile per unique filled cell
}

export function generateCrossword(level: number, scope: Scope): CrosswordPuzzle {
  const rng = seededRng('crossword', level, scope);
  const wordCount = difficultyCount(level, 4, 9);
  const bank = bankForScope(scope).filter((e) => e.answer.length >= 3 && e.answer.length <= 10);
  const picked = pickUniqueWords(bank, wordCount, rng).sort((a, b) => b.answer.length - a.answer.length);

  const GRID = 21;
  const offset = Math.floor(GRID / 2);
  const grid: (string | null)[][] = Array.from({ length: GRID }, () => Array(GRID).fill(null));
  const entries: CrosswordEntry[] = [];

  function canPlace(word: string, row: number, col: number, dir: 'across' | 'down'): boolean {
    for (let i = 0; i < word.length; i++) {
      const r = dir === 'across' ? row : row + i;
      const c = dir === 'across' ? col + i : col;
      if (r < 0 || r >= GRID || c < 0 || c >= GRID) return false;
      const existing = grid[r][c];
      if (existing !== null && existing !== word[i]) return false;
    }
    return true;
  }

  function place(word: string, row: number, col: number, dir: 'across' | 'down'): [number, number][] {
    const cells: [number, number][] = [];
    for (let i = 0; i < word.length; i++) {
      const r = dir === 'across' ? row : row + i;
      const c = dir === 'across' ? col + i : col;
      grid[r][c] = word[i];
      cells.push([r, c]);
    }
    return cells;
  }

  picked.forEach((entry, idx) => {
    const word = entry.answer;
    if (idx === 0) {
      const row = offset;
      const col = offset - Math.floor(word.length / 2);
      const cells = place(word, row, col, 'across');
      entries.push({ answer: word, clue: entry.clue, direction: 'across', row, col, cells, solved: false });
      return;
    }

    let placedOk = false;
    const existingLetters: { r: number; c: number; ch: string }[] = [];
    for (const e of entries) {
      for (const [r, c] of e.cells) existingLetters.push({ r, c, ch: grid[r][c] as string });
    }
    const tries = shuffleWith(existingLetters, rng);

    for (const spot of tries) {
      if (placedOk) break;
      for (let i = 0; i < word.length; i++) {
        if (word[i] !== spot.ch) continue;
        // perpendicular to whichever direction the existing letter runs;
        // try down if the crossing cell sits on an across word, else across.
        const crossesAcross = entries.some(
          (e) => e.direction === 'across' && e.cells.some(([r, c]) => r === spot.r && c === spot.c)
        );
        const dir: 'across' | 'down' = crossesAcross ? 'down' : 'across';
        const row = dir === 'down' ? spot.r - i : spot.r;
        const col = dir === 'down' ? spot.c : spot.c - i;
        if (canPlace(word, row, col, dir)) {
          const cells = place(word, row, col, dir);
          entries.push({ answer: word, clue: entry.clue, direction: dir, row, col, cells, solved: false });
          placedOk = true;
          break;
        }
      }
    }

    if (!placedOk) {
      // Disconnected fallback: place on its own free row below the grid's used area.
      for (let r = 0; r < GRID && !placedOk; r++) {
        for (let c = 0; c <= GRID - word.length && !placedOk; c++) {
          if (canPlace(word, r, c, 'across')) {
            const overlapsAny = word.split('').some((_, i) => grid[r][c + i] !== null);
            if (overlapsAny) continue;
            const cells = place(word, r, c, 'across');
            entries.push({ answer: word, clue: entry.clue, direction: 'across', row: r, col: c, cells, solved: false });
            placedOk = true;
          }
        }
      }
    }
  });

  // Trim grid to its used bounding box.
  let minR = GRID, maxR = 0, minC = GRID, maxC = 0;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (grid[r][c] !== null) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }
  const width = maxC - minC + 1;
  const height = maxR - minR + 1;
  const trimmed: (string | null)[][] = Array.from({ length: height }, () => Array(width).fill(null));
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) trimmed[r][c] = grid[minR + r][minC + c];
  }
  const shiftedEntries = entries.map((e) => ({
    ...e,
    row: e.row - minR,
    col: e.col - minC,
    cells: e.cells.map(([r, c]) => [r - minR, c - minC] as [number, number]),
  }));

  // Tray: one tile per unique filled cell, shuffled.
  const trayLetters: string[] = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) if (trimmed[r][c]) trayLetters.push(trimmed[r][c] as string);
  }
  const shuffledTray = shuffleWith(trayLetters, rng);
  const tray = shuffledTray.map((letter, i) => ({ id: `t${i}`, letter }));

  return { level, width, height, grid: trimmed, entries: shiftedEntries, tray };
}
