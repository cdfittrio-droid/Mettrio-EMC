import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import { MEMORY_AIDS, DRUG_DOSE_SUMMARY, PAED_WEIGHT_DOSES, QUICKREF_NOTES } from '@/data/memoryAids';

export default function MemoryAidsScreen() {
  const { colors } = useAppTheme();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.accent }]}>Mnemonics</Text>
        {MEMORY_AIDS.map((m, i) => (
          <View key={i} style={styles.mnemonicRow}>
            <Text style={[styles.mnemonic, { color: colors.text }]}>{m.mnemonic}</Text>
            <Text style={[styles.meaning, { color: colors.textMuted }]}>{m.meaning}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.accent }]}>Drug Dose Quick Reference</Text>
        {DRUG_DOSE_SUMMARY.map((d, i) => (
          <View key={i} style={[styles.doseRow, { borderColor: colors.border }]}>
            <Text style={[styles.drugName, { color: colors.text }]}>{d.drug}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Adult: {d.adult}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Paediatric: {d.paediatric}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.accent }]}>Paediatric Weight-Based Doses</Text>
        {PAED_WEIGHT_DOSES.map((p, i) => (
          <View key={i} style={[styles.doseRow, { borderColor: colors.border }]}>
            <Text style={[styles.drugName, { color: colors.text }]}>{p.weight}</Text>
            {Object.entries(p)
              .filter(([k]) => k !== 'weight')
              .map(([k, v]) => (
                <Text key={k} style={{ color: colors.textMuted, fontSize: 12 }}>
                  {k}: {v}
                </Text>
              ))}
          </View>
        ))}
      </View>

      {QUICKREF_NOTES.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.heading, { color: colors.accent }]}>Notes</Text>
          {QUICKREF_NOTES.map((n, i) => (
            <Text key={i} style={{ color: colors.text, fontSize: 13, lineHeight: 19, marginBottom: 6 }}>
              {n}
            </Text>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 12 },
  heading: { fontSize: 14, fontWeight: '800', marginBottom: 10, textTransform: 'uppercase' },
  mnemonicRow: { marginBottom: 10 },
  mnemonic: { fontSize: 16, fontWeight: '800' },
  meaning: { fontSize: 13, marginTop: 2 },
  doseRow: { paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth },
  drugName: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
});
