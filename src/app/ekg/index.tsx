import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import { EKG_RHYTHMS } from '@/data/ekgRhythms';

export default function EkgScreen() {
  const { colors } = useAppTheme();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.resultCount, { color: colors.textMuted }]}>{EKG_RHYTHMS.length} rhythms</Text>
      <FlatList
        data={EKG_RHYTHMS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 16 }}
        renderItem={({ item }) => {
          const isOpen = expanded === item.id;
          return (
            <Pressable
              onPress={() => setExpanded(isOpen ? null : item.id)}
              style={[styles.card, { borderColor: colors.border, backgroundColor: colors.card }]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.title, { color: colors.text }]}>{item.name}</Text>
                {item.lifeThreatening && <Text style={[styles.lifeThreat, { color: colors.accent }]}>⚠ Life-threatening</Text>}
              </View>
              <Text style={[styles.meta, { color: colors.textMuted }]}>HR: {item.heartRate}</Text>
              {isOpen && (
                <View style={styles.details}>
                  <Text style={[styles.row, { color: colors.text }]}>P wave: {item.pWave}</Text>
                  <Text style={[styles.row, { color: colors.text }]}>PR interval: {item.prInterval}</Text>
                  <Text style={[styles.row, { color: colors.text }]}>QRS complex: {item.qrsComplex}</Text>
                  <Text style={[styles.row, { color: colors.text }]}>Key features: {item.keyFeatures}</Text>
                  <Text style={[styles.row, { color: colors.accent, fontWeight: '700' }]}>Treatment: {item.treatment}</Text>
                </View>
              )}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 12 },
  resultCount: { paddingHorizontal: 16, fontSize: 12, marginBottom: 6 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700' },
  lifeThreat: { fontSize: 11, fontWeight: '700' },
  meta: { fontSize: 12, marginTop: 2 },
  details: { marginTop: 10, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#88888840' },
  row: { fontSize: 13, lineHeight: 19, marginBottom: 4 },
});
