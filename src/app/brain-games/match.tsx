import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { generateMatch, saveBrainGameLevel, MAX_LEVEL } from '@/data/brainGames';
import { recordEvent } from '@/data/gamification';
import type { Scope } from '@/data/flashcards';
import BrainGameLevelBar from '@/components/BrainGameLevelBar';

interface Card {
  id: string;
  pairId: string;
  label: string;
  kind: 'term' | 'clue';
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Keyed by level+scope so a change remounts this board with fresh state,
// instead of resetting state imperatively inside an effect.
function MatchBoard({ level, scope, onNextLevel }: { level: number; scope: Scope; onNextLevel: () => void }) {
  const { colors } = useAppTheme();
  const pairs = useMemo(() => generateMatch(level, scope), [level, scope]);
  const [cards] = useState<Card[]>(() =>
    shuffle(
      pairs.flatMap((p) => [
        { id: `${p.id}-term`, pairId: p.id, label: p.term, kind: 'term' as const },
        { id: `${p.id}-clue`, pairId: p.id, label: p.clue, kind: 'clue' as const },
      ])
    )
  );
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const recordedRef = useRef(false);

  const complete = pairs.length > 0 && matched.size === pairs.length;
  useEffect(() => {
    if (complete && !recordedRef.current) {
      recordedRef.current = true;
      const perfect = moves <= pairs.length + 2;
      recordEvent({ type: 'brain-game-complete', game: 'match', level, perfect });
    }
  }, [complete, level, moves, pairs.length]);

  function onCardPress(card: Card) {
    if (flipped.includes(card.id) || matched.has(card.pairId)) return;
    if (flipped.length === 2) return;
    const nextFlipped = [...flipped, card.id];
    setFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstId, secondId] = nextFlipped;
      const first = cards.find((c) => c.id === firstId)!;
      const second = cards.find((c) => c.id === secondId)!;
      if (first.pairId === second.pairId && first.id !== second.id) {
        setMatched((m) => new Set(m).add(first.pairId));
        setTimeout(() => setFlipped([]), 400);
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
    }
  }

  return (
    <>
      <Text style={[styles.hint, { color: colors.textMuted }]}>
        Flip two cards at a time to pair each term with its clue. Moves: {moves}
      </Text>

      <View style={styles.grid}>
        {cards.map((card) => {
          const isFlipped = flipped.includes(card.id) || matched.has(card.pairId);
          return (
            <Pressable
              key={card.id}
              onPress={() => onCardPress(card)}
              style={[
                styles.card,
                {
                  backgroundColor: matched.has(card.pairId) ? colors.accent : isFlipped ? colors.chipActiveBg : colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                numberOfLines={4}
                style={{
                  color: isFlipped || matched.has(card.pairId) ? '#FFFFFF' : colors.textMuted,
                  fontSize: 11,
                  textAlign: 'center',
                  fontWeight: card.kind === 'term' ? '700' : '500',
                }}
              >
                {isFlipped ? card.label : '?'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {complete && (
        <View style={[styles.doneCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.doneText, { color: colors.text }]}>
            Level {level} complete in {moves} moves!
          </Text>
          <Pressable onPress={onNextLevel} style={[styles.primaryButton, { backgroundColor: colors.accent }]}>
            <Text style={styles.primaryButtonText}>Next level</Text>
          </Pressable>
        </View>
      )}
    </>
  );
}

export default function MatchScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ level?: string; scope?: string }>();
  const [level, setLevel] = useState(Math.max(1, Math.min(MAX_LEVEL, Number(params.level) || 1)));
  const scope = (params.scope as Scope) || 'ALL';

  function nextLevel() {
    const next = Math.min(MAX_LEVEL, level + 1);
    setLevel(next);
    saveBrainGameLevel('match', next);
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.heading, { color: colors.text }]}>Memory Match</Text>
      <BrainGameLevelBar level={level} onChange={setLevel} />

      <MatchBoard key={`${level}-${scope}`} level={level} scope={scope} onNextLevel={nextLevel} />

      <Pressable onPress={() => router.back()} style={[styles.secondaryButton, { borderColor: colors.border }]}>
        <Text style={{ color: colors.text, fontWeight: '600' }}>Back to Brain Games</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48, alignItems: 'center' },
  heading: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  hint: { fontSize: 12, marginBottom: 14, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, width: '100%' },
  card: {
    width: '28%',
    aspectRatio: 1,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    marginBottom: 8,
  },
  doneCard: { width: '100%', borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, padding: 16, alignItems: 'center', marginTop: 18 },
  doneText: { fontSize: 16, fontWeight: '700', marginBottom: 10, textAlign: 'center' },
  primaryButton: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '700' },
  secondaryButton: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
});
