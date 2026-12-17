import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, SectionList, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  YEARS,
  YearLevel,
  yearLabel,
  loadStudyLibrary,
  groupByModule,
  STUDY_LIBRARY_COUNTS,
  STUDY_LIBRARY_TOTAL,
  LibraryDocument,
} from '@/data/studyLibrary';

type YearFilter = YearLevel | 'all';

export default function StudyLibraryScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [year, setYear] = useState<YearFilter>('all');
  const [query, setQuery] = useState('');
  const [allDocs, setAllDocs] = useState<LibraryDocument[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const counts = STUDY_LIBRARY_COUNTS;
  const total = STUDY_LIBRARY_TOTAL;

  useEffect(() => {
    loadStudyLibrary()
      .then(setAllDocs)
      .catch(() => setLoadError(true));
  }, []);

  const sections = useMemo(() => {
    if (!allDocs) return [];
    let docs = year === 'all' ? allDocs : allDocs.filter((d) => d.year === year);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      docs = docs.filter(
        (d) => d.title.toLowerCase().includes(q) || d.module.toLowerCase().includes(q)
      );
    }
    return groupByModule(docs).map((g) => ({ title: g.module, data: g.documents }));
  }, [allDocs, year, query]);

  const resultCount = sections.reduce((n, s) => n + s.data.length, 0);

  const filterChip = (label: string, value: YearFilter, count: number) => {
    const active = year === value;
    return (
      <Pressable
        key={value}
        onPress={() => setYear(value)}
        style={[
          styles.chip,
          {
            backgroundColor: active ? colors.chipActiveBg : colors.chipBg,
            borderColor: colors.border,
          },
        ]}
      >
        <Text
          style={{
            color: active ? colors.chipActiveText : colors.chipText,
            fontWeight: active ? '700' : '500',
          }}
        >
          {label} · {count}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.chipsRow}>
        {filterChip('All years', 'all', total)}
        {YEARS.map((y) => filterChip(yearLabel(y), y, counts[y]))}
      </View>

      <TextInput
        placeholder="Search documents or modules..."
        placeholderTextColor={colors.textMuted}
        value={query}
        onChangeText={setQuery}
        style={[
          styles.search,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.card },
        ]}
      />

      <Text style={[styles.resultCount, { color: colors.textMuted }]}>
        {allDocs ? `${resultCount} document${resultCount === 1 ? '' : 's'}` : ' '}
      </Text>

      {!allDocs && !loadError && (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={colors.accent} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>Loading Study Library…</Text>
        </View>
      )}
      {loadError && (
        <Text style={[styles.empty, { color: colors.textMuted }]}>
          Couldn't load the Study Library. Check your connection and try again.
        </Text>
      )}

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        renderSectionHeader={({ section }) => (
          <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
            <Text style={[styles.sectionHeaderText, { color: colors.accent }]}>
              {section.title}
            </Text>
          </View>
        )}
        renderItem={({ item }: { item: LibraryDocument }) => (
          <Pressable
            onPress={() => router.push(`/study-library/${item.id}`)}
            style={[styles.docRow, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <View style={styles.docRowText}>
              <Text style={[styles.docTitle, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.docMeta, { color: colors.textMuted }]}>
                {yearLabel(item.year)} · {item.category}
              </Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textMuted }]}>›</Text>
          </Pressable>
        )}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.textMuted }]}>
            No documents match that search.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 12 },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  search: {
    marginHorizontal: 16,
    marginBottom: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  resultCount: { paddingHorizontal: 16, fontSize: 12, marginBottom: 6 },
  sectionHeader: { paddingHorizontal: 16, paddingVertical: 8 },
  sectionHeaderText: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  docRowText: { flex: 1 },
  docTitle: { fontSize: 15, fontWeight: '600' },
  docMeta: { fontSize: 12, marginTop: 2 },
  chevron: { fontSize: 22, marginLeft: 8 },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 14 },
  loadingBox: { alignItems: 'center', marginTop: 40, gap: 10 },
  loadingText: { fontSize: 13 },
});
