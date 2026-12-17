import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import { BADGES, getEarnedBadges, getLevelInfo, type Badge } from '@/data/gamification';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AchievementsScreen() {
  const { colors } = useAppTheme();
  const [loading, setLoading] = useState(true);
  const [earned, setEarned] = useState<Set<string>>(new Set());
  const [level, setLevel] = useState(getLevelInfo(0));

  useEffect(() => {
    (async () => {
      const [earnedIds, xpRaw] = await Promise.all([getEarnedBadges(), AsyncStorage.getItem('@mettrio_xp_v1')]);
      setEarned(new Set(earnedIds));
      setLevel(getLevelInfo((xpRaw && parseInt(xpRaw, 10)) || 0));
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background, justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.levelCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.levelTitle, { color: colors.accent }]}>
          Level {level.level} — {level.title}
        </Text>
        <Text style={[styles.xpText, { color: colors.textMuted }]}>
          {level.xpIntoLevel} / {level.xpForThisLevel} XP to next level ({level.xpTotal} XP total)
        </Text>
        <View style={[styles.progressTrack, { backgroundColor: colors.background, borderColor: colors.border }]}>
          <View style={[styles.progressFill, { backgroundColor: colors.accent, width: `${Math.round(level.progress * 100)}%` }]} />
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Badges ({earned.size} / {BADGES.length})
      </Text>
      {BADGES.map((badge: Badge) => {
        const got = earned.has(badge.id);
        return (
          <View
            key={badge.id}
            style={[
              styles.badgeRow,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: got ? 1 : 0.45 },
            ]}
          >
            <Text style={styles.badgeIcon}>{got ? '🏅' : '🔒'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.badgeTitle, { color: colors.text }]}>{badge.title}</Text>
              <Text style={[styles.badgeDesc, { color: colors.textMuted }]}>{badge.description}</Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, paddingBottom: 48 },
  levelCard: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 16, marginBottom: 20 },
  levelTitle: { fontSize: 17, fontWeight: '700', marginBottom: 6 },
  xpText: { fontSize: 13, marginBottom: 10 },
  progressTrack: { height: 10, borderRadius: 5, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  badgeIcon: { fontSize: 26 },
  badgeTitle: { fontSize: 14, fontWeight: '700' },
  badgeDesc: { fontSize: 12, marginTop: 2 },
});
