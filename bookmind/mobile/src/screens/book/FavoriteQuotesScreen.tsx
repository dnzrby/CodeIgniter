import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Share, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { quoteApi } from '../../services/api';

export default function FavoriteQuotesScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme } = useAppStore();
  const C = Colors[theme];
  const queryClient = useQueryClient();

  const { data: quotes = [], isLoading } = useQuery({
    queryKey: ['favorites', 'quotes'],
    queryFn: quoteApi.allFavorites,
  });

  const unfavoriteMutation = useMutation({
    mutationFn: (quoteId: string) => quoteApi.toggleFavorite(quoteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites', 'quotes'] }),
  });

  const handleCopy = async (content: string) => {
    await Clipboard.setStringAsync(content);
    Alert.alert('Kopyalandı', 'Alıntı panoya kopyalandı');
  };

  const handleShare = async (quote: any) => {
    await Share.share({
      message: `"${quote.content}"\n\n— ${quote.book_title} (${quote.author})\n\n#BookMind`,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backBtn, { color: C.gold }]}>← Geri</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: C.text }]}>❤️ Favori Alıntılar</Text>
        <View style={{ width: 50 }} />
      </View>

      <FlatList
        data={quotes as any[]}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.quoteCard, { backgroundColor: C.card, borderColor: C.border }, Shadows.sm]}>
            <View style={styles.quoteHeader}>
              <View>
                <Text style={[styles.bookTitle, { color: C.gold }]} numberOfLines={1}>{item.book_title}</Text>
                <Text style={[styles.bookAuthor, { color: C.textSecondary }]}>{item.author}</Text>
              </View>
              <TouchableOpacity onPress={() => unfavoriteMutation.mutate(item.id)}>
                <Text style={{ fontSize: 22 }}>❤️</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.quoteText, { color: C.text }]}>"{item.content}"</Text>
            <View style={styles.actions}>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: C.surfaceSecondary }]} onPress={() => handleCopy(item.content)}>
                <Text style={[styles.actionBtnText, { color: C.text }]}>📋 Kopyala</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: C.surfaceSecondary }]} onPress={() => handleShare(item)}>
                <Text style={[styles.actionBtnText, { color: C.text }]}>📤 Paylaş</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🤍</Text>
              <Text style={[styles.emptyTitle, { color: C.text }]}>Favori alıntı yok</Text>
              <Text style={[styles.emptySubtitle, { color: C.textSecondary }]}>
                Kitap detaylarından alıntıları favorilere ekleyin
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingBottom: 12, borderBottomWidth: 1,
  },
  backBtn: { fontSize: Typography.sizes.md, width: 50 },
  title: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold },
  list: { padding: Spacing.xl, paddingBottom: 40 },
  quoteCard: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.md },
  quoteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  bookTitle: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
  bookAuthor: { fontSize: Typography.sizes.xs, marginTop: 2 },
  quoteText: { fontSize: Typography.sizes.md, lineHeight: 24, fontStyle: 'italic', marginBottom: Spacing.md },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: BorderRadius.lg, alignItems: 'center' },
  actionBtnText: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.medium },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold },
  emptySubtitle: { fontSize: Typography.sizes.md, marginTop: 8, textAlign: 'center' },
});
