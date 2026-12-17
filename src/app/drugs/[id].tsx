import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { findMedication } from '@/data/medications';

function Field({ label, value, color }: { label: string; value?: string; color: string }) {
  if (!value) return null;
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color }]}>{label}</Text>
      <Text style={{ color, fontSize: 14 }}>{value}</Text>
    </View>
  );
}

function ListField({ label, items, color, accent }: { label: string; items?: string[]; color: string; accent: string }) {
  if (!items || items.length === 0) return null;
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: accent }]}>{label}</Text>
      {items.map((it, i) => (
        <Text key={i} style={{ color, fontSize: 14, lineHeight: 20, marginBottom: 3 }}>
          {'\u2022'} {it}
        </Text>
      ))}
    </View>
  );
}

export default function DrugDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const med = findMedication(id);

  if (!med) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Medication not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>{med.name}</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        {med.scope} · {med.classification} · Schedule {med.schedule}
      </Text>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Field label="Pharmacological Action" value={med.pharmacologicalAction as string} color={colors.text} />
        <Field label="Pharmacokinetics" value={med.pharmacokinetics as string} color={colors.text} />
        <Field label="Dosage & Administration" value={med.dosage as string} color={colors.text} />
        <Field label="Max Quantity on Hand" value={med.maxQuantityOnHand as string} color={colors.text} />
        <Field label="Packaging" value={med.packaging as string} color={colors.text} />
        <Field label="Trade Names" value={med.tradeNames as string} color={colors.text} />
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <ListField label="Indications" items={med.indications as string[]} color={colors.text} accent={colors.accent} />
        <ListField label="Contraindications" items={med.contraindications as string[]} color={colors.text} accent={colors.accent} />
        <ListField label="Precautions" items={med.precautions as string[]} color={colors.text} accent={colors.accent} />
        <ListField label="Adverse Effects" items={med.adverseEffects as string[]} color={colors.text} accent={colors.accent} />
      </View>

      {med.source ? (
        <Text style={[styles.source, { color: colors.textMuted }]}>Source: {med.source as string}</Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 13, marginBottom: 16 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 12 },
  field: { marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: '800', marginBottom: 4, textTransform: 'uppercase' },
  source: { fontSize: 11, marginTop: 4, fontStyle: 'italic' },
});
