import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import { MAX_LEVEL } from '@/data/brainGames';

interface Props {
  level: number;
  onChange: (level: number) => void;
}

// Shared level stepper used by every Brain Games screen: -1 / +1, a jump of
// 10 either way, and clamping to [1, MAX_LEVEL].
export default function BrainGameLevelBar({ level, onChange }: Props) {
  const { colors } = useAppTheme();

  const step = (delta: number) => {
    const next = Math.max(1, Math.min(MAX_LEVEL, level + delta));
    if (next !== level) onChange(next);
  };

  const button = (label: string, delta: number) => (
    <Pressable
      key={label}
      onPress={() => step(delta)}
      style={[styles.stepButton, { borderColor: colors.border, backgroundColor: colors.card }]}
    >
      <Text style={{ color: colors.text, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.row}>
      {button('-10', -10)}
      {button('-1', -1)}
      <Text style={[styles.levelText, { color: colors.text }]}>
        Level {level} / {MAX_LEVEL}
      </Text>
      {button('+1', 1)}
      {button('+10', 10)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 14 },
  stepButton: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth },
  levelText: { fontSize: 14, fontWeight: '700', minWidth: 110, textAlign: 'center' },
});
