import React from 'react';
import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { SCENARIOS } from '@/data/scenarios';

export default function ScenariosScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Text style={[styles.resultCount, { color: colors.textMuted }]}>{SCENARIOS.length} case simulations</Text>
      <FlatList
        data={SCENARIOS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/scenarios/${item.id}`)}
            style={[styles.row, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={2}>
                {item.presentation}
              </Text>
              {item.advancedCase && (
                <Text style={[styles.badge, { color: colors.accent }]}>Advanced Case · Year {item.yearLevel}</Text>
              )}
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
  resultCount: { paddingHorizontal: 16, fontSize: 12, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 8, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  title: { fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 12, marginTop: 2 },
  badge: { fontSize: 11, marginTop: 4, fontWeight: '700' },
  chevron: { fontSize: 22, marginLeft: 8 },
});
