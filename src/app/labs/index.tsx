import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import { LAB_PANELS } from '@/data/labValues';

export default function LabsScreen() {
  const { colors } = useAppTheme();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      {LAB_PANELS.map((panel) => (
        <View key={panel.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.accent }]}>{panel.title}</Text>
          {panel.rows.map((row, i) => (
            <View key={i} style={[styles.row, { borderColor: colors.border }]}>
              <Text style={[styles.test, { color: colors.text }]}>{row.test}</Text>
              <Text style={[styles.range, { color: colors.textMuted }]}>{row.range}</Text>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 12 },
  title: { fontSize: 15, fontWeight: '800', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: StyleSheet.hairlineWidth },
  test: { fontSize: 13, fontWeight: '600' },
  range: { fontSize: 13 },
});
