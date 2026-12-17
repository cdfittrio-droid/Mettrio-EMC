import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Pressable } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import { ROPE_KNOTS, RESCUE_GLOSSARY, KNOTS_HONESTY_NOTE, TYING_STEPS_SOURCE_NOTE, TECHNICAL_RESCUE_SOURCE } from '@/data/ropeKnots';
import { OSCE_STATIONS } from '@/data/osceStations';

export default function TechnicalRescueScreen() {
  const { colors } = useAppTheme();
  const [expandedKnot, setExpandedKnot] = useState<string | null>(null);
  const [showGlossary, setShowGlossary] = useState(false);
  const harStations = OSCE_STATIONS.filter((s) => s.id.startsWith('har-'));

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.sourceNote, { color: colors.textMuted }]}>{TECHNICAL_RESCUE_SOURCE}</Text>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Rope Knots ({ROPE_KNOTS.length})</Text>
      <Text style={[styles.honesty, { color: colors.accent }]}>{KNOTS_HONESTY_NOTE}</Text>

      {ROPE_KNOTS.map((knot) => {
        const isOpen = expandedKnot === knot.id;
        return (
          <Pressable
            key={knot.id}
            onPress={() => setExpandedKnot(isOpen ? null : knot.id)}
            style={[styles.card, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <Text style={[styles.title, { color: colors.text }]}>{knot.name}</Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>{knot.category}</Text>
            {isOpen && (
              <View style={styles.details}>
                {knot.facts.map((f, i) => (
                  <Text key={i} style={[styles.row, { color: colors.text }]}>
                    {'\u2022'} {f}
                  </Text>
                ))}
                {knot.tyingSteps && knot.tyingSteps.length > 0 && (
                  <>
                    <Text style={[styles.subheading, { color: colors.accent }]}>How to tie it</Text>
                    <Text style={[styles.tinyNote, { color: colors.textMuted }]}>{TYING_STEPS_SOURCE_NOTE}</Text>
                    {knot.tyingSteps.map((s) => (
                      <Text key={s.step} style={[styles.row, { color: colors.text }]}>
                        {s.step}. {s.instruction}
                      </Text>
                    ))}
                  </>
                )}
              </View>
            )}
          </Pressable>
        );
      })}

      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 20 }]}>
        High Angle Rescue OSCE Stations ({harStations.length})
      </Text>
      {harStations.map((s) => (
        <View key={s.id} style={[styles.card, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.text }]}>{s.title}</Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {s.reference} · {s.steps.length} steps · {s.passMarkPct}% pass
          </Text>
        </View>
      ))}

      <Pressable onPress={() => setShowGlossary((v) => !v)} style={[styles.sectionTitleRow]}>
        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 20 }]}>
          Rescue Glossary ({RESCUE_GLOSSARY.length}) {showGlossary ? '▾' : '▸'}
        </Text>
      </Pressable>
      {showGlossary &&
        RESCUE_GLOSSARY.map((g, i) => (
          <View key={i} style={[styles.card, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Text style={[styles.title, { color: colors.text }]}>{g.term}</Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>{g.meaning}</Text>
          </View>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  sourceNote: { fontSize: 11, fontStyle: 'italic', marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
  sectionTitleRow: { marginTop: 4 },
  honesty: { fontSize: 12, marginBottom: 10, lineHeight: 17 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 10 },
  title: { fontSize: 15, fontWeight: '700' },
  meta: { fontSize: 12, marginTop: 2 },
  details: { marginTop: 10, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#88888840' },
  subheading: { fontSize: 12, fontWeight: '800', marginTop: 10, marginBottom: 4, textTransform: 'uppercase' },
  tinyNote: { fontSize: 11, fontStyle: 'italic', marginBottom: 6 },
  row: { fontSize: 13, lineHeight: 19, marginBottom: 4 },
});
