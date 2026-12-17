import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  getSequenceableProtocols,
  buildSequenceChallenge,
  checkSequence,
  type SequenceChallenge,
  type SequenceResult,
} from '@/data/sequencing';
import { recordEvent } from '@/data/gamification';
import type { Scope } from '@/data/flashcards';

export default function SequencingScreen() {
  const { colors } = useAppTheme();
  const [scope, setScope] = useState<Scope>('ALL');
  const [challenge, setChallenge] = useState<SequenceChallenge | null>(null);
  const [placed, setPlaced] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>([]);
  const [result, setResult] = useState<SequenceResult | null>(null);

  const protocols = useMemo(() => getSequenceableProtocols(scope), [scope]);

  function pickProtocol(id: string) {
    const c = buildSequenceChallenge(id);
    if (!c) return;
    setChallenge(c);
    setPool(c.shuffled);
    setPlaced([]);
    setResult(null);
  }

  function placeStep(step: string) {
    if (result) return;
    setPool((p) => p.filter((s) => s !== step));
    setPlaced((p) => [...p, step]);
  }

  function removeStep(step: string) {
    if (result) return;
    setPlaced((p) => p.filter((s) => s !== step));
    setPool((p) => [...p, step]);
  }

  async function check() {
    if (!challenge) return;
    const r = checkSequence(challenge.correctOrder, placed);
    setResult(r);
    await recordEvent({ type: 'sequence-check', correctCount: r.correctCount, totalCount: r.totalCount });
  }

  function reset() {
    setChallenge(null);
    setPlaced([]);
    setPool([]);
    setResult(null);
  }

  const chip = (label: string, value: Scope) => {
    const active = scope === value;
    return (
      <Pressable
        key={value}
        onPress={() => {
          setScope(value);
          reset();
        }}
        style={[styles.chip, { backgroundColor: active ? colors.chipActiveBg : colors.chipBg, borderColor: colors.border }]}
      >
        <Text style={{ color: active ? colors.chipActiveText : colors.chipText, fontWeight: active ? '700' : '500' }}>
          {label}
        </Text>
      </Pressable>
    );
  };

  if (!challenge) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <Text style={[styles.heading, { color: colors.text }]}>Pick a protocol to sequence</Text>
        <View style={styles.chipsRow}>
          {chip('All', 'ALL')}
          {chip('ALS', 'ALS')}
          {chip('ECT', 'ECT')}
        </View>
        <FlatList
          data={protocols}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 32 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => pickProtocol(item.id)}
              style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>{item.stepCount} steps</Text>
            </Pressable>
          )}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.heading, { color: colors.text }]}>{challenge.title}</Text>
      <Text style={[styles.subtext, { color: colors.textMuted }]}>Tap each step, in the order it belongs.</Text>

      <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Your order</Text>
      <View style={[styles.placedBox, { borderColor: colors.border }]}>
        {placed.length === 0 && <Text style={[styles.emptyHint, { color: colors.textMuted }]}>Tap steps below to place them here</Text>}
        {placed.map((step, i) => {
          const isWrong = result && challenge.correctOrder[i] !== step;
          return (
            <Pressable
              key={step + i}
              onPress={() => removeStep(step)}
              style={[
                styles.placedRow,
                {
                  backgroundColor: result ? (isWrong ? '#B3261E' : '#1E7D32') : colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={{ color: result ? '#FFFFFF' : colors.text }}>
                {i + 1}. {step}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {!result && (
        <>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>Remaining steps</Text>
          {pool.map((step, i) => (
            <Pressable
              key={step + i}
              onPress={() => placeStep(step)}
              style={[styles.poolRow, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={{ color: colors.text }}>{step}</Text>
            </Pressable>
          ))}
        </>
      )}

      {result && (
        <View style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.resultText, { color: colors.text }]}>
            {result.correctCount} / {result.totalCount} in the correct position
            {result.perfect ? ' — perfect!' : ''}
          </Text>
          {!result.perfect && (
            <>
              <Text style={[styles.sectionLabel, { color: colors.textMuted, marginTop: 10 }]}>Correct order</Text>
              {challenge.correctOrder.map((step, i) => (
                <Text key={i} style={[styles.correctLine, { color: colors.text }]}>
                  {i + 1}. {step}
                </Text>
              ))}
            </>
          )}
        </View>
      )}

      <View style={styles.buttonsRow}>
        {!result && placed.length === challenge.correctOrder.length && (
          <Pressable onPress={check} style={[styles.primaryButton, { backgroundColor: colors.accent }]}>
            <Text style={styles.primaryButtonText}>Check order</Text>
          </Pressable>
        )}
        <Pressable onPress={reset} style={[styles.secondaryButton, { borderColor: colors.border }]}>
          <Text style={{ color: colors.text, fontWeight: '600' }}>Choose another protocol</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  heading: { fontSize: 18, fontWeight: '700', marginBottom: 6 },
  subtext: { fontSize: 13, marginBottom: 14 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  row: { padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  title: { fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 12, marginTop: 2 },
  sectionLabel: { fontSize: 11, fontWeight: '700', marginBottom: 6, textTransform: 'uppercase' },
  placedBox: { minHeight: 60, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 8, marginBottom: 16 },
  placedRow: { padding: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, marginBottom: 6 },
  emptyHint: { fontSize: 12, fontStyle: 'italic', padding: 8 },
  poolRow: { padding: 12, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, marginBottom: 6 },
  resultCard: { borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 16 },
  resultText: { fontSize: 15, fontWeight: '700' },
  correctLine: { fontSize: 13, marginBottom: 4 },
  buttonsRow: { gap: 10, marginTop: 10, marginBottom: 32 },
  primaryButton: { paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  secondaryButton: { paddingVertical: 12, borderRadius: 10, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth },
});
