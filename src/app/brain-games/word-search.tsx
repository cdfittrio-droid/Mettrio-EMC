import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  generateWordSearch,
  checkWordSearchSelection,
  saveBrainGameLevel,
  MAX_LEVEL,
  type WordSearchWord,
} from '@/data/brainGames';
import { recordEvent } from '@/data/gamification';
import type { Scope } from '@/data/flashcards';
import BrainGameLevelBar from '@/components/BrainGameLevelBar';

const SCREEN_WIDTH = Dimensions.get('window').width;

// Keyed by level+scope so a change remounts this board with fresh state,
// instead of resetting state imperatively inside an effect.
function WordSearchBoard({
  level,
  scope,
  onNextLevel,
}: {
  level: number;
  scope: Scope;
  onNextLevel: () => void;
}) {
  const { colors } = useAppTheme();
  const puzzle = useMemo(() => generateWordSearch(level, scope), [level, scope]);
  const [found, setFound] = useState<Record<string, boolean>>({});
  const [start, setStart] = useState<[number, number] | null>(null);
  const recordedRef = useRef(false);

  const allFound = puzzle.words.length > 0 && puzzle.words.every((w) => found[w.answer]);
  useEffect(() => {
    if (allFound && !recordedRef.current) {
      recordedRef.current = true;
      recordEvent({ type: 'brain-game-complete', game: 'word-search', level, perfect: true });
    }
  }, [allFound, level]);

  const cellSize = Math.min(28, Math.floor((SCREEN_WIDTH - 32) / puzzle.size));

  function onCellPress(r: number, c: number) {
    if (allFound) return;
    if (!start) {
      setStart([r, c]);
      return;
    }
    const match: WordSearchWord | null = checkWordSearchSelection(puzzle, start, [r, c]);
    if (match) {
      setFound((f) => ({ ...f, [match.answer]: true }));
    }
    setStart(null);
  }

  function isCellSelected(r: number, c: number): boolean {
    return !!start && start[0] === r && start[1] === c;
  }

  function isCellInFoundWord(r: number, c: number): boolean {
    return puzzle.words.some((w) => found[w.answer] && w.cells.some(([wr, wc]) => wr === r && wc === c));
  }

  return (
    <>
      <View style={[styles.grid, { width: cellSize * puzzle.size }]}>
        {puzzle.grid.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row' }}>
            {row.map((letter, c) => {
              const inFound = isCellInFoundWord(r, c);
              const selected = isCellSelected(r, c);
              return (
                <Pressable
                  key={c}
                  onPress={() => onCellPress(r, c)}
                  style={[
                    styles.cell,
                    {
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: inFound ? colors.accent : selected ? colors.chipActiveBg : colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: inFound || selected ? '#FFFFFF' : colors.text,
                      fontWeight: '700',
                      fontSize: Math.max(10, cellSize - 14),
                    }}
                  >
                    {letter}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Find</Text>
      {puzzle.words.map((w) => (
        <View
          key={w.answer}
          style={[
            styles.wordRow,
            { backgroundColor: colors.card, borderColor: colors.border, opacity: found[w.answer] ? 0.5 : 1 },
          ]}
        >
          <Text style={{ color: colors.text, fontWeight: '700', textDecorationLine: found[w.answer] ? 'line-through' : 'none' }}>
            {w.answer}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>{w.clue}</Text>
        </View>
      ))}

      {allFound && (
        <View style={[styles.doneCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.doneText, { color: colors.text }]}>Level {level} complete!</Text>
          <Pressable onPress={onNextLevel} style={[styles.primaryButton, { backgroundColor: colors.accent }]}>
            <Text style={styles.primaryButtonText}>Next level</Text>
          </Pressable>
        </View>
      )}
    </>
  );
}

export default function WordSearchScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ level?: string; scope?: string }>();
  const [level, setLevel] = useState(Math.max(1, Math.min(MAX_LEVEL, Number(params.level) || 1)));
  const scope = (params.scope as Scope) || 'ALL';

  function nextLevel() {
    const next = Math.min(MAX_LEVEL, level + 1);
    setLevel(next);
    saveBrainGameLevel('word-search', next);
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.heading, { color: colors.text }]}>Word Search</Text>
      <BrainGameLevelBar level={level} onChange={setLevel} />
      <Text style={[styles.hint, { color: colors.textMuted }]}>
        Tap a start letter, then tap the last letter of the word.
      </Text>

      <WordSearchBoard key={`${level}-${scope}`} level={level} scope={scope} onNextLevel={nextLevel} />

      <Pressable onPress={() => router.back()} style={[styles.secondaryButton, { borderColor: colors.border }]}>
        <Text style={{ color: colors.text, fontWeight: '600' }}>Back to Brain Games</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48, alignItems: 'center' },
  heading: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  hint: { fontSize: 12, marginBottom: 12, textAlign: 'center' },
  grid: { marginBottom: 18 },
  cell: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  sectionLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', alignSelf: 'flex-start', marginBottom: 6 },
  wordRow: { width: '100%', padding: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, marginBottom: 6 },
  doneCard: { width: '100%', borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, padding: 16, alignItems: 'center', marginTop: 14 },
  doneText: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  primaryButton: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '700' },
  secondaryButton: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
});
