import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, RefreshControl, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { bookApi, statsApi } from '../../services/api';
import { BookCard } from '../../components/common/BookCard';

const { width } = Dimensions.get('window');

const StatCard = ({ label, value, icon, color, theme }: any) => {
  const C = Colors[theme];
  return (
    <View style={[styles.statCard, { backgroundColor: C.card, borderColor: C.border }, Shadows.sm]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color: C.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: C.textSecondary }]}>{label}</Text>
    </View>
  );
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme, user } = useAppStore();
  const C = Colors[theme];
  const [search, setSearch] = React.useState('');

  const { data: booksData, isLoading: booksLoading, refetch: refetchBooks } = useQuery({
    queryKey: ['books', 'recent'],
    queryFn: () => bookApi.list({ sort: 'created_at', order: 'DESC', limit: '6' }),
  });

  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ['stats'],
    queryFn: statsApi.get,
  });

  const { data: currentlyReading } = useQuery({
    queryKey: ['books', 'reading'],
    queryFn: () => bookApi.list({ status: 'okunuyor', limit: '3' }),
  });

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchBooks(), refetchStats()]);
    setRefreshing(false);
  }, []);

  const handleSearch = () => {
    if (search.trim()) {
      navigation.navigate('Library', { search });
    }
  };

  const greetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Günaydın';
    if (hour < 18) return 'İyi öğleden sonralar';
    return 'İyi akşamlar';
  };

  const overview = stats?.overview || {};

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: C.background }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.gold} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient
        colors={theme === 'dark' ? ['#1A1A2E', '#0F0F1A'] : ['#FAFAF8', '#F5F3EE']}
        style={[styles.header, { paddingTop: insets.top + 16 }]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.greeting, { color: C.textSecondary }]}>{greetingTime()},</Text>
            <Text style={[styles.userName, { color: C.text }]}>
              {user?.display_name?.split(' ')[0] || 'Okuyucu'} 👋
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('AddBook')}
            style={[styles.addButton, { backgroundColor: C.gold }]}
          >
            <Text style={styles.addButtonText}>+ Kitap</Text>
          </TouchableOpacity>
        </View>

        {/* Year summary banner */}
        {overview.books_this_year > 0 && (
          <View style={[styles.yearBanner, { backgroundColor: C.goldLight, borderColor: C.gold + '40' }]}>
            <Text style={styles.yearBannerEmoji}>🎉</Text>
            <Text style={[styles.yearBannerText, { color: C.text }]}>
              Bu yıl <Text style={{ color: C.gold, fontWeight: '700' }}>{overview.books_this_year} kitap</Text> okudun!
            </Text>
          </View>
        )}

        {/* Search */}
        <View style={[styles.searchContainer, { backgroundColor: C.card, borderColor: C.border }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: C.text }]}
            placeholder="Kitap veya yazar ara..."
            placeholderTextColor={C.textTertiary}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
        </View>
      </LinearGradient>

      {/* Stats */}
      <View style={styles.section}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsRow}>
          <StatCard label="Toplam Kitap" value={overview.total_books || 0} icon="📚" theme={theme} />
          <StatCard label="Tamamlanan" value={overview.completed_books || 0} icon="✅" theme={theme} />
          <StatCard label="Toplam Sayfa" value={(overview.total_pages || 0).toLocaleString()} icon="📄" theme={theme} />
          <StatCard label="Alıntılar" value={overview.total_quotes || 0} icon="💬" theme={theme} />
        </ScrollView>
      </View>

      {/* Currently Reading */}
      {currentlyReading?.books?.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>Şu An Okuyorum 📖</Text>
          </View>
          {currentlyReading.books.map((book: any) => (
            <BookCard
              key={book.id}
              book={book}
              variant="list"
              onPress={() => navigation.navigate('BookDetail', { bookId: book.id })}
            />
          ))}
        </View>
      )}

      {/* Recent Books */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>Son Eklenenler</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Library')}>
            <Text style={[styles.seeAll, { color: C.gold }]}>Tümünü Gör</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {booksData?.books?.map((book: any) => (
            <BookCard
              key={book.id}
              book={book}
              variant="horizontal"
              onPress={() => navigation.navigate('BookDetail', { bookId: book.id })}
            />
          ))}
        </ScrollView>
      </View>

      {/* Quick Actions */}
      <View style={[styles.section, styles.quickActions]}>
        <Text style={[styles.sectionTitle, { color: C.text }]}>Hızlı Erişim</Text>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: C.card, borderColor: C.border }]}
            onPress={() => navigation.navigate('FavoriteQuotes')}
          >
            <Text style={styles.actionEmoji}>❤️</Text>
            <Text style={[styles.actionLabel, { color: C.text }]}>Favori Alıntılar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: C.card, borderColor: C.border }]}
            onPress={() => navigation.navigate('Stats')}
          >
            <Text style={styles.actionEmoji}>📊</Text>
            <Text style={[styles.actionLabel, { color: C.text }]}>İstatistikler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: C.card, borderColor: C.border }]}
            onPress={() => navigation.navigate('YearlySummary', { year: new Date().getFullYear() })}
          >
            <Text style={styles.actionEmoji}>🌟</Text>
            <Text style={[styles.actionLabel, { color: C.text }]}>{new Date().getFullYear()} Özeti</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: Spacing.xl, paddingBottom: Spacing['2xl'] },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.lg },
  greeting: { fontSize: Typography.sizes.md },
  userName: { fontSize: Typography.sizes['2xl'], fontWeight: Typography.weights.bold, marginTop: 2 },
  addButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: BorderRadius.full },
  addButtonText: { color: '#fff', fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
  yearBanner: {
    flexDirection: 'row', alignItems: 'center', padding: 12,
    borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.lg,
  },
  yearBannerEmoji: { fontSize: 18, marginRight: 8 },
  yearBannerText: { fontSize: Typography.sizes.sm },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.xl,
    borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12,
  },
  searchIcon: { fontSize: 18, marginRight: 10 },
  searchInput: { flex: 1, fontSize: Typography.sizes.md },
  section: { paddingHorizontal: Spacing.xl, marginTop: Spacing['2xl'] },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold },
  seeAll: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.medium },
  statsRow: { paddingRight: Spacing.xl, gap: 12 },
  statCard: {
    width: 110, padding: Spacing.md, borderRadius: BorderRadius.xl,
    borderWidth: 1, alignItems: 'center',
  },
  statIcon: { fontSize: 24, marginBottom: 6 },
  statValue: { fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold },
  statLabel: { fontSize: Typography.sizes.xs, textAlign: 'center', marginTop: 2 },
  quickActions: {},
  actionRow: { flexDirection: 'row', gap: 12, marginTop: Spacing.md },
  actionCard: {
    flex: 1, padding: Spacing.md, borderRadius: BorderRadius.xl,
    borderWidth: 1, alignItems: 'center', paddingVertical: Spacing.lg,
  },
  actionEmoji: { fontSize: 28, marginBottom: 8 },
  actionLabel: { fontSize: Typography.sizes.xs, fontWeight: Typography.weights.medium, textAlign: 'center' },
});
