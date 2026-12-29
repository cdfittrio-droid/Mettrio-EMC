import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { MAX_LEVEL, loadBrainGameProgress, type BrainGameId } from '@/data/brainGames';
import type { Scope } from '@/data/flashcards';

const GAMES: { id: BrainGameId; title: string; subtitle: string; route: string }[] = [
  {
    id: 'word-search',
    title: 'Word Search',
    subtitle: 'Find drug names, classifications and mnemonics hidden in the grid',
    route: '/brain-games/word-search',
  },
  {
    id: 'match',
    title: 'Memory Match',
    subtitle: 'Flip cards to pair each term with its clue',
    route: '/brain-games/match',
  },
  {
    id: 'crossword',
    title: 'Medical Crossword',
    subtitle: 'Tap a clue, then tap letters from the tray to fill it in',
    route: '/brain-games/crossword',
  },
];

export default function BrainGamesHub() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [scope, setScope] = useState<Scope>('ALL');
  const [progress, setProgress] = useState<Record<BrainGameId, number>>({
    'word-search': 1,
    match: 1,
    crossword: 1,
  });

  useEffect(() => {
    loadBrainGameProgress().then(setProgress);
  }, []);

  const chip = (label: string, value: Scope) => {
    const active = scope === value;
    return (
      <Pressable
        key={value}
        onPress={() => setScope(value)}
        style={[styles.chip, { backgroundColor: active ? colors.chipActiveBg : colors.chipBg, borderColor: colors.border }]}
      >
        <Text style={{ color: active ? colors.chipActiveText : colors.chipText, fontWeight: active ? '700' : '500' }}>
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.heading, { color: colors.text }]}>Brain Games</Text>
      <Text style={[styles.subtext, { color: colors.textMuted }]}>
        Puzzle drills built from your real drug, mnemonic and protocol content. {MAX_LEVEL} levels each,
        never the same twice.
      </Text>

      <View style={styles.chipsRow}>
        {chip('All', 'ALL')}
        {chip('ALS', 'ALS')}
        {chip('ECT', 'ECT')}
        {chip('ILS', 'ILS')}
      </View>

      {GAMES.map((game) => (
        <Pressable
          key={game.id}
          onPress={() =>
            router.push({ pathname: game.route as any, params: { level: String(progress[game.id]), scope } })
          }
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={[styles.cardAccent, { backgroundColor: colors.accent }]} />
          <View style={styles.cardBody}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{game.title}</Text>
            <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>{game.subtitle}</Text>
            <Text style={[styles.cardLevel, { color: colors.accent }]}>
              Level {progress[game.id]} / {MAX_LEVEL}
            </Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48 },
  heading: { fontSize: 20, fontWeight: '800', marginBottom: 6 },
  subtext: { fontSize: 13, marginBottom: 16, lineHeight: 18 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardAccent: { width: 6 },
  cardBody: { flex: 1, padding: 14 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  cardSubtitle: { fontSize: 12.5, marginBottom: 8, lineHeight: 17 },
  cardLevel: { fontSize: 12, fontWeight: '700' },
});
