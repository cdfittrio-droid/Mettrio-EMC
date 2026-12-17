import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  PAEDIATRIC_SOURCE,
  RESPIRATORY_RATE,
  HEART_RATE,
  BLOOD_PRESSURE,
  TEMPERATURE,
  CALCULATIONS,
  PAEDIATRIC_DRUG_DOSES,
  PAEDIATRIC_GCS,
  FLACC_SCALE,
  WAFFLES_MD,
  ECT_QUICKREF_SOURCE,
  ECT_MEMORY_AIDS,
  ECT_DRUG_DOSE_SUMMARY,
  ECT_PAED_WEIGHT_DOSES,
  ECT_QUICKREF_NOTES,
  type VitalsRow,
} from '@/data/paediatrics';

type Tab = 'vitals' | 'calcs' | 'drugs' | 'ect' | 'gcs' | 'flacc' | 'waffles';

const TABS: { key: Tab; label: string }[] = [
  { key: 'vitals', label: 'Vitals' },
  { key: 'calcs', label: 'Calculations' },
  { key: 'drugs', label: 'Drug Doses (3rd yr)' },
  { key: 'ect', label: 'ECT Quick Ref (2nd yr)' },
  { key: 'gcs', label: 'Paed. GCS' },
  { key: 'flacc', label: 'FLACC' },
  { key: 'waffles', label: 'WAFFLES MD (3rd yr)' },
];

function MiniTable({
  headers,
  rows,
  colors,
}: {
  headers: string[];
  rows: VitalsRow[];
  colors: ReturnType<typeof useAppTheme>['colors'];
}) {
  return (
    <View style={styles.table}>
      <View style={[styles.tableRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <Text style={[styles.tableHeaderCell, { color: colors.textMuted, flex: 1.3 }]}>{headers[0]}</Text>
        {headers.slice(1).map((h, i) => (
          <Text key={i} style={[styles.tableHeaderCell, { color: colors.textMuted, flex: 1 }]}>
            {h}
          </Text>
        ))}
      </View>
      {rows.map((row, ri) => (
        <View key={ri} style={[styles.tableRow, { borderColor: colors.border }]}>
          <Text style={[styles.tableCell, { color: colors.text, flex: 1.3 }]}>{row.ageGroup}</Text>
          {row.values.map((v, i) => (
            <Text key={i} style={[styles.tableCell, { color: colors.text, flex: 1 }]}>
              {v}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

function Card({ children, colors }: { children: React.ReactNode; colors: ReturnType<typeof useAppTheme>['colors'] }) {
  return <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>{children}</View>;
}

export default function PaediatricsScreen() {
  const { colors } = useAppTheme();
  const [tab, setTab] = useState<Tab>('vitals');

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <Text
              key={t.key}
              onPress={() => setTab(t.key)}
              style={[
                styles.tabChip,
                {
                  backgroundColor: active ? colors.chipActiveBg : colors.chipBg,
                  color: active ? colors.chipActiveText : colors.chipText,
                  borderColor: colors.border,
                  fontWeight: active ? '700' : '500',
                },
              ]}
            >
              {t.label}
            </Text>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
        {tab === 'vitals' && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Respiratory Rate</Text>
            <Card colors={colors}>
              <MiniTable headers={RESPIRATORY_RATE.headers} rows={RESPIRATORY_RATE.rows} colors={colors} />
            </Card>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Heart Rate</Text>
            <Card colors={colors}>
              <MiniTable headers={HEART_RATE.headers} rows={HEART_RATE.rows} colors={colors} />
            </Card>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Blood Pressure</Text>
            <Card colors={colors}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ minWidth: 500 }}>
                  <MiniTable headers={BLOOD_PRESSURE.headers} rows={BLOOD_PRESSURE.rows} colors={colors} />
                </View>
              </ScrollView>
            </Card>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Temperature</Text>
            <Card colors={colors}>
              <MiniTable headers={TEMPERATURE.headers} rows={TEMPERATURE.rows} colors={colors} />
            </Card>
            <Text style={[styles.source, { color: colors.textMuted }]}>{PAEDIATRIC_SOURCE}</Text>
          </>
        )}

        {tab === 'calcs' &&
          CALCULATIONS.map((c) => (
            <Card key={c.id} colors={colors}>
              <Text style={[styles.cardTitle, { color: colors.accent }]}>{c.title}</Text>
              {c.formulas.map((f, i) => (
                <Text key={i} style={[styles.formula, { color: colors.text }]}>
                  {'• ' + f}
                </Text>
              ))}
              {c.notes?.map((n, i) => (
                <Text key={i} style={[styles.note, { color: colors.textMuted }]}>
                  {'⚠ ' + n}
                </Text>
              ))}
            </Card>
          ))}

        {tab === 'drugs' && (
          <Card colors={colors}>
            <Text style={[styles.warnBanner, { color: colors.accent }]}>
              Quick-reference teaching doses — cross-check the full official monograph in Drug Formulary before
              relying on this list in the field.
            </Text>
            {PAEDIATRIC_DRUG_DOSES.map((d, i) => (
              <View key={i} style={[styles.drugRow, { borderColor: colors.border }]}>
                <Text style={[styles.drugName, { color: colors.text }]}>{d.drug}</Text>
                <Text style={[styles.drugDose, { color: colors.textMuted }]}>{d.dose}</Text>
              </View>
            ))}
          </Card>
        )}

        {tab === 'gcs' && (
          <Card colors={colors}>
            <Text style={[styles.cardTitle, { color: colors.accent }]}>Eye Opening</Text>
            {PAEDIATRIC_GCS.filter((r) => r.category === 'Eye Opening').map((r, i) => (
              <Text key={i} style={[styles.line, { color: colors.text }]}>
                {r.score} — {r.over1yr}
                {r.under1yr && r.under1yr !== r.over1yr ? ` (${r.under1yr} if <1yr)` : ''}
              </Text>
            ))}
            <Text style={[styles.cardTitle, { color: colors.accent, marginTop: 14 }]}>Motor Response</Text>
            {PAEDIATRIC_GCS.filter((r) => r.category === 'Motor Response').map((r, i) => (
              <Text key={i} style={[styles.line, { color: colors.text }]}>
                {r.score} — {r.over1yr}
              </Text>
            ))}
            <Text style={[styles.cardTitle, { color: colors.accent, marginTop: 14 }]}>Verbal Response</Text>
            {PAEDIATRIC_GCS.filter((r) => r.category === 'Verbal Response').map((r, i) => (
              <Text key={i} style={[styles.line, { color: colors.text }]}>
                {r.score} — &gt;5yrs: {r.over1yr.replace(/ \(>5yrs\)/, '')}
                {r.age2to5 ? ` · 2-5yrs: ${r.age2to5}` : ''}
                {r.age0to23mo ? ` · 0-23mo: ${r.age0to23mo}` : ''}
              </Text>
            ))}
          </Card>
        )}

        {tab === 'flacc' && (
          <Card colors={colors}>
            {FLACC_SCALE.map((r, i) => (
              <View key={i} style={{ marginBottom: 14 }}>
                <Text style={[styles.cardTitle, { color: colors.accent }]}>{r.category}</Text>
                <Text style={[styles.line, { color: colors.text }]}>0 — {r.score0}</Text>
                <Text style={[styles.line, { color: colors.text }]}>1 — {r.score1}</Text>
                <Text style={[styles.line, { color: colors.text }]}>2 — {r.score2}</Text>
              </View>
            ))}
          </Card>
        )}

        {tab === 'waffles' && (
          <Card colors={colors}>
            <Text style={[styles.warnBanner, { color: colors.accent }]}>
              A memory aid bundling weight estimation and the most time-critical paediatric resuscitation doses
              into one mnemonic. This is 3rd-year / ALS scope.
            </Text>
            {WAFFLES_MD.map((r, i) => (
              <View key={i} style={{ marginBottom: 14 }}>
                <Text style={[styles.cardTitle, { color: colors.accent }]}>
                  {r.letter} — {r.topic}
                </Text>
                <Text style={[styles.line, { color: colors.text }]}>Infant: {r.infant}</Text>
                <Text style={[styles.line, { color: colors.text }]}>Older child: {r.older}</Text>
              </View>
            ))}
            <View style={[styles.callout, { borderColor: colors.accent, backgroundColor: colors.background }]}>
              <Text style={[styles.calloutTitle, { color: colors.accent }]}>⚠ Scope difference — Morphine</Text>
              <Text style={[styles.calloutBody, { color: colors.text }]}>
                WAFFLES MD (above, 3rd-year/ALS) has no letter or entry for Morphine. The 2nd-year/ECT
                &quot;ECT Study Notes&quot; Quick Reference does define a Morphine dose. See the &quot;ECT Quick Ref (2nd
                yr)&quot; tab for the exact figures and source — the two scopes genuinely differ here, so both are
                kept, not merged into one &quot;correct&quot; answer.
              </Text>
            </View>
          </Card>
        )}

        {tab === 'ect' && (
          <>
            <Card colors={colors}>
              <Text style={[styles.warnBanner, { color: colors.accent }]}>
                2nd-year / ECT scope — from NUST EMC601Y &quot;ECT Study Notes,&quot; Part 5: Quick Reference, itself
                built from the NECPA/HPCNA ECT Protocol (Oct 2018). Kept separate from 3rd-year/ALS content above
                because dosing differs by scope — check which level applies to you before relying on a figure in
                the field.
              </Text>
              <View style={[styles.callout, { borderColor: colors.accent, backgroundColor: colors.background }]}>
                <Text style={[styles.calloutTitle, { color: colors.accent }]}>
                  ⚠ Morphine — ECT scope has a dose, WAFFLES (ALS) does not
                </Text>
                <Text style={[styles.calloutBody, { color: colors.text }]}>
                  Adult: 3 to 5 mg slow IV (1 mg/30 s), max 20 mg{'\n'}
                  Paediatric: 0.1 mg/kg, max total 0.2 mg/kg{'\n'}
                  Pulmonary oedema (adult): 1 to 1.5 mg increments
                </Text>
              </View>
            </Card>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>Drug Dose Summary</Text>
            <Card colors={colors}>
              {ECT_DRUG_DOSE_SUMMARY.map((d, i) => (
                <View key={i} style={[styles.doseRow, { borderColor: colors.border }]}>
                  <Text style={[styles.cardTitle, { color: colors.accent }]}>{d.drug}</Text>
                  <Text style={[styles.line, { color: colors.text }]}>Adult: {d.adult}</Text>
                  <Text style={[styles.line, { color: colors.text }]}>Paediatric: {d.paediatric}</Text>
                </View>
              ))}
            </Card>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>Paediatric Weight-Based Doses</Text>
            <Card colors={colors}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ minWidth: 760 }}>
                  <View style={[styles.tableRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    {[
                      'Weight',
                      'Adrenaline (anaphylaxis)',
                      'Diazepam IV',
                      'Dextrose',
                      'Fluid bolus',
                      'Paracetamol IV',
                      'Naloxone',
                      'Methylpred/Hydrocort',
                      'Promethazine',
                    ].map((h, i) => (
                      <Text key={i} style={[styles.tableHeaderCell, { color: colors.textMuted, flex: 1 }]}>
                        {h}
                      </Text>
                    ))}
                  </View>
                  {ECT_PAED_WEIGHT_DOSES.map((r, i) => (
                    <View key={i} style={[styles.tableRow, { borderColor: colors.border }]}>
                      <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{r.weight}</Text>
                      <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{r.adrenalineAnaphylaxis}</Text>
                      <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{r.diazepamIv}</Text>
                      <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{r.dextrose}</Text>
                      <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{r.fluidBolus}</Text>
                      <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{r.paracetamolIv}</Text>
                      <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{r.naloxone}</Text>
                      <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{r.methylpredOrHydrocort}</Text>
                      <Text style={[styles.tableCell, { color: colors.text, flex: 1 }]}>{r.promethazine}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </Card>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>Memory Aids</Text>
            <Card colors={colors}>
              {ECT_MEMORY_AIDS.map((m, i) => (
                <View key={i} style={{ marginBottom: 10 }}>
                  <Text style={[styles.cardTitle, { color: colors.accent }]}>{m.mnemonic}</Text>
                  <Text style={[styles.line, { color: colors.text }]}>{m.meaning}</Text>
                </View>
              ))}
            </Card>

            {ECT_QUICKREF_NOTES.length > 0 && (
              <Card colors={colors}>
                <Text style={[styles.cardTitle, { color: colors.accent }]}>Notes</Text>
                {ECT_QUICKREF_NOTES.map((n, i) => (
                  <Text key={i} style={[styles.note, { color: colors.textMuted }]}>
                    {'⚠ ' + n}
                  </Text>
                ))}
              </Card>
            )}
            <Text style={[styles.source, { color: colors.textMuted }]}>{ECT_QUICKREF_SOURCE}</Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 12 },
  tabBar: { maxHeight: 44, marginBottom: 4 },
  tabChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, fontSize: 13, overflow: 'hidden' },
  card: { borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 14 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8, marginTop: 4 },
  cardTitle: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  formula: { fontSize: 14, marginBottom: 4, lineHeight: 20 },
  note: { fontSize: 12, marginTop: 6, fontStyle: 'italic' },
  warnBanner: { fontSize: 12, marginBottom: 10, fontStyle: 'italic' },
  drugRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  drugName: { fontSize: 14, fontWeight: '600', flex: 1 },
  drugDose: { fontSize: 12, flex: 1.4, textAlign: 'right' },
  doseRow: { marginBottom: 8, paddingBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  line: { fontSize: 13, marginBottom: 2 },
  table: { width: '100%' },
  tableRow: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth },
  tableHeaderCell: { fontSize: 12, fontWeight: '700', padding: 8 },
  tableCell: { fontSize: 12, padding: 8 },
  source: { fontSize: 11, marginTop: 8, marginBottom: 24, fontStyle: 'italic' },
  callout: { borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, padding: 12, marginTop: 8 },
  calloutTitle: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  calloutBody: { fontSize: 12, lineHeight: 18 },
});
