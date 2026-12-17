import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { MEDICATIONS } from '@/data/medications';

type ScopeFilter = 'ALL' | 'ALS' | 'ECT' | 'ILS';

export default function DrugsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [scope, setScope] = useState<ScopeFilter>('ALL');
  const [query, setQuery] = useState('');

  const data = useMemo(() => {
    let list = MEDICATIONS;
    if (scope === 'ALS') {
      // ALS scope of practice includes everything ECT covers, plus ALS-only drugs.
      list = list.filter((m) => m.scope === 'ALS' || m.scope === 'ECT');
    } else if (scope !== 'ALL') {
      list = list.filter((m) => m.scope === scope);
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((m) => m.name.toLowerCase().includes(q) || m.classification.toLowerCase().includes(q));
    }
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [scope, query]);

  const chip = (label: string, value: ScopeFilter, count: number) => {
    const active = scope === value;
    return (
      <Pressable
        key={value}
        onPress={() => setScope(value)}
        style={[styles.chip, { backgroundColor: active ? colors.chipActiveBg : colors.chipBg, borderColor: colors.border }]}
      >
        <Text style={{ color: active ? colors.chipActiveText : colors.chipText, fontWeight: active ? '700' : '500' }}>
          {label} · {count}
        </Text>
      </Pressable>
    );
  };

  const alsCount = MEDICATIONS.filter((m) => m.scope === 'ALS' || m.scope === 'ECT').length;
  const ectCount = MEDICATIONS.filter((m) => m.scope === 'ECT').length;
  const ilsCount = MEDICATIONS.filter((m) => m.scope === 'ILS').length;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.chipsRow}>
        {chip('All', 'ALL', MEDICATIONS.length)}
        {chip('ALS', 'ALS', alsCount)}
        {chip('ECT', 'ECT', ectCount)}
        {chip('ILS', 'ILS', ilsCount)}
      </View>
      <TextInput
        placeholder="Search drugs..."
        placeholderTextColor={colors.textMuted}
        value={query}
        onChangeText={setQuery}
        style={[styles.search, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
      />
      <Text style={[styles.resultCount, { color: colors.textMuted }]}>{data.length} medications</Text>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/drugs/${item.id}`)}
            style={[styles.row, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>{item.name}</Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>
                {item.scope} · {item.classification}
              </Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 12 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 8, marginBottom: 10 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  search: { marginHorizontal: 16, marginBottom: 6, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  resultCount: { paddingHorizontal: 16, fontSize: 12, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 8, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  title: { fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 12, marginTop: 2 },
  chevron: { fontSize: 22, marginLeft: 8 },
});
