import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Share, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import { statsApi } from '../../services/api';

const { width } = Dimensions.get('window');

const CATEGORY_LABELS: Record<string, string> = {
  roman: 'Roman', kisisel_gelisim: 'Kişisel Gelişim', psikoloji: 'Psikoloji',
  tarih: 'Tarih', is_dunyasi: 'İş Dünyası', finans: 'Finans',
  bilim: 'Bilim', felsefe: 'Felsefe', other: 'Diğer',
};

export default function YearlySummaryScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { year } = route.params;
  const { theme } = useAppStore();
  const C = Colors[theme];

  const { data: summary } = useQuery({
    queryKey: ['stats', 'yearly', year],
    queryFn: () => statsApi.yearly(year),
  });

  const handleShare = async () => {
    if (!summary) return;
    await Share.share({
      message: `📚 ${year} Okuma Özeti - BookMind\n\n` +
        `📖 ${summary.book_count} kitap okudum\n` +
        `📄 ${(summary.total_pages || 0).toLocaleString()} sayfa\n` +
        `⭐ En fazla ${CATEGORY_LABELS[summary.top_categories?.[0]?.category] || ''} okudum\n\n` +
        `#BookMind #Okuma${year}`,
    });
  };

  if (!summary) return (
    <View style={[styles.container, { backgroundColor: C.background, justifyContent: 'center', alignItems: 'center' }]}>
      <Text style={{ color: C.textSecondary, fontSize: 18 }}>Yükleniyor...</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Hero */}
        <LinearGradient
          colors={['#1A1A2E', '#2A1A3E', '#1A2A2E']}
          style={[styles.hero, { paddingTop: insets.top + 12 }]}
        >
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Geri</Text>
          </TouchableOpacity>

          <View style={styles.heroContent}>
            <Text style={styles.heroYear}>{year}</Text>
            <Text style={styles.heroTitle}>Okuma Özeti</Text>
            <Text style={styles.heroSubtitle}>Bu yıl ne kadar okudunuz?</Text>
          </View>

          {/* Main Stats */}
          <View style={styles.mainStats}>
            <View style={styles.mainStat}>
              <Text style={styles.mainStatValue}>{summary.book_count}</Text>
              <Text style={styles.mainStatLabel}>Kitap</Text>
            </View>
            <View style={styles.mainStatDivider} />
            <View style={styles.mainStat}>
              <Text style={styles.mainStatValue}>{(summary.total_pages || 0).toLocaleString()}</Text>
              <Text style={styles.mainStatLabel}>Sayfa</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
            <Text style={styles.shareBtnText}>📤 Paylaş</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Highlights */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>🏆 Öne Çıkanlar</Text>
          <View style={styles.highlightGrid}>
            {summary.longest_book && (
              <View style={[styles.highlightCard, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={styles.highlightEmoji}>📖</Text>
                <Text style={[styles.highlightLabel, { color: C.textSecondary }]}>En Uzun Kitap</Text>
                <Text style={[styles.highlightValue, { color: C.text }]} numberOfLines={2}>
                  {summary.longest_book.title}
                </Text>
                <Text style={[styles.highlightSub, { color: C.textTertiary }]}>
                  {summary.longest_book.total_pages} sayfa
                </Text>
              </View>
            )}
            {summary.shortest_book && summary.shortest_book.id !== summary.longest_book?.id && (
              <View style={[styles.highlightCard, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={styles.highlightEmoji}>📗</Text>
                <Text style={[styles.highlightLabel, { color: C.textSecondary }]}>En Kısa Kitap</Text>
                <Text style={[styles.highlightValue, { color: C.text }]} numberOfLines={2}>
                  {summary.shortest_book.title}
                </Text>
                <Text style={[styles.highlightSub, { color: C.textTertiary }]}>
                  {summary.shortest_book.total_pages} sayfa
                </Text>
              </View>
            )}
            {summary.best_month && (
              <View style={[styles.highlightCard, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={styles.highlightEmoji}>🗓️</Text>
                <Text style={[styles.highlightLabel, { color: C.textSecondary }]}>En Verimli Ay</Text>
                <Text style={[styles.highlightValue, { color: C.text }]}>{summary.best_month.month}</Text>
                <Text style={[styles.highlightSub, { color: C.textTertiary }]}>
                  {summary.best_month.count} kitap
                </Text>
              </View>
            )}
            {summary.top_categories?.[0] && (
              <View style={[styles.highlightCard, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={styles.highlightEmoji}>📂</Text>
                <Text style={[styles.highlightLabel, { color: C.textSecondary }]}>En Çok Okunan</Text>
                <Text style={[styles.highlightValue, { color: C.text }]}>
                  {CATEGORY_LABELS[summary.top_categories[0].category]}
                </Text>
                <Text style={[styles.highlightSub, { color: C.textTertiary }]}>
                  {summary.top_categories[0].count} kitap
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* All Books */}
        {summary.books?.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>
              📚 {year}'de Okuduğum Kitaplar
            </Text>
            {summary.books.map((book: any, i: number) => (
              <View key={book.id} style={[styles.bookRow, { backgroundColor: C.card, borderColor: C.border }]}>
                <View style={[styles.bookNumber, { backgroundColor: C.goldLight }]}>
                  <Text style={[styles.bookNumberText, { color: C.gold }]}>{i + 1}</Text>
                </View>
                <View style={styles.bookInfo}>
                  <Text style={[styles.bookTitle, { color: C.text }]}>{book.title}</Text>
                  <Text style={[styles.bookAuthor, { color: C.textSecondary }]}>{book.author}</Text>
                  {book.total_pages && (
                    <Text style={[styles.bookPages, { color: C.textTertiary }]}>
                      {book.total_pages} sayfa
                      {book.rating ? ` · ${'★'.repeat(book.rating)}` : ''}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { padding: Spacing.xl, paddingBottom: Spacing['3xl'] },
  backBtn: { marginBottom: Spacing.xl },
  backBtnText: { color: 'rgba(255,255,255,0.8)', fontSize: Typography.sizes.md },
  heroContent: { alignItems: 'center', marginBottom: Spacing['2xl'] },
  heroYear: { fontSize: Typography.sizes['5xl'], fontWeight: Typography.weights.extrabold, color: '#C9A84C' },
  heroTitle: { fontSize: Typography.sizes['3xl'], fontWeight: Typography.weights.bold, color: '#fff', marginTop: 4 },
  heroSubtitle: { fontSize: Typography.sizes.md, color: 'rgba(255,255,255,0.6)', marginTop: 8 },
  mainStats: { flexDirection: 'row', justifyContent: 'center', gap: 40, marginBottom: Spacing['2xl'] },
  mainStat: { alignItems: 'center' },
  mainStatValue: { fontSize: 48, fontWeight: Typography.weights.extrabold, color: '#fff' },
  mainStatLabel: { fontSize: Typography.sizes.md, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  mainStatDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 8 },
  shareBtn: {
    backgroundColor: '#C9A84C', borderRadius: BorderRadius.full,
    paddingVertical: 14, alignItems: 'center',
  },
  shareBtnText: { color: '#fff', fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold },
  section: { paddingHorizontal: Spacing.xl, marginTop: Spacing['2xl'] },
  sectionTitle: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, marginBottom: Spacing.md },
  highlightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  highlightCard: {
    width: (width - 48 - 12) / 2, borderRadius: BorderRadius.xl,
    borderWidth: 1, padding: Spacing.md,
  },
  highlightEmoji: { fontSize: 28, marginBottom: 8 },
  highlightLabel: { fontSize: Typography.sizes.xs, marginBottom: 4 },
  highlightValue: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold },
  highlightSub: { fontSize: Typography.sizes.xs, marginTop: 4 },
  bookRow: {
    flexDirection: 'row', borderRadius: BorderRadius.xl, borderWidth: 1,
    padding: Spacing.md, marginBottom: Spacing.md, gap: 12,
  },
  bookNumber: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  bookNumberText: { fontWeight: Typography.weights.bold },
  bookInfo: { flex: 1 },
  bookTitle: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold },
  bookAuthor: { fontSize: Typography.sizes.sm, marginTop: 2 },
  bookPages: { fontSize: Typography.sizes.xs, marginTop: 4 },
});
