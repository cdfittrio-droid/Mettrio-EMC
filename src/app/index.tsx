import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { countsByYear } from '@/data/studyLibrary';
import { RED } from '@/theme/theme';

interface MenuItem {
  title: string;
  subtitle: string;
  enabled: boolean;
  onPress?: () => void;
}

export default function HomeScreen() {
  const { colors, mode, toggle } = useAppTheme();
  const router = useRouter();
  const counts = countsByYear();
  const total = counts['1st'] + counts['2nd'] + counts['3rd'];

  const items: MenuItem[] = [
    {
      title: 'Study Library',
      subtitle: `${total} documents — pick your year`,
      enabled: true,
      onPress: () => router.push('/study-library'),
    },
    { title: 'Protocols', subtitle: 'Coming back soon', enabled: false },
    { title: 'Drug Formulary', subtitle: 'Coming back soon', enabled: false },
    { title: 'OSCE Stations', subtitle: 'Coming back soon', enabled: false },
    { title: 'Flashcards & Quizzes', subtitle: 'Coming back soon', enabled: false },
    { title: 'Daily Review', subtitle: 'Coming back soon', enabled: false },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.header}>
        <Image
          source={require('../../assets/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={[styles.title, { color: colors.text }]}>Mettrio EMC</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          ECT / ALS Field Reference
        </Text>
      </View>

      <Pressable
        onPress={toggle}
        style={[styles.themeToggle, { borderColor: colors.border }]}
      >
        <Text style={{ color: colors.text }}>
          {mode === 'dark' ? '☀️ Light mode' : '🌙 Dark mode'}
        </Text>
      </Pressable>

      {items.map((item) => (
        <Pressable
          key={item.title}
          disabled={!item.enabled}
          onPress={item.onPress}
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: item.enabled ? 1 : 0.5,
            },
          ]}
        >
          <View style={[styles.cardAccent, { backgroundColor: item.enabled ? RED : colors.border }]} />
          <View style={styles.cardBody}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
            <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>{item.subtitle}</Text>
          </View>
        </Pressable>
      ))}

      <Text style={[styles.footerNote, { color: colors.textMuted }]}>
        This app is being rebuilt module by module after the previous project's source
        code was lost. Study Library is back first — the rest are on the way.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48 },
  header: { alignItems: 'center', marginBottom: 16, marginTop: 12 },
  logo: { width: 72, height: 72, borderRadius: 16, marginBottom: 10 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  themeToggle: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 20,
  },
  card: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardAccent: { width: 6 },
  cardBody: { flex: 1, paddingVertical: 14, paddingHorizontal: 14 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSubtitle: { fontSize: 13, marginTop: 2 },
  footerNote: { fontSize: 12, textAlign: 'center', marginTop: 20, lineHeight: 18 },
});
