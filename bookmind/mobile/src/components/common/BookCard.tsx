import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface BookCardProps {
  book: any;
  onPress: () => void;
  variant?: 'grid' | 'list' | 'horizontal';
}

const STATUS_COLORS: Record<string, string> = {
  okunacak: '#6B6B80',
  okunuyor: '#3B82F6',
  tamamlandi: '#2D9660',
  yarida_birakildi: '#E8A838',
};

const STATUS_LABELS: Record<string, string> = {
  okunacak: 'Okunacak',
  okunuyor: 'Okunuyor',
  tamamlandi: 'Tamamlandı',
  yarida_birakildi: 'Yarıda Bırakıldı',
};

const CATEGORY_EMOJIS: Record<string, string> = {
  roman: '📖',
  kisisel_gelisim: '🌱',
  psikoloji: '🧠',
  tarih: '🏛️',
  is_dunyasi: '💼',
  finans: '💰',
  bilim: '🔬',
  felsefe: '💭',
  other: '📚',
};

export const BookCard: React.FC<BookCardProps> = ({ book, onPress, variant = 'grid' }) => {
  const theme = useAppStore((s) => s.theme);
  const C = Colors[theme];

  const progress = book.total_pages && book.current_page
    ? (book.current_page / book.total_pages) * 100
    : 0;

  if (variant === 'list') {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={[styles.listCard, { backgroundColor: C.card, borderColor: C.border }, Shadows.sm]}
      >
        <View style={styles.listCover}>
          {book.cover_url ? (
            <Image source={{ uri: book.cover_url }} style={styles.listCoverImage} />
          ) : (
            <LinearGradient
              colors={['#2A2A4A', '#1A1A3E']}
              style={styles.listCoverPlaceholder}
            >
              <Text style={styles.listCoverEmoji}>{CATEGORY_EMOJIS[book.category] || '📚'}</Text>
            </LinearGradient>
          )}
        </View>
        <View style={styles.listContent}>
          <Text style={[styles.listTitle, { color: C.text }]} numberOfLines={2}>{book.title}</Text>
          <Text style={[styles.listAuthor, { color: C.textSecondary }]} numberOfLines={1}>
            {book.author}
          </Text>
          <View style={styles.listMeta}>
            <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[book.status] + '20' }]}>
              <Text style={[styles.statusText, { color: STATUS_COLORS[book.status] }]}>
                {STATUS_LABELS[book.status]}
              </Text>
            </View>
            {book.rating && (
              <View style={styles.ratingRow}>
                <Text style={[styles.ratingText, { color: C.gold }]}>{'★'.repeat(book.rating)}</Text>
              </View>
            )}
          </View>
          {book.status === 'okunuyor' && book.total_pages && (
            <View style={styles.progressContainer}>
              <View style={[styles.progressBar, { backgroundColor: C.border }]}>
                <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: C.gold }]} />
              </View>
              <Text style={[styles.progressText, { color: C.textTertiary }]}>
                {book.current_page}/{book.total_pages}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.horizontalCard}>
        <View style={styles.horizontalCover}>
          {book.cover_url ? (
            <Image source={{ uri: book.cover_url }} style={styles.horizontalCoverImage} />
          ) : (
            <LinearGradient colors={['#2A2A4A', '#1A1A3E']} style={styles.horizontalCoverPlaceholder}>
              <Text style={styles.horizontalEmoji}>{CATEGORY_EMOJIS[book.category] || '📚'}</Text>
            </LinearGradient>
          )}
        </View>
        <Text style={[styles.horizontalTitle, { color: C.text }]} numberOfLines={2}>
          {book.title}
        </Text>
        <Text style={[styles.horizontalAuthor, { color: C.textSecondary }]} numberOfLines={1}>
          {book.author}
        </Text>
      </TouchableOpacity>
    );
  }

  // Grid variant
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.gridCard, { backgroundColor: C.card, borderColor: C.border }, Shadows.md]}
    >
      <View style={styles.gridCover}>
        {book.cover_url ? (
          <Image source={{ uri: book.cover_url }} style={styles.gridCoverImage} />
        ) : (
          <LinearGradient colors={['#2A2A4A', '#1A1A3E']} style={styles.gridCoverPlaceholder}>
            <Text style={styles.gridCoverEmoji}>{CATEGORY_EMOJIS[book.category] || '📚'}</Text>
            <Text style={styles.gridCoverTitle} numberOfLines={3}>{book.title}</Text>
          </LinearGradient>
        )}
        <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[book.status] }]} />
        {book.is_favorite && <Text style={styles.favoriteIcon}>❤️</Text>}
      </View>
      <View style={styles.gridContent}>
        <Text style={[styles.gridTitle, { color: C.text }]} numberOfLines={2}>{book.title}</Text>
        <Text style={[styles.gridAuthor, { color: C.textSecondary }]} numberOfLines={1}>
          {book.author}
        </Text>
        {book.rating && (
          <Text style={[styles.gridRating, { color: C.gold }]}>{'★'.repeat(book.rating)}</Text>
        )}
        {book.status === 'okunuyor' && book.total_pages > 0 && (
          <View style={[styles.gridProgress, { backgroundColor: C.border }]}>
            <View style={[styles.gridProgressFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: C.gold }]} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // List
  listCard: {
    flexDirection: 'row',
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    padding: Spacing.md,
  },
  listCover: { width: 60, height: 85, borderRadius: BorderRadius.sm, overflow: 'hidden' },
  listCoverImage: { width: '100%', height: '100%' },
  listCoverPlaceholder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  listCoverEmoji: { fontSize: 24 },
  listContent: { flex: 1, marginLeft: Spacing.md, justifyContent: 'space-between' },
  listTitle: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold, lineHeight: 22 },
  listAuthor: { fontSize: Typography.sizes.sm, marginTop: 2 },
  listMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  statusText: { fontSize: 11, fontWeight: Typography.weights.medium },
  ratingRow: {},
  ratingText: { fontSize: 13 },
  progressContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  progressBar: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  progressText: { fontSize: 11 },

  // Horizontal
  horizontalCard: { width: 120, marginRight: Spacing.md },
  horizontalCover: { width: 120, height: 170, borderRadius: BorderRadius.md, overflow: 'hidden', marginBottom: Spacing.sm },
  horizontalCoverImage: { width: '100%', height: '100%' },
  horizontalCoverPlaceholder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  horizontalEmoji: { fontSize: 32 },
  horizontalTitle: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
  horizontalAuthor: { fontSize: Typography.sizes.xs, marginTop: 2 },

  // Grid
  gridCard: {
    width: CARD_WIDTH,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  gridCover: { width: '100%', height: 200, position: 'relative' },
  gridCoverImage: { width: '100%', height: '100%' },
  gridCoverPlaceholder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', padding: 16 },
  gridCoverEmoji: { fontSize: 36, marginBottom: 8 },
  gridCoverTitle: { color: '#fff', fontSize: 12, fontWeight: '600', textAlign: 'center', opacity: 0.9 },
  statusDot: { position: 'absolute', top: 10, right: 10, width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: '#fff' },
  favoriteIcon: { position: 'absolute', top: 10, left: 10, fontSize: 16 },
  gridContent: { padding: Spacing.md },
  gridTitle: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold, lineHeight: 20 },
  gridAuthor: { fontSize: Typography.sizes.xs, marginTop: 2 },
  gridRating: { fontSize: 13, marginTop: 4 },
  gridProgress: { height: 3, borderRadius: 2, marginTop: 8, overflow: 'hidden' },
  gridProgressFill: { height: '100%', borderRadius: 2 },
});
