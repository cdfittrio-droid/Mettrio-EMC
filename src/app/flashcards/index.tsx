import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import { generateFlashcards, type Scope, type Flashcard } from '@/data/flashcards';
import { recordEvent } from '@/data/gamification';

type ScopeFilter = Scope;

export default function FlashcardsScreen() {
  const { colors } = useAppTheme();
  const [scope, setScope] = useState<ScopeFilter>('ALL');
  const [deck, setDeck] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const current = deck[index];

  useEffect(() => {
    let active = true;
    setLoading(true);
    generateFlashcards(scope).then((cards) => {
      if (!active) return;
      setDeck(cards);
      setIndex(0);
      setFlipped(false);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [scope]);

  function newDeck(nextScope: ScopeFilter) {
    setScope(nextScope);
  }

  function next() {
    if (!current) return;
    recordEvent({ type: 'review' }).catch(() => {});
    setFlipped(false);
    setIndex((i) => (i + 1 < deck.length ? i + 1 : 0));
  }

  const chip = (label: string, value: ScopeFilter) => {
    const active = scope === value;
    return (
      <Pressable
        key={value}
        onPress={() => newDeck(value)}
        style={[styles.chip, { backgroundColor: active ? colors.chipActiveBg : colors.chipBg, borderColor: colors.border }]}
      >
        <Text style={{ color: active ? colors.chipActiveText : colors.chipText, fontWeight: active ? '700' : '500' }}>
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.chipsRow}>
        {chip('All', 'ALL')}
        {chip('ALS', 'ALS')}
        {chip('ECT', 'ECT')}
      </View>
      <Text style={[styles.progress, { color: colors.textMuted }]}>
        {loading ? ' ' : deck.length > 0 ? `Card ${index + 1} of ${deck.length}` : 'No cards for this scope'}
      </Text>
      {loading ? (
        <View style={[styles.card, styles.center, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : current ? (
        <Pressable
          onPress={() => setFlipped((f) => !f)}
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          {!flipped ? (
            <>
              <Text style={[styles.kind, { color: colors.accent }]}>{current.kind.replace('-', ' ').toUpperCase()}</Text>
              <Text style={[styles.front, { color: colors.text }]}>{current.front}</Text>
              {current.frontSubtitle ? (
                <Text style={[styles.subtitle, { color: colors.textMuted }]}>{current.frontSubtitle}</Text>
              ) : null}
              <Text style={[styles.hint, { color: colors.textMuted }]}>Tap to flip</Text>
            </>
          ) : (
            <>
              {current.back.map((line, i) => (
                <Text key={i} style={[styles.back, { color: colors.text }]}>
                  {line}
                </Text>
              ))}
              <Text style={[styles.hint, { color: colors.textMuted }]}>Tap to flip back</Text>
            </>
          )}
        </Pressable>
      ) : null}
      <View style={styles.buttonsRow}>
        <Pressable onPress={next} style={[styles.nextButton, { backgroundColor: colors.accent }]}>
          <Text style={styles.nextButtonText}>Next card</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 12 },
  center: { alignItems: 'center', justifyContent: 'center' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 8, marginBottom: 10 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  progress: { paddingHorizontal: 16, fontSize: 12, marginBottom: 10 },
  card: {
    marginHorizontal: 16,
    minHeight: 260,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
    justifyContent: 'center',
  },
  kind: { fontSize: 11, fontWeight: '700', marginBottom: 10, letterSpacing: 0.5 },
  front: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 13, marginBottom: 10 },
  back: { fontSize: 15, marginBottom: 8, lineHeight: 21 },
  hint: { fontSize: 11, marginTop: 16, fontStyle: 'italic' },
  buttonsRow: { paddingHorizontal: 16, marginTop: 20 },
  nextButton: { paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  nextButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
