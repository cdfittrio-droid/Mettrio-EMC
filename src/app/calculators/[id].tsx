import React, { useMemo, useState } from 'react';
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
});
