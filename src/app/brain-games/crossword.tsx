import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { generateCrossword, saveBrainGameLevel, MAX_LEVEL, type CrosswordEntry } from '@/data/brainGames';
import { recordEvent } from '@/data/gamification';
import type { Scope } from '@/data/flashcards';
import BrainGameLevelBar from '@/components/BrainGameLevelBar';

const SCREEN_WIDTH = Dimensions.get('window').width;

function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

// Keyed by level+scope so a change remounts this board with fresh state,
// instead of resetting state imperatively inside an effect.
function CrosswordBoard({ level, scope, onNextLevel }: { level: number; scope: Scope; onNextLevel: () => void }) {
  const { colors } = useAppTheme();
  const puzzle = useMemo(() => generateCrossword(level, scope), [level, scope]);

  const [filled, setFilled] = useState<Record<string, string>>({});
  const [usedTiles, setUsedTiles] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<number>(0);
  const recordedRef = useRef(false);

  function entryCellsFilled(entry: CrosswordEntry): boolean {
    return entry.cells.every(([r, c]) => filled[cellKey(r, c)]);
  }

  const solvedEntries = puzzle.entries.map(entryCellsFilled);
  const allSolved = solvedEntries.length > 0 && solvedEntries.every(Boolean);

  useEffect(() => {
    if (allSolved && !recordedRef.current) {
      recordedRef.current = true;
      recordEvent({ type: 'brain-game-complete', game: 'crossword', level, perfect: true });
    }
  }, [allSolved, level]);

  // Keep the selected clue pointed at an unsolved entry once the current one is filled in.
  const effectiveSelected = solvedEntries[selected] ? solvedEntries.findIndex((s) => !s) : selected;
  const activeEntry = effectiveSelected >= 0 ? puzzle.entries[effectiveSelected] : undefined;
  const nextBlankIndex = activeEntry
    ? activeEntry.cells.findIndex(([r, c]) => !filled[cellKey(r, c)])
    : -1;
  const nextLetter = activeEntry && nextBlankIndex >= 0 ? activeEntry.answer[nextBlankIndex] : null;

  function onTilePress(tileId: string, letter: string) {
    if (!activeEntry || nextLetter === null || usedTiles.has(tileId)) return;
    if (letter !== nextLetter) return;
    const [r, c] = activeEntry.cells[nextBlankIndex];
    setFilled((f) => ({ ...f, [cellKey(r, c)]: letter }));
    setUsedTiles((u) => new Set(u).add(tileId));
  }

  const cellSize = Math.min(26, Math.floor((SCREEN_WIDTH - 32) / Math.max(puzzle.width, 1)));
  const activeCellSet = new Set((activeEntry?.cells || []).map(([r, c]) => cellKey(r, c)));

  return (
    <>
      <View style={[styles.grid, { width: cellSize * puzzle.width }]}>
        {puzzle.grid.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row' }}>
            {row.map((letter, c) => {
              if (letter === null) {
                return <View key={c} style={{ width: cellSize, height: cellSize }} />;
              }
              const value = filled[cellKey(r, c)];
              const isActive = activeCellSet.has(cellKey(r, c));
              return (
                <View
                  key={c}
                  style={[
                    styles.cell,
                    {
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: isActive ? colors.chipActiveBg : value ? colors.accent : colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: value ? '#FFFFFF' : colors.textMuted, fontWeight: '700', fontSize: Math.max(10, cellSize - 12) }}>
                    {value || ''}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.trayRow}>
        {puzzle.tray.map((tile) => {
          const used = usedTiles.has(tile.id);
          return (
            <Pressable
              key={tile.id}
              disabled={used}
              onPress={() => onTilePress(tile.id, tile.letter)}
              style={[
                styles.tile,
                { backgroundColor: used ? colors.border : colors.card, borderColor: colors.border, opacity: used ? 0.3 : 1 },
              ]}
            >
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{tile.letter}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Clues</Text>
      {puzzle.entries.map((entry, idx) => (
        <Pressable
          key={`${entry.row}-${entry.col}-${entry.direction}`}
          onPress={() => setSelected(idx)}
          style={[
            styles.clueRow,
            {
              backgroundColor: idx === effectiveSelected ? colors.chipBg : colors.card,
              borderColor: colors.border,
              opacity: solvedEntries[idx] ? 0.5 : 1,
            },
          ]}
        >
          <Text style={{ color: colors.text, fontWeight: '700', textDecorationLine: solvedEntries[idx] ? 'line-through' : 'none' }}>
            {entry.direction === 'across' ? 'Across' : 'Down'} &middot; {entry.answer.length} letters
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>{entry.clue}</Text>
        </Pressable>
      ))}

      {allSolved && (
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

export default function CrosswordScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ level?: string; scope?: string }>();
  const [level, setLevel] = useState(Math.max(1, Math.min(MAX_LEVEL, Number(params.level) || 1)));
  const scope = (params.scope as Scope) || 'ALL';

  function nextLevel() {
    const next = Math.min(MAX_LEVEL, level + 1);
    setLevel(next);
    saveBrainGameLevel('crossword', next);
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.heading, { color: colors.text }]}>Medical Crossword</Text>
      <BrainGameLevelBar level={level} onChange={setLevel} />
      <Text style={[styles.hint, { color: colors.textMuted }]}>
        Tap a clue below, then tap letters from the tray in order to fill it in.
      </Text>

      <CrosswordBoard key={`${level}-${scope}`} level={level} scope={scope} onNextLevel={nextLevel} />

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
  grid: { marginBottom: 16 },
  cell: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  trayRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: 18 },
  tile: { width: 36, height: 36, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  sectionLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', alignSelf: 'flex-start', marginBottom: 6 },
  clueRow: { width: '100%', padding: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, marginBottom: 6 },
  doneCard: { width: '100%', borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, padding: 16, alignItems: 'center', marginTop: 14 },
  doneText: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  primaryButton: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '700' },
  secondaryButton: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
});
