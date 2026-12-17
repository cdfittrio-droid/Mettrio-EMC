import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { PROTOCOLS } from '@/data/protocols';

type ScopeFilter = 'ALL' | 'ALS' | 'ECT' | 'ILS';

export default function ProtocolsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [scope, setScope] = useState<ScopeFilter>('ALL');
  const [query, setQuery] = useState('');

  const data = useMemo(() => {
    let list = PROTOCOLS;
    if (scope !== 'ALL') list = list.filter((p) => p.scope === scope || p.scope === 'ALL');
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((p) => p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q));
    }
    return list;
  }, [scope, query]);

  const chip = (label: string, value: ScopeFilter) => {
    const active = scope === value;
    return (
      <Pressable
        key={value}
        onPress={() => setScope(value)}
        style={[styles.chip, { backgroundColor: active ? colors.chipActiveBg : colors.chipBg, borderColor: colors.border }]}
      >
        <Text style={{ color: active ? colors.chipActiveText : colors.chipText, fontWeight: active ? '700' : '500' }}>
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.chipsRow}>
        {chip('All', 'ALL')}
        {chip('ALS', 'ALS')}
        {chip('ECT', 'ECT')}
        {chip('ILS', 'ILS')}
      </View>
      <TextInput
        placeholder="Search protocols..."
        placeholderTextColor={colors.textMuted}
        value={query}
        onChangeText={setQuery}
        style={[styles.search, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
      />
      <Text style={[styles.resultCount, { color: colors.textMuted }]}>{data.length} protocols</Text>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/protocols/${item.id}`)}
            style={[styles.row, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={2}>
                {item.summary}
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
