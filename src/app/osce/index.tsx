import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { OSCE_STATIONS, stationsForYear } from '@/data/osceStations';

type YearFilter = 1 | 2 | 3 | 'all';

export default function OsceScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [year, setYear] = useState<YearFilter>('all');

  const data = useMemo(() => stationsForYear(year), [year]);

  const chip = (label: string, value: YearFilter) => {
    const active = year === value;
    const count = value === 'all' ? OSCE_STATIONS.length : OSCE_STATIONS.filter((s) => s.yearLevel === value).length;
    return (
      <Pressable
        key={String(value)}
        onPress={() => setYear(value)}
        style={[styles.chip, { backgroundColor: active ? colors.chipActiveBg : colors.chipBg, borderColor: colors.border }]}
      >
        <Text style={{ color: active ? colors.chipActiveText : colors.chipText, fontWeight: active ? '700' : '500' }}>
          {label} · {count}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.chipsRow}>
        {chip('All years', 'all')}
        {chip('1st year', 1)}
        {chip('2nd year', 2)}
        {chip('3rd year', 3)}
      </View>
      <Text style={[styles.resultCount, { color: colors.textMuted }]}>{data.length} stations</Text>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        renderItem={({ item }) => {
          const totalMarks = item.steps.reduce((sum, s) => sum + s.maxMarks, 0);
          const criticalCount = item.steps.filter((s) => s.critical).length;
          return (
            <Pressable
              onPress={() => router.push(`/osce/${item.id}`)}
              style={[styles.row, { borderColor: colors.border, backgroundColor: colors.card }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.meta, { color: colors.textMuted }]}>
                  Year {item.yearLevel} · {item.timeAllowedMin} min · {item.steps.length} steps · {totalMarks} marks
                  {criticalCount > 0 ? ` · ${criticalCount} critical` : ''} · {item.passMarkPct}% pass
                </Text>
                {item.officialSource && (
                  <Text style={[styles.badge, { color: colors.accent }]}>Verbatim from real mark sheet</Text>
                )}
              </View>
              <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 12 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 8, marginBottom: 10 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  resultCount: { paddingHorizontal: 16, fontSize: 12, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 8, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  title: { fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 12, marginTop: 2 },
  badge: { fontSize: 11, marginTop: 4, fontWeight: '700' },
  chevron: { fontSize: 22, marginLeft: 8 },
});
