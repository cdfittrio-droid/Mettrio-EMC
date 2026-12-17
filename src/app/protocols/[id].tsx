import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { findProtocol } from '@/data/protocols';

export default function ProtocolDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const protocol = findProtocol(id);

  if (!protocol) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Protocol not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>{protocol.title}</Text>
      <Text style={[styles.summary, { color: colors.textMuted }]}>{protocol.summary}</Text>

      {protocol.sections.map((section, i) => (
        <View key={i} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.heading, { color: colors.accent }]}>{section.heading}</Text>
          {section.lines.map((line, j) => (
            <Text key={j} style={[styles.line, { color: colors.text }]}>
              {'\u2022'} {line}
            </Text>
          ))}
        </View>
      ))}

      {protocol.notes && protocol.notes.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.heading, { color: colors.accent }]}>Notes</Text>
          {protocol.notes.map((n, i) => (
            <Text key={i} style={[styles.line, { color: colors.text }]}>
              {'\u2022'} {n}
            </Text>
          ))}
        </View>
      )}

      <Text style={[styles.source, { color: colors.textMuted }]}>Source: {protocol.source}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 6 },
  summary: { fontSize: 14, marginBottom: 16, lineHeight: 20 },
  card: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14, marginBottom: 12 },
  heading: { fontSize: 14, fontWeight: '800', marginBottom: 8, textTransform: 'uppercase' },
  line: { fontSize: 14, lineHeight: 21, marginBottom: 6 },
  source: { fontSize: 11, marginTop: 8, fontStyle: 'italic' },
});
