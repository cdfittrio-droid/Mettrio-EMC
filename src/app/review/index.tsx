import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import { getDueQueue, recordReview, getReviewStreak, type DueCard, type Grade } from '@/data/srs';
import { recordEvent } from '@/data/gamification';

export default function ReviewScreen() {
  const { colors } = useAppTheme();
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<DueCard[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [streak, setStreak] = useState({ current: 0, longest: 0 });
  const [doneCount, setDoneCount] = useState(0);

  useEffect(() => {
    (async () => {
      const [due, streakState] = await Promise.all([getDueQueue(20, 'ALL'), getReviewStreak()]);
      setQueue(due);
      setStreak(streakState);
      setLoading(false);
    })();
  }, []);

  const current = queue[index];

  async function grade(g: Grade) {
    if (!current) return;
    await recordReview(current.card.id, g);
    await recordEvent({ type: 'review' });
    const newStreak = await getReviewStreak();
    setStreak(newStreak);
    setDoneCount((d) => d + 1);
    setFlipped(false);
    setIndex((i) => i + 1);
  }

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background, justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.streak, { color: colors.textMuted }]}>
          🔥 {streak.current}-day streak (best {streak.longest})
        </Text>
        <Text style={[styles.streak, { color: colors.textMuted }]}>{doneCount} reviewed today</Text>
      </View>

      {!current ? (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.front, { color: colors.text }]}>All caught up!</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            No cards are due right now. Come back later, or review ahead with Flashcards.
          </Text>
        </View>
      ) : (
        <>
          <Text style={[styles.progress, { color: colors.textMuted }]}>
            {index + 1} of {queue.length} due{current.isNew ? ' · new card' : ''}
          </Text>
          <Pressable
            onPress={() => setFlipped((f) => !f)}
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            {!flipped ? (
              <>
                <Text style={[styles.kind, { color: colors.accent }]}>{current.card.kind.replace('-', ' ').toUpperCase()}</Text>
                <Text style={[styles.front, { color: colors.text }]}>{current.card.front}</Text>
                {current.card.frontSubtitle ? (
                  <Text style={[styles.subtitle, { color: colors.textMuted }]}>{current.card.frontSubtitle}</Text>
                ) : null}
                <Text style={[styles.hint, { color: colors.textMuted }]}>Tap to reveal the answer</Text>
              </>
            ) : (
              <>
                {current.card.back.map((line, i) => (
                  <Text key={i} style={[styles.back, { color: colors.text }]}>
                    {line}
                  </Text>
                ))}
              </>
            )}
          </Pressable>

          {flipped && (
            <View style={styles.gradeRow}>
              <Pressable style={[styles.gradeButton, { backgroundColor: '#B3261E' }]} onPress={() => grade('again')}>
                <Text style={styles.gradeButtonText}>Again</Text>
              </Pressable>
              <Pressable style={[styles.gradeButton, { backgroundColor: '#C77700' }]} onPress={() => grade('hard')}>
                <Text style={styles.gradeButtonText}>Hard</Text>
              </Pressable>
              <Pressable style={[styles.gradeButton, { backgroundColor: '#1E7D32' }]} onPress={() => grade('good')}>
                <Text style={styles.gradeButtonText}>Good</Text>
              </Pressable>
              <Pressable style={[styles.gradeButton, { backgroundColor: '#1565C0' }]} onPress={() => grade('easy')}>
                <Text style={styles.gradeButtonText}>Easy</Text>
              </Pressable>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  streak: { fontSize: 12 },
  progress: { fontSize: 12, marginBottom: 8 },
  card: { minHeight: 240, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, padding: 20, justifyContent: 'center' },
  kind: { fontSize: 11, fontWeight: '700', marginBottom: 10, letterSpacing: 0.5 },
  front: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 13, marginBottom: 10 },
  back: { fontSize: 15, marginBottom: 8, lineHeight: 21 },
  hint: { fontSize: 11, marginTop: 16, fontStyle: 'italic' },
  gradeRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  gradeButton: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  gradeButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
