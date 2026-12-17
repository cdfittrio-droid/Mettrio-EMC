import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { findScenario } from '@/data/scenarios';

export default function ScenarioDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const scenario = findScenario(id);
  const [stepIdx, setStepIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; text: string } | null>(null);
  const [retryChoiceIdx, setRetryChoiceIdx] = useState<number | null>(null);

  if (!scenario) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Scenario not found.</Text>
      </View>
    );
  }

  const done = stepIdx >= scenario.steps.length;
  const step = !done ? scenario.steps[stepIdx] : null;

  const choose = (choiceIdx: number) => {
    const choice = step!.choices[choiceIdx];
    setFeedback({ correct: choice.correct, text: choice.feedback });
    setRetryChoiceIdx(choiceIdx);
  };

  const next = () => {
    setFeedback(null);
    setRetryChoiceIdx(null);
    setStepIdx((i) => i + 1);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>{scenario.title}</Text>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.accent }]}>Presentation</Text>
        <Text style={[styles.body, { color: colors.text }]}>{scenario.presentation}</Text>
      </View>

      {done ? (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.heading, { color: colors.accent }]}>Case complete</Text>
          <Text style={[styles.body, { color: colors.text }]}>
            You've worked through every decision point in this case.
          </Text>
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.heading, { color: colors.accent }]}>
            Step {stepIdx + 1} of {scenario.steps.length}
          </Text>
          <Text style={[styles.body, { color: colors.text, marginBottom: 12 }]}>{step!.narrative}</Text>

          {step!.choices.map((choice, i) => {
            const isSelected = retryChoiceIdx === i;
            return (
              <Pressable
                key={i}
                onPress={() => choose(i)}
                style={[
                  styles.choice,
                  {
                    borderColor: isSelected ? (choice.correct ? '#2E8B57' : colors.accent) : colors.border,
                    backgroundColor: isSelected ? (choice.correct ? '#2E8B5720' : colors.accent + '20') : 'transparent',
                  },
                ]}
              >
                <Text style={{ color: colors.text, fontSize: 14 }}>{choice.label}</Text>
              </Pressable>
            );
          })}

          {feedback && (
            <View style={styles.feedbackBox}>
              <Text style={{ color: feedback.correct ? '#2E8B57' : colors.accent, fontWeight: '700', marginBottom: 4 }}>
                {feedback.correct ? 'Correct' : 'Not quite'}
              </Text>
              <Text style={{ color: colors.text, fontSize: 14, lineHeight: 20 }}>{feedback.text}</Text>
              {feedback.correct && (
                <Pressable onPress={next} style={[styles.nextBtn, { backgroundColor: colors.accent }]}>
                  <Text style={{ color: '#fff', fontWeight: '700' }}>
                    {stepIdx + 1 >= scenario.steps.length ? 'Finish' : 'Next step →'}
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 12 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 12 },
  heading: { fontSize: 14, fontWeight: '800', marginBottom: 8, textTransform: 'uppercase' },
  body: { fontSize: 14, lineHeight: 20 },
  choice: { borderRadius: 10, borderWidth: 1.5, padding: 12, marginBottom: 8 },
  feedbackBox: { marginTop: 8, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#88888840' },
  nextBtn: { marginTop: 12, alignSelf: 'flex-start', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 20 },
});
