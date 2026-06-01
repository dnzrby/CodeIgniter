import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { statsApi } from '../../services/api';

const { width } = Dimensions.get('window');

const CATEGORY_LABELS: Record<string, string> = {
  roman: 'Roman',
  kisisel_gelisim: 'Kişisel Gelişim',
  psikoloji: 'Psikoloji',
  tarih: 'Tarih',
  is_dunyasi: 'İş Dünyası',
  finans: 'Finans',
  bilim: 'Bilim',
  felsefe: 'Felsefe',
  other: 'Diğer',
};

const MONTH_LABELS: Record<string, string> = {
  '01': 'Oca', '02': 'Şub', '03': 'Mar', '04': 'Nis',
  '05': 'May', '06': 'Haz', '07': 'Tem', '08': 'Ağu',
  '09': 'Eyl', '10': 'Eki', '11': 'Kas', '12': 'Ara',
};

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme } = useAppStore();
  const C = Colors[theme];

  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: statsApi.get,
  });

  const { data: recommendations } = useQuery({
    queryKey: ['recommendations'],
    queryFn: statsApi.recommendations,
    staleTime: 1000 * 60 * 30,
  });

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: C.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: C.textSecondary, fontSize: 18 }}>Yükleniyor...</Text>
      </View>
    );
  }

  const overview = stats?.overview || {};
  const monthly = stats?.monthly_reading || [];
  const categories = stats?.category_breakdown || [];
  const streak = stats?.streak || {};
  const maxMonthly = Math.max(...monthly.map((m: any) => parseInt(m.book_count) || 0), 1);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: C.background }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient
        colors={theme === 'dark' ? ['#1A1A2E', '#0F0F1A'] : ['#1A1A2E', '#2A2A4A']}
        style={[styles.header, { paddingTop: insets.top + 20 }]}
      >
        <Text style={styles.headerTitle}>📊 İstatistikler</Text>
        <TouchableOpacity
          style={styles.yearlyBtn}
          onPress={() => navigation.navigate('YearlySummary', { year: new Date().getFullYear() })}
        >
          <Text style={styles.yearlyBtnText}>🌟 Yıllık Özet</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Key Stats */}
      <View style={[styles.section, styles.statsGrid]}>
        {[
          { label: 'Toplam Kitap', value: overview.total_books || 0, icon: '📚' },
          { label: 'Tamamlanan', value: overview.completed_books || 0, icon: '✅' },
          { label: 'Şu An Okunan', value: overview.reading_books || 0, icon: '📖' },
          { label: 'Bu Yıl', value: overview.books_this_year || 0, icon: '🗓️' },
          { label: 'Bu Ay', value: overview.books_this_month || 0, icon: '📅' },
          { label: 'Toplam Sayfa', value: (overview.total_pages || 0).toLocaleString(), icon: '📄' },
          { label: 'Alıntılar', value: overview.total_quotes || 0, icon: '💬' },
          { label: 'Notlar', value: overview.total_notes || 0, icon: '📝' },
        ].map((stat, i) => (
          <View key={i} style={[styles.statBox, { backgroundColor: C.card, borderColor: C.border }, Shadows.sm]}>
            <Text style={styles.statIcon}>{stat.icon}</Text>
            <Text style={[styles.statValue, { color: C.text }]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: C.textSecondary }]}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Streak */}
      <View style={styles.section}>
        <View style={[styles.streakCard, { backgroundColor: C.goldLight, borderColor: C.gold + '40' }]}>
          <View style={styles.streakItem}>
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={[styles.streakValue, { color: C.gold }]}>{streak.current_streak || 0}</Text>
            <Text style={[styles.streakLabel, { color: C.text }]}>Günlük Seri</Text>
          </View>
          <View style={[styles.streakDivider, { backgroundColor: C.gold + '30' }]} />
          <View style={styles.streakItem}>
            <Text style={styles.streakEmoji}>🏆</Text>
            <Text style={[styles.streakValue, { color: C.gold }]}>{streak.longest_streak || 0}</Text>
            <Text style={[styles.streakLabel, { color: C.text }]}>En Uzun Seri</Text>
          </View>
        </View>
      </View>

      {/* Monthly Chart */}
      {monthly.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>📈 Aylık Okuma</Text>
          <View style={[styles.chartCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <View style={styles.barChart}>
              {monthly.slice(-12).map((m: any, i: number) => {
                const monthKey = m.month?.split('-')[1] || '01';
                const count = parseInt(m.book_count) || 0;
                const barHeight = (count / maxMonthly) * 80 + 4;
                return (
                  <View key={i} style={styles.barItem}>
                    <Text style={[styles.barValue, { color: C.textSecondary }]}>{count}</Text>
                    <View style={[styles.bar, { height: barHeight, backgroundColor: C.gold }]} />
                    <Text style={[styles.barLabel, { color: C.textTertiary }]}>
                      {MONTH_LABELS[monthKey] || monthKey}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>📂 Kategoriler</Text>
          <View style={[styles.categoryCard, { backgroundColor: C.card, borderColor: C.border }]}>
            {categories.map((cat: any, i: number) => {
              const total = categories.reduce((sum: number, c: any) => sum + parseInt(c.count), 0);
              const pct = Math.round((parseInt(cat.count) / total) * 100);
              return (
                <View key={i} style={styles.categoryItem}>
                  <View style={styles.categoryHeader}>
                    <Text style={[styles.categoryName, { color: C.text }]}>
                      {CATEGORY_LABELS[cat.category] || cat.category}
                    </Text>
                    <Text style={[styles.categoryCount, { color: C.gold }]}>{cat.count} kitap</Text>
                  </View>
                  <View style={[styles.catBar, { backgroundColor: C.border }]}>
                    <View style={[styles.catBarFill, { width: `${pct}%`, backgroundColor: C.gold }]} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Recommendations */}
      {recommendations?.recommendations?.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>🌟 Sana Özel Öneriler</Text>
          {recommendations.recommendations.map((rec: any, i: number) => (
            <View key={i} style={[styles.recCard, { backgroundColor: C.card, borderColor: C.border }]}>
              <View style={[styles.recNumber, { backgroundColor: C.goldLight }]}>
                <Text style={[styles.recNumberText, { color: C.gold }]}>{i + 1}</Text>
              </View>
              <View style={styles.recContent}>
                <Text style={[styles.recTitle, { color: C.text }]}>{rec.title}</Text>
                <Text style={[styles.recAuthor, { color: C.textSecondary }]}>{rec.author}</Text>
                {rec.reason && (
                  <Text style={[styles.recReason, { color: C.textTertiary }]}>{rec.reason}</Text>
                )}
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: Spacing.xl, paddingBottom: Spacing['2xl'], flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: Typography.sizes['2xl'], fontWeight: Typography.weights.bold },
  yearlyBtn: { backgroundColor: '#C9A84C', paddingHorizontal: 16, paddingVertical: 8, borderRadius: BorderRadius.full },
  yearlyBtnText: { color: '#fff', fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
  section: { paddingHorizontal: Spacing.xl, marginTop: Spacing['2xl'] },
  sectionTitle: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, marginBottom: Spacing.md },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statBox: {
    width: (width - 48 - 12) / 2, padding: Spacing.md,
    borderRadius: BorderRadius.xl, borderWidth: 1, alignItems: 'center',
  },
  statIcon: { fontSize: 24, marginBottom: 6 },
  statValue: { fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold },
  statLabel: { fontSize: Typography.sizes.xs, textAlign: 'center', marginTop: 2 },
  streakCard: { flexDirection: 'row', borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg },
  streakItem: { flex: 1, alignItems: 'center', gap: 4 },
  streakEmoji: { fontSize: 32 },
  streakValue: { fontSize: Typography.sizes['3xl'], fontWeight: Typography.weights.bold },
  streakLabel: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.medium },
  streakDivider: { width: 1, marginVertical: 8 },
  chartCard: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 120 },
  barItem: { alignItems: 'center', flex: 1, gap: 4 },
  bar: { width: 16, borderRadius: 4, minHeight: 4 },
  barValue: { fontSize: 9 },
  barLabel: { fontSize: 9 },
  categoryCard: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg, gap: 14 },
  categoryItem: {},
  categoryHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  categoryName: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.medium },
  categoryCount: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
  catBar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  catBarFill: { height: '100%', borderRadius: 4 },
  recCard: { flexDirection: 'row', borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.md, gap: 12 },
  recNumber: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  recNumberText: { fontWeight: Typography.weights.bold, fontSize: Typography.sizes.md },
  recContent: { flex: 1 },
  recTitle: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold },
  recAuthor: { fontSize: Typography.sizes.sm, marginTop: 2 },
  recReason: { fontSize: Typography.sizes.xs, marginTop: 4, lineHeight: 18 },
});
