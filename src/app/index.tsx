import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { STUDY_LIBRARY_TOTAL } from '@/data/studyLibrary';
import { PROTOCOLS } from '@/data/protocols';
import { MEDICATIONS } from '@/data/medications';
import { OSCE_STATIONS } from '@/data/osceStations';
import { SCENARIOS } from '@/data/scenarios';
import { EKG_RHYTHMS } from '@/data/ekgRhythms';
import { LAB_PANELS } from '@/data/labValues';
import { CALCULATORS } from '@/data/calculators';
import { ROPE_KNOTS } from '@/data/ropeKnots';

interface MenuItem {
  title: string;
  subtitle: string;
  enabled: boolean;
  onPress?: () => void;
}

interface MenuSection {
  heading: string;
  blurb: string;
  items: MenuItem[];
}

export default function HomeScreen() {
  const { colors, mode, toggle } = useAppTheme();
  const router = useRouter();
  const total = STUDY_LIBRARY_TOTAL;

  const sections: MenuSection[] = [
    {
      heading: 'Study',
      blurb: 'Learn and reference the content',
      items: [
        {
          title: 'Study Library',
          subtitle: `${total} documents — pick your year`,
          enabled: true,
          onPress: () => router.push('/study-library'),
        },
        {
          title: 'Protocols',
          subtitle: `${PROTOCOLS.length} treatment guidelines — ALS, ECT & ILS`,
          enabled: true,
          onPress: () => router.push('/protocols'),
        },
        {
          title: 'Drug Formulary',
          subtitle: `${MEDICATIONS.length} medications — ALS, ECT & ILS`,
          enabled: true,
          onPress: () => router.push('/drugs'),
        },
        {
          title: 'Memory Aids',
          subtitle: 'Mnemonics & quick-reference dose tables',
          enabled: true,
          onPress: () => router.push('/memory-aids'),
        },
        {
          title: 'Paediatrics',
          subtitle: 'Vitals, calculations, GCS, FLACC, WAFFLES MD & WAFELS-M',
          enabled: true,
          onPress: () => router.push('/paediatrics'),
        },
      ],
    },
    {
      heading: 'Practice',
      blurb: 'Test and drill what you know',
      items: [
        {
          title: 'Flashcards',
          subtitle: 'Flip through drugs, protocols, mnemonics & notes',
          enabled: true,
          onPress: () => router.push('/flashcards'),
        },
        {
          title: 'Quiz',
          subtitle: '10-question rounds, scored, by scope',
          enabled: true,
          onPress: () => router.push('/quiz'),
        },
        {
          title: 'Daily Review',
          subtitle: 'Spaced repetition — never lose your streak',
          enabled: true,
          onPress: () => router.push('/review'),
        },
        {
          title: 'Protocol Sequencing Drill',
          subtitle: 'Put the real steps back in the right order',
          enabled: true,
          onPress: () => router.push('/sequencing'),
        },
        {
          title: 'Case Simulations',
          subtitle: `${SCENARIOS.length} branching patient scenarios`,
          enabled: true,
          onPress: () => router.push('/scenarios'),
        },
        {
          title: 'OSCE Stations',
          subtitle: `${OSCE_STATIONS.length} stations — real NUST mark sheets, by year`,
          enabled: true,
          onPress: () => router.push('/osce'),
        },
        {
          title: 'Brain Games',
          subtitle: 'Word search, memory match & crossword — 2000 levels each',
          enabled: true,
          onPress: () => router.push('/brain-games'),
        },
      ],
    },
    {
      heading: 'Reference',
      blurb: 'Look things up fast on scene or in revision',
      items: [
        {
          title: 'Calculators',
          subtitle: `${CALCULATORS.length} clinical calculators`,
          enabled: true,
          onPress: () => router.push('/calculators'),
        },
        {
          title: 'EKG Rhythms',
          subtitle: `${EKG_RHYTHMS.length} rhythms with treatment`,
          enabled: true,
          onPress: () => router.push('/ekg'),
        },
        {
          title: 'Lab Values',
          subtitle: `${LAB_PANELS.length} reference panels`,
          enabled: true,
          onPress: () => router.push('/labs'),
        },
        {
          title: 'Technical Rescue',
          subtitle: `${ROPE_KNOTS.length} rope knots + High Angle Rescue stations`,
          enabled: true,
          onPress: () => router.push('/technical-rescue'),
        },
      ],
    },
    {
      heading: 'Progress',
      blurb: 'Track how you are doing',
      items: [
        {
          title: 'Achievements',
          subtitle: 'Level, XP and badges',
          enabled: true,
          onPress: () => router.push('/achievements'),
        },
      ],
    },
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

      {sections.map((section) => (
        <View key={section.heading} style={styles.section}>
          <Text style={[styles.sectionHeading, { color: colors.text }]}>{section.heading}</Text>
          <Text style={[styles.sectionBlurb, { color: colors.textMuted }]}>{section.blurb}</Text>
          {section.items.map((item) => (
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
              <View style={[styles.cardAccent, { backgroundColor: item.enabled ? colors.accent : colors.border }]} />
              <View style={styles.cardBody}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.cardSubtitle, { color: colors.textMuted }]}>{item.subtitle}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ))}

      <Text style={[styles.footerNote, { color: colors.textMuted }]}>
        Every module from the original app is back, including Flashcards, Daily Review,
        Protocol Sequencing, Paediatrics and XP/badges.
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
  section: { marginBottom: 8 },
  sectionHeading: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2, marginTop: 4 },
  sectionBlurb: { fontSize: 12, marginBottom: 10 },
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
