import React, { useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useAppTheme } from '@/theme/ThemeContext';
import { getDocument, yearLabel, type LibraryDocument } from '@/data/studyLibrary';
import { withBasePath } from '@/lib/basePath';

export default function DocumentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const [doc, setDoc] = useState<LibraryDocument | undefined | null>(null);

  useEffect(() => {
    let active = true;
    getDocument(id).then((d) => {
      if (active) setDoc(d ?? undefined);
    });
    return () => {
      active = false;
    };
  }, [id]);

  useLayoutEffect(() => {
    if (doc) navigation.setOptions({ title: doc.title });
  }, [doc, navigation]);

  if (doc === null) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!doc) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Document not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.meta, { color: colors.accent }]}>
        {doc.module} · {yearLabel(doc.year)} · {doc.category}
      </Text>
      <Text style={[styles.title, { color: colors.text }]}>{doc.title}</Text>

      {doc.blocks && doc.blocks.length > 0 ? (
        doc.blocks.map((block, idx) => (
          <View key={idx} style={styles.block}>
            {block.text ? (
              <Text style={[styles.bodyText, { color: colors.text }]}>{block.text}</Text>
            ) : null}
            {block.imageUrl ? (
              <Image
                source={{ uri: withBasePath(block.imageUrl) }}
                style={[styles.image, { borderColor: colors.border }]}
                resizeMode="contain"
              />
            ) : null}
          </View>
        ))
      ) : (
        <Text style={[styles.bodyText, { color: colors.text }]}>{doc.content}</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 18, paddingBottom: 48 },
  meta: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: 6 },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 16 },
  block: { marginBottom: 14 },
  bodyText: { fontSize: 15, lineHeight: 22 },
  image: {
    width: '100%',
    aspectRatio: 1.3,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: 6,
  },
});
