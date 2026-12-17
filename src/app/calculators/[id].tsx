import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  CALCULATORS,
  fluidMaintenance421,
  ivDripRate,
  ivInfusionRate,
  weightBasedDose,
  shockIndex,
  GCS_EYE,
  GCS_VERBAL,
  GCS_MOTOR,
  BROSELOW_ZONES,
} from '@/data/calculators';
import { calculateWaffelsMD } from '@/data/waffles-md';
import { calculateWafelsM } from '@/data/wafels-m';

function NumInput({ label, value, onChange, colors }: { label: string; value: string; onChange: (v: string) => void; colors: any }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: 4 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType="numeric"
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
      />
    </View>
  );
}

function ResultBox({ children, colors }: { children: React.ReactNode; colors: any }) {
  return (
    <View style={[styles.resultBox, { backgroundColor: colors.accent + '15', borderColor: colors.accent }]}>
      {children}
    </View>
  );
}

export default function CalculatorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const meta = CALCULATORS.find((c) => c.id === id);

  const [weight, setWeight] = useState('');
  const [volume, setVolume] = useState('');
  const [time, setTime] = useState('');
  const [dropFactor, setDropFactor] = useState('20');
  const [mgPerKg, setMgPerKg] = useState('');
  const [hr, setHr] = useState('');
  const [sbp, setSbp] = useState('');
  const [eye, setEye] = useState(4);
  const [verbal, setVerbal] = useState(5);
  const [motor, setMotor] = useState(6);
  const [ageYears, setAgeYears] = useState('');
  const [ageMonthsExtra, setAgeMonthsExtra] = useState('');
  const [knownWeight, setKnownWeight] = useState('');

  const n = (s: string) => parseFloat(s) || 0;

  if (!meta) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Calculator not found.</Text>
      </View>
    );
  }

  let body: React.ReactNode = null;

  if (id === 'fluid-421') {
    const r = fluidMaintenance421(n(weight));
    body = (
      <>
        <NumInput label="Weight (kg)" value={weight} onChange={setWeight} colors={colors} />
        <ResultBox colors={colors}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>{r.ratePerHour} mL/hr</Text>
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 4 }}>{r.breakdown}</Text>
        </ResultBox>
      </>
    );
  } else if (id === 'iv-drip-rate') {
    const r = ivDripRate(n(volume), n(time), n(dropFactor));
    body = (
      <>
        <NumInput label="Volume (mL)" value={volume} onChange={setVolume} colors={colors} />
        <NumInput label="Time (minutes)" value={time} onChange={setTime} colors={colors} />
        <NumInput label="Drop factor (drops/mL)" value={dropFactor} onChange={setDropFactor} colors={colors} />
        <ResultBox colors={colors}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>{r.dropsPerMin} drops/min</Text>
        </ResultBox>
      </>
    );
  } else if (id === 'iv-infusion-rate') {
    const r = ivInfusionRate(n(volume), n(time));
    body = (
      <>
        <NumInput label="Volume (mL)" value={volume} onChange={setVolume} colors={colors} />
        <NumInput label="Time (hours)" value={time} onChange={setTime} colors={colors} />
        <ResultBox colors={colors}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>{r.mlPerHour} mL/hr</Text>
        </ResultBox>
      </>
    );
  } else if (id === 'weight-based-dose') {
    const r = weightBasedDose(n(mgPerKg), n(weight));
    body = (
      <>
        <NumInput label="Dose (mg/kg)" value={mgPerKg} onChange={setMgPerKg} colors={colors} />
        <NumInput label="Weight (kg)" value={weight} onChange={setWeight} colors={colors} />
        <ResultBox colors={colors}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>{r.totalMg} mg total</Text>
        </ResultBox>
      </>
    );
  } else if (id === 'shock-index') {
    const r = shockIndex(n(hr), n(sbp));
    body = (
      <>
        <NumInput label="Heart rate (bpm)" value={hr} onChange={setHr} colors={colors} />
        <NumInput label="Systolic BP (mmHg)" value={sbp} onChange={setSbp} colors={colors} />
        <ResultBox colors={colors}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>{r.index}</Text>
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 4 }}>{r.flag}</Text>
        </ResultBox>
      </>
    );
  } else if (id === 'gcs') {
    const total = eye + verbal + motor;
    const renderOptions = (opts: typeof GCS_EYE, sel: number, setSel: (n: number) => void) => (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
        {opts.map((o) => (
          <Pressable
            key={o.score}
            onPress={() => setSel(o.score)}
            style={[
              styles.gcsChip,
              { borderColor: colors.border, backgroundColor: sel === o.score ? colors.accent : colors.card },
            ]}
          >
            <Text style={{ color: sel === o.score ? '#fff' : colors.text, fontSize: 12 }}>
              {o.score} · {o.label}
            </Text>
          </Pressable>
        ))}
      </View>
    );
    body = (
      <>
        <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: 4 }}>Eye Opening</Text>
        {renderOptions(GCS_EYE, eye, setEye)}
        <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: 4 }}>Verbal Response</Text>
        {renderOptions(GCS_VERBAL, verbal, setVerbal)}
        <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: 4 }}>Motor Response</Text>
        {renderOptions(GCS_MOTOR, motor, setMotor)}
        <ResultBox colors={colors}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>
            GCS {total}/15 (E{eye} V{verbal} M{motor})
          </Text>
        </ResultBox>
      </>
    );
  } else if (id === 'pediatric-broselow') {
    const w = n(weight);
    const zone = BROSELOW_ZONES.find((z) => {
      const [lo, hi] = z.weightKg.split('-').map(Number);
      return w >= lo && w <= hi;
    });
    body = (
      <>
        <NumInput label="Estimated weight (kg)" value={weight} onChange={setWeight} colors={colors} />
        <ResultBox colors={colors}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>
            {zone ? `${zone.color} zone` : 'Outside standard zones'}
          </Text>
        </ResultBox>
        <View style={{ marginTop: 12 }}>
          {BROSELOW_ZONES.map((z) => (
            <Text key={z.color} style={{ color: colors.textMuted, fontSize: 12, marginBottom: 2 }}>
              {z.color}: {z.weightKg} kg
            </Text>
          ))}
        </View>
      </>
    );
  } else if (id === 'waffles-md') {
    const ageMonths = n(ageYears) * 12 + n(ageMonthsExtra);
    const valid = ageMonths > 0;
    const r = valid ? calculateWaffelsMD(ageMonths, n(knownWeight) || undefined) : null;

    const Row = ({ letter, label, children }: { letter: string; label: string; children: React.ReactNode }) => (
      <View style={[styles.waffelRow, { borderColor: colors.border }]}>
        <View style={[styles.waffelLetter, { backgroundColor: colors.accent }]}>
          <Text style={styles.waffelLetterText}>{letter}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14, marginBottom: 2 }}>{label}</Text>
          {children}
        </View>
      </View>
    );
    const Val = ({ children }: { children: React.ReactNode }) => (
      <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>{children}</Text>
    );
    const Note = ({ children }: { children: React.ReactNode }) => (
      <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 2 }}>{children}</Text>
    );

    body = (
      <>
        <View style={[styles.sourceBadge, { borderColor: colors.accent }]}>
          <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '700' }}>
            ✓ Verified against your NUST EMC701Y course resource (WAFFLES-MD Paeds reference table) — every value below is transcribed from that document, not a textbook substitute.
          </Text>
        </View>
        <NumInput label="Age — years" value={ageYears} onChange={setAgeYears} colors={colors} />
        <NumInput label="Age — additional months (0–11)" value={ageMonthsExtra} onChange={setAgeMonthsExtra} colors={colors} />
        <NumInput label="Known actual weight (kg) — optional, overrides age-estimated weight" value={knownWeight} onChange={setKnownWeight} colors={colors} />

        {!valid && (
          <Text style={{ color: colors.textMuted, fontSize: 13 }}>Enter an age above to calculate.</Text>
        )}

        {r && (
          <>
            <ResultBox colors={colors}>
              <Text style={{ color: colors.textMuted, fontSize: 12 }}>{r.ageBand}</Text>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 2 }}>
                Used weight: {n(knownWeight) || r.weightKg} kg
                {n(knownWeight) ? ' (known weight)' : ` (estimated from age)`}
              </Text>
            </ResultBox>

            <Row letter="W" label="Weight">
              <Val>{r.weightKg} kg (estimated from age)</Val>
            </Row>
            <Row letter="A" label="Adrenaline">
              <Val>{r.adrenaline.ivIoMg} mg IV/IO</Val>
              <Val>{r.adrenaline.trachealMg} mg Tracheal</Val>
              <Note>{r.adrenaline.prepNote}</Note>
            </Row>
            <Row letter="F" label="Fluid">
              <Val>{r.fluidBolusMl.low}–{r.fluidBolusMl.high} mL bolus</Val>
              <Note>NaCl 0.9% via buretrol or three-way stopcock and syringe</Note>
            </Row>
            <Row letter="F" label="Fentanyl">
              <Val>{r.fentanylMcg} mcg IN (pain)</Val>
              <Note>Administer undiluted via MAD — max 0.3–0.5 mL per nostril</Note>
            </Row>
            <Row letter="L" label="Lighting (Shock / Defibrillation)">
              <Val>{r.defibJoules.low}–{r.defibJoules.high} J</Val>
              <Note>{r.defibJoules.paddleNote}</Note>
            </Row>
            <Row letter="E" label="ET Tube">
              <Val>Cuffed {r.etTube.cuffedSize} / Uncuffed {r.etTube.uncuffedSize}</Val>
              <Note>Oral depth {r.etTube.oralDepthCm} cm · Nasal depth {r.etTube.nasalDepthCm} cm</Note>
            </Row>
            <Row letter="S" label="Sugar (Dextrose)">
              <Val>{r.dextrose.dextrose50PercentMl} mL of 50% Dextrose + {r.dextrose.naclDiluentMl} mL NaCl</Val>
              <Note>Dilutes the dextrose to 12.5%</Note>
            </Row>
            <Row letter="M" label="Midazolam">
              <Val>{r.midazolamMg} mg IN</Val>
              <Note>Administer undiluted via MAD — max 0.3–0.5 mL per nostril</Note>
            </Row>
            <Row letter="D" label="Diazepam">
              <Val>{r.diazepamMg} mg IV</Val>
              <Note>Undiluted</Note>
            </Row>
          </>
        )}
      </>
    );
  } else if (id === 'wafels-m') {
    const ageY = n(ageYears);
    const valid = ageY > 0;
    const r = valid ? calculateWafelsM(ageY, n(knownWeight) || undefined) : null;

    const Row = ({ letter, label, children }: { letter: string; label: string; children: React.ReactNode }) => (
      <View style={[styles.waffelRow, { borderColor: colors.border }]}>
        <View style={[styles.waffelLetter, { backgroundColor: colors.accent }]}>
          <Text style={styles.waffelLetterText}>{letter}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14, marginBottom: 2 }}>{label}</Text>
          {children}
        </View>
      </View>
    );
    const Val = ({ children }: { children: React.ReactNode }) => (
      <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>{children}</Text>
    );
    const Note = ({ children }: { children: React.ReactNode }) => (
      <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 2 }}>{children}</Text>
    );

    body = (
      <>
        <View style={[styles.sourceBadge, { borderColor: colors.accent }]}>
          <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '700' }}>
            ✓ ECT scope — verified against your NUST EMC601Y course resource (Emergency Medical Care II, Paediatrics lecture slide "WAFELS-M"). This is a DIFFERENT mnemonic from the ALS "WAFFLES MD" calculator above — do not mix the two up.
          </Text>
        </View>
        <View style={[styles.sourceBadge, { borderColor: colors.border, marginTop: -4 }]}>
          <Text style={{ color: colors.textMuted, fontSize: 11 }}>
            Amiodarone is included below as a CPR/cardiac-arrest drug within WAFELS-M's scope, per your confirmation — it isn't slotted into one of the 7 lettered items on the source slide. Its dose is pulled from this app's own verified ECT Drug Formulary entry, not re-derived here.
          </Text>
        </View>
        <NumInput label="Age — years (decimals OK, e.g. 4.5)" value={ageYears} onChange={setAgeYears} colors={colors} />
        <NumInput label="Known actual weight (kg) — optional, overrides age-estimated weight" value={knownWeight} onChange={setKnownWeight} colors={colors} />

        {!valid && (
          <Text style={{ color: colors.textMuted, fontSize: 13 }}>Enter an age above to calculate.</Text>
        )}

        {r && (
          <>
            <ResultBox colors={colors}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>
                Used weight: {n(knownWeight) || r.weightKg} kg
                {n(knownWeight) ? ' (known weight)' : ' (estimated: (age + 4) × 2)'}
              </Text>
            </ResultBox>

            <Row letter="W" label="Weight">
              <Val>{r.weightKg} kg</Val>
              <Note>Formula per source slide: (age + 4) × 2</Note>
            </Row>
            <Row letter="A" label="Adrenaline">
              <Val>{r.adrenalineMg} mg</Val>
              <Note>0.01 mg/kg, 1:10 000</Note>
            </Row>
            <Row letter="F" label="Fluids">
              <Val>{r.fluidBolusMl.low}–{r.fluidBolusMl.high} mL bolus</Val>
              <Note>10–20 mL/kg</Note>
            </Row>
            <Row letter="E" label="Extra-glottic device">
              <Val>Size per weight</Val>
              <Note>The source slide gives no numeric sizing chart — check the device's own weight-based sizing chart for the exact size.</Note>
            </Row>
            <Row letter="L" label="Lightening (Defibrillation)">
              <Val>{r.defibJoules.low}–{r.defibJoules.high} J</Val>
              <Note>2–4 joules/kg</Note>
            </Row>
            <Row letter="S" label="Sugar">
              <Val>{r.dextroseMl} mL of 12.5% solution</Val>
              <Note>1 mL/kg</Note>
            </Row>
            <Row letter="M" label="Morphine">
              <Val>{r.morphineMg} mg</Val>
              <Note>0.1 mg/kg</Note>
            </Row>
            <View style={[styles.waffelRow, { borderColor: colors.accent, borderStyle: 'dashed' }]}>
              <View style={[styles.waffelLetter, { backgroundColor: colors.accent }]}>
                <Text style={styles.waffelLetterText}>+</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14, marginBottom: 2 }}>Amiodarone (CPR / cardiac arrest)</Text>
                <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>
                  Initial: {r.amiodaroneInitialMg} mg IVI slowly
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 2 }}>
                  5 mg/kg, max single dose 300 mg. May repeat x2, max second dose {r.amiodaroneMaxSecondMg} mg, max total {r.amiodaroneMaxTotalMg} mg (15 mg/kg). Dose per the app's verified ECT Drug Formulary Amiodarone entry.
                </Text>
              </View>
            </View>
          </>
        )}
      </>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>{meta.title}</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>{meta.description}</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>{body}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 13, marginBottom: 16 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14 },
  input: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 16 },
  resultBox: { borderRadius: 10, borderWidth: 1.5, padding: 14, marginTop: 4 },
  gcsChip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  sourceBadge: { borderWidth: 1.5, borderRadius: 10, padding: 10, marginBottom: 14 },
  waffelRow: {
    flexDirection: 'row',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
  },
  waffelLetter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waffelLetterText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});
