import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  FlatList, RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';
import { bookApi } from '../../services/api';
import { BookCard } from '../../components/common/BookCard';

const FILTERS = [
  { label: 'Tümü', value: '' },
  { label: 'Okunuyor', value: 'okunuyor' },
  { label: 'Tamamlandı', value: 'tamamlandi' },
  { label: 'Okunacak', value: 'okunacak' },
  { label: 'Yarıda', value: 'yarida_birakildi' },
];

const SORTS = [
  { label: 'En Yeni', value: 'created_at', order: 'DESC' },
  { label: 'İsme Göre', value: 'title', order: 'ASC' },
  { label: 'Puana Göre', value: 'rating', order: 'DESC' },
  { label: 'Tarihe Göre', value: 'finished_at', order: 'DESC' },
];

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme } = useAppStore();
  const C = Colors[theme];

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState(SORTS[0]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['books', status, search, sort.value, sort.order, page],
    queryFn: () => bookApi.list({
      status: status || undefined,
      search: search || undefined,
      sort: sort.value,
      order: sort.order,
      page: String(page),
      limit: '20',
    } as any),
    placeholderData: (prev) => prev,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const books = data?.books || [];
  const pagination = data?.pagination;

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <View style={styles.headerTop}>
          <Text style={[styles.title, { color: C.text }]}>Kütüphanem 📚</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => setViewMode(v => v === 'grid' ? 'list' : 'grid')}
              style={[styles.iconBtn, { backgroundColor: C.surfaceSecondary }]}
            >
              <Text style={{ fontSize: 18 }}>{viewMode === 'grid' ? '☰' : '⊞'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: C.gold }]}
              onPress={() => navigation.navigate('AddBook')}
            >
              <Text style={styles.addBtnText}>+ Ekle</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search */}
        <View style={[styles.searchBar, { backgroundColor: C.surfaceSecondary, borderColor: C.border }]}>
          <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: C.text }]}
            value={search}
            onChangeText={(v) => { setSearch(v); setPage(1); }}
            placeholder="Kitap veya yazar ara..."
            placeholderTextColor={C.textTertiary}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={{ fontSize: 16, color: C.textTertiary }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Status Filter */}
        <View style={styles.filterRow}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.value}
              onPress={() => { setStatus(f.value); setPage(1); }}
              style={[styles.filterChip, {
                backgroundColor: status === f.value ? C.gold : C.surfaceSecondary,
                borderColor: status === f.value ? C.gold : C.border,
              }]}
            >
              <Text style={[styles.filterChipText, { color: status === f.value ? '#fff' : C.textSecondary }]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Book Count */}
      <View style={styles.meta}>
        <Text style={[styles.metaText, { color: C.textSecondary }]}>
          {pagination?.total || 0} kitap
        </Text>
        <View style={styles.sortRow}>
          {SORTS.map((s) => (
            <TouchableOpacity
              key={s.value}
              onPress={() => setSort(s)}
              style={[styles.sortChip, { backgroundColor: sort.value === s.value ? C.goldLight : 'transparent' }]}
            >
              <Text style={[styles.sortChipText, { color: sort.value === s.value ? C.gold : C.textTertiary }]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Book List */}
      <FlatList
        data={books}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? 2 : 1}
        key={viewMode}
        contentContainerStyle={styles.list}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
        renderItem={({ item }) => (
          <BookCard
            book={item}
            variant={viewMode}
            onPress={() => navigation.navigate('BookDetail', { bookId: item.id })}
          />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.gold} />}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📚</Text>
              <Text style={[styles.emptyTitle, { color: C.text }]}>
                {search ? 'Sonuç bulunamadı' : 'Henüz kitap yok'}
              </Text>
              <Text style={[styles.emptySubtitle, { color: C.textSecondary }]}>
                {search ? 'Farklı bir arama deneyin' : 'İlk kitabınızı ekleyin'}
              </Text>
              {!search && (
                <TouchableOpacity
                  style={[styles.emptyBtn, { backgroundColor: C.gold }]}
                  onPress={() => navigation.navigate('AddBook')}
                >
                  <Text style={styles.emptyBtnText}>+ Kitap Ekle</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null
        }
        onEndReachedThreshold={0.3}
        onEndReached={() => {
          if (pagination && page < pagination.pages) setPage(p => p + 1);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: Spacing.xl, paddingBottom: 12, borderBottomWidth: 1 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12 },
  title: { fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold },
  headerActions: { flexDirection: 'row', gap: 10 },
  iconBtn: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  addBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: BorderRadius.full },
  addBtnText: { color: '#fff', fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', borderRadius: BorderRadius.xl,
    borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: Typography.sizes.md },
  filterRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: BorderRadius.full, borderWidth: 1 },
  filterChipText: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.medium },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.xl, paddingVertical: 10 },
  metaText: { fontSize: Typography.sizes.sm },
  sortRow: { flexDirection: 'row', gap: 4 },
  sortChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full },
  sortChipText: { fontSize: Typography.sizes.xs, fontWeight: Typography.weights.medium },
  list: { paddingHorizontal: Spacing.xl, paddingBottom: 100 },
  gridRow: { justifyContent: 'space-between' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold },
  emptySubtitle: { fontSize: Typography.sizes.md, marginTop: 8 },
  emptyBtn: { marginTop: 24, paddingHorizontal: 28, paddingVertical: 14, borderRadius: BorderRadius.full },
  emptyBtnText: { color: '#fff', fontWeight: Typography.weights.bold },
});
