import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { OSCE_STATIONS } from '@/data/osceStations';
import { recordEvent, type RecordEventResult } from '@/data/gamification';

export default function OsceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const station = OSCE_STATIONS.find((s) => s.id === id);
  const [variantIdx, setVariantIdx] = useState(0);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [gamifyResult, setGamifyResult] = useState<RecordEventResult | null>(null);

  if (!station) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Station not found.</Text>
      </View>
    );
  }

  const scenario = station.variants && station.variants.length > 0 ? station.variants[variantIdx] : station.candidateInstruction;
  const scoredMarks = station.steps.reduce((sum, s, i) => (checked[i] ? sum + s.maxMarks : sum), 0);
  const totalMarks = station.steps.reduce((sum, s) => sum + s.maxMarks, 0);
  const pct = totalMarks > 0 ? Math.round((scoredMarks / totalMarks) * 100) : 0;

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>{station.title}</Text>
      <Text style={[styles.meta, { color: colors.textMuted }]}>
        Year {station.yearLevel} · {station.timeAllowedMin} min · Pass mark {station.passMarkPct}%
      </Text>
      <Text style={[styles.reference, { color: colors.textMuted }]}>{station.reference}</Text>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.accent }]}>Scenario</Text>
        <Text style={[styles.body, { color: colors.text }]}>{scenario}</Text>
        {station.variants && station.variants.length > 1 && (
          <Pressable
            onPress={() => setVariantIdx((v) => (v + 1) % station.variants!.length)}
            style={[styles.variantBtn, { borderColor: colors.border }]}
          >
            <Text style={{ color: colors.accent, fontWeight: '700' }}>New variation ↻</Text>
          </Pressable>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.accent }]}>Equipment</Text>
        {station.equipment.map((e, i) => (
          <Text key={i} style={[styles.body, { color: colors.text }]}>
            {'\u2022'} {e}
          </Text>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.accent }]}>
          Checklist — {scoredMarks}/{totalMarks} marks ({pct}%)
        </Text>
        {station.steps.map((step, i) => {
          const isChecked = !!checked[i];
          return (
            <Pressable
              key={i}
              onPress={() => setChecked((c) => ({ ...c, [i]: !c[i] }))}
              style={[styles.stepRow, { borderColor: colors.border }]}
            >
              <View
                style={[
                  styles.checkbox,
                  { borderColor: step.critical ? colors.accent : colors.border, backgroundColor: isChecked ? colors.accent : 'transparent' },
                ]}
              >
                {isChecked && <Text style={{ color: '#fff', fontSize: 12 }}>✓</Text>}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.stepText, { color: colors.text }]}>{step.text}</Text>
                <Text style={[styles.stepMarks, { color: colors.textMuted }]}>
                  {step.maxMarks} mark{step.maxMarks === 1 ? '' : 's'}
                  {step.critical ? ' · CRITICAL' : ''}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {!finished ? (
        <Pressable
          onPress={async () => {
            setFinished(true);
            const result = await recordEvent({ type: 'osce-complete', passed: pct >= station.passMarkPct });
            setGamifyResult(result);
          }}
          style={[styles.finishBtn, { backgroundColor: colors.accent }]}
        >
          <Text style={styles.finishBtnText}>Finish station</Text>
        </Pressable>
      ) : (
        gamifyResult && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.heading, { color: colors.accent }]}>
              {pct >= station.passMarkPct ? 'Passed' : 'Not yet a pass'} — +{gamifyResult.xpGained} XP
            </Text>
            <Text style={[styles.body, { color: colors.textMuted }]}>
              Level {gamifyResult.level.level} — {gamifyResult.level.title}
            </Text>
            {gamifyResult.newBadges.map((b) => (
              <Text key={b.id} style={[styles.body, { color: colors.accent }]}>
                🏅 New badge: {b.title}
              </Text>
            ))}
          </View>
        )
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  meta: { fontSize: 13, marginBottom: 2 },
  reference: { fontSize: 12, marginBottom: 16, fontStyle: 'italic' },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 12 },
  heading: { fontSize: 14, fontWeight: '800', marginBottom: 8, textTransform: 'uppercase' },
  body: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  variantBtn: { marginTop: 10, alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, gap: 10 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  stepText: { fontSize: 14, lineHeight: 19 },
  stepMarks: { fontSize: 11, marginTop: 2 },
  finishBtn: { paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 4, marginBottom: 20 },
  finishBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
