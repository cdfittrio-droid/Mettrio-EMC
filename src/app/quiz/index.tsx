import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import { generateQuiz, recordQuizResult, type Scope, type QuizQuestion } from '@/data/flashcards';
import { recordEvent, type RecordEventResult } from '@/data/gamification';

type Phase = 'setup' | 'loading' | 'playing' | 'results';

export default function QuizScreen() {
  const { colors } = useAppTheme();
  const [scope, setScope] = useState<Scope>('ALL');
  const [phase, setPhase] = useState<Phase>('setup');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [gamifyResult, setGamifyResult] = useState<RecordEventResult | null>(null);

  async function start() {
    setPhase('loading');
    const qs = await generateQuiz(10, scope);
    setQuestions(qs);
    setQIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setGamifyResult(null);
    setPhase('playing');
  }

  function choose(optionIndex: number) {
    if (selected !== null) return;
    setSelected(optionIndex);
    const q = questions[qIndex];
    if (optionIndex === q.correctIndex) setCorrectCount((c) => c + 1);
  }

  async function nextQuestion() {
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
      setSelected(null);
    } else {
      const finalCorrect = correctCount;
      await recordQuizResult(finalCorrect, questions.length);
      const result = await recordEvent({ type: 'quiz-complete', correct: finalCorrect });
      setGamifyResult(result);
      setPhase('results');
    }
  }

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

  if (phase === 'setup') {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <Text style={[styles.heading, { color: colors.text }]}>10-question quiz</Text>
        <Text style={[styles.subtext, { color: colors.textMuted }]}>Pick a scope, then start.</Text>
        <View style={styles.chipsRow}>
          {chip('All', 'ALL')}
          {chip('ALS', 'ALS')}
          {chip('ECT', 'ECT')}
        </View>
        <Pressable onPress={start} style={[styles.primaryButton, { backgroundColor: colors.accent }]}>
          <Text style={styles.primaryButtonText}>Start quiz</Text>
        </Pressable>
      </View>
    );
  }

  if (phase === 'loading') {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.accent} />
        <Text style={[styles.subtext, { color: colors.textMuted, marginTop: 10 }]}>Building your quiz…</Text>
      </View>
    );
  }

  if (phase === 'results') {
    const pct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    return (
      <ScrollView contentContainerStyle={[styles.screen, { backgroundColor: colors.background }]}>
        <Text style={[styles.heading, { color: colors.text }]}>
          {correctCount} / {questions.length} correct ({pct}%)
        </Text>
        {gamifyResult && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardLine, { color: colors.text }]}>+{gamifyResult.xpGained} XP</Text>
            <Text style={[styles.cardLine, { color: colors.textMuted }]}>
              Level {gamifyResult.level.level} — {gamifyResult.level.title}
            </Text>
            {gamifyResult.leveledUp && <Text style={[styles.cardLine, { color: colors.accent }]}>Level up!</Text>}
            {gamifyResult.newBadges.map((b) => (
              <Text key={b.id} style={[styles.cardLine, { color: colors.accent }]}>
                🏅 New badge: {b.title}
              </Text>
            ))}
          </View>
        )}
        <Pressable onPress={start} style={[styles.primaryButton, { backgroundColor: colors.accent }]}>
          <Text style={styles.primaryButtonText}>Play again</Text>
        </Pressable>
      </ScrollView>
    );
  }

  const q = questions[qIndex];
  if (!q) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Not enough content to build a quiz for this scope yet.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.progress, { color: colors.textMuted }]}>
        Question {qIndex + 1} of {questions.length}
      </Text>
      <Text style={[styles.prompt, { color: colors.text }]}>{q.prompt}</Text>
      {q.options.map((opt, i) => {
        const isSelected = selected === i;
        const isCorrect = i === q.correctIndex;
        let bg = colors.card;
        if (selected !== null) {
          if (isCorrect) bg = '#1E7D32';
          else if (isSelected) bg = '#B3261E';
        }
        return (
          <Pressable
            key={i}
            onPress={() => choose(i)}
            style={[styles.option, { backgroundColor: bg, borderColor: colors.border }]}
          >
            <Text style={{ color: selected !== null && (isCorrect || isSelected) ? '#FFFFFF' : colors.text }}>{opt}</Text>
          </Pressable>
        );
      })}
      {selected !== null && (
        <>
          {q.explanation && (
            <View style={[styles.explanationBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.explanationLabel, { color: colors.accent }]}>
                {selected === q.correctIndex ? '✓ Correct — why' : '✗ Not quite — why'}
              </Text>
              <Text style={{ color: colors.text, fontSize: 13, lineHeight: 19, marginTop: 4 }}>{q.explanation}</Text>
            </View>
          )}
          <Pressable onPress={nextQuestion} style={[styles.primaryButton, { backgroundColor: colors.accent }]}>
            <Text style={styles.primaryButtonText}>{qIndex + 1 < questions.length ? 'Next question' : 'See results'}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  center: { alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 20, fontWeight: '700', marginBottom: 6 },
  subtext: { fontSize: 13, marginBottom: 14 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  progress: { fontSize: 12, marginBottom: 6 },
  prompt: { fontSize: 17, fontWeight: '600', marginBottom: 16 },
  option: { padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 10 },
  primaryButton: { paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  explanationBox: { borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, padding: 12, marginTop: 4 },
  explanationLabel: { fontSize: 12, fontWeight: '800' },
  card: { borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 16 },
  cardLine: { fontSize: 14, marginBottom: 4 },
});
