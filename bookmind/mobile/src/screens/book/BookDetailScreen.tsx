import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Image, Share, Alert, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { bookApi, quoteApi } from '../../services/api';

const { width } = Dimensions.get('window');

const TABS = [
  { id: 'ai', label: 'AI Özet', emoji: '🤖' },
  { id: 'quotes', label: 'Alıntılar', emoji: '💬' },
  { id: 'lessons', label: 'Dersler', emoji: '🎓' },
  { id: 'questions', label: 'Sorular', emoji: '❓' },
  { id: 'actions', label: 'Aksiyon', emoji: '⚡' },
  { id: 'notes', label: 'Notlar', emoji: '📝' },
];

const QuoteCard = ({ quote, C, onFavorite, onCopy, onShare }: any) => (
  <View style={[styles.quoteCard, { backgroundColor: C.card, borderColor: C.border }, Shadows.sm]}>
    <Text style={[styles.quoteText, { color: C.text }]}>"{quote.content}"</Text>
    <View style={styles.quoteActions}>
      <TouchableOpacity onPress={onFavorite} style={styles.quoteAction}>
        <Text style={{ fontSize: 18 }}>{quote.is_favorite ? '❤️' : '🤍'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onCopy} style={styles.quoteAction}>
        <Text style={{ fontSize: 18 }}>📋</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onShare} style={styles.quoteAction}>
        <Text style={{ fontSize: 18 }}>📤</Text>
      </TouchableOpacity>
    </View>
  </View>
);

export default function BookDetailScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { bookId } = route.params;
  const { theme } = useAppStore();
  const C = Colors[theme];
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('ai');

  const { data: book, isLoading } = useQuery({
    queryKey: ['book', bookId],
    queryFn: () => bookApi.get(bookId),
  });

  const favoriteMutation = useMutation({
    mutationFn: (quoteId: string) => quoteApi.toggleFavorite(quoteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['book', bookId] }),
  });

  const handleCopyQuote = async (content: string) => {
    await Clipboard.setStringAsync(content);
    Alert.alert('Kopyalandı', 'Alıntı panoya kopyalandı');
  };

  const handleShareQuote = async (quote: any, bookTitle: string) => {
    await Share.share({
      message: `"${quote.content}"\n\n— ${bookTitle}\n\n#BookMind`,
    });
  };

  if (isLoading || !book) {
    return (
      <View style={[styles.container, { backgroundColor: C.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: C.textSecondary, fontSize: Typography.sizes.lg }}>Yükleniyor...</Text>
      </View>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'ai':
        return (
          <View>
            {book.summary_short && (
              <View style={[styles.aiBlock, { backgroundColor: C.goldLight, borderColor: C.gold + '40' }]}>
                <Text style={[styles.aiBlockTitle, { color: C.gold }]}>⚡ Kısa Özet</Text>
                <Text style={[styles.aiBlockText, { color: C.text }]}>{book.summary_short}</Text>
              </View>
            )}
            {book.main_idea && (
              <View style={[styles.aiBlock, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={[styles.aiBlockTitle, { color: C.text }]}>💡 Ana Fikir</Text>
                <Text style={[styles.aiBlockText, { color: C.text }]}>{book.main_idea}</Text>
              </View>
            )}
            {book.authors_message && (
              <View style={[styles.aiBlock, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={[styles.aiBlockTitle, { color: C.text }]}>✍️ Yazarın Mesajı</Text>
                <Text style={[styles.aiBlockText, { color: C.text }]}>{book.authors_message}</Text>
              </View>
            )}
            {book.summary_detailed && (
              <View style={[styles.aiBlock, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={[styles.aiBlockTitle, { color: C.text }]}>📖 Detaylı Özet</Text>
                <Text style={[styles.aiBlockText, { color: C.text }]}>{book.summary_detailed}</Text>
              </View>
            )}
            {!book.summary_short && (
              <View style={[styles.noContent, { borderColor: C.border }]}>
                <Text style={styles.noContentEmoji}>🤖</Text>
                <Text style={[styles.noContentText, { color: C.textSecondary }]}>
                  AI içeriği henüz oluşturulmadı
                </Text>
                <TouchableOpacity
                  style={[styles.generateBtn, { backgroundColor: C.gold }]}
                  onPress={() => bookApi.regenerateAI(bookId).then(() => queryClient.invalidateQueries({ queryKey: ['book', bookId] }))}
                >
                  <Text style={styles.generateBtnText}>AI ile Oluştur</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );

      case 'quotes':
        return (
          <View>
            {book.quotes?.length > 0 ? book.quotes.map((quote: any) => (
              <QuoteCard
                key={quote.id} quote={quote} C={C}
                onFavorite={() => favoriteMutation.mutate(quote.id)}
                onCopy={() => handleCopyQuote(quote.content)}
                onShare={() => handleShareQuote(quote, book.title)}
              />
            )) : (
              <View style={[styles.noContent, { borderColor: C.border }]}>
                <Text style={styles.noContentEmoji}>💬</Text>
                <Text style={[styles.noContentText, { color: C.textSecondary }]}>Henüz alıntı yok</Text>
              </View>
            )}
          </View>
        );

      case 'lessons':
        return (
          <View>
            {book.lessons?.map((lesson: any, i: number) => (
              <View key={i} style={[styles.lessonCard, { backgroundColor: C.card, borderColor: C.border }]}>
                <View style={[styles.lessonNumber, { backgroundColor: C.goldLight }]}>
                  <Text style={[styles.lessonNumberText, { color: C.gold }]}>{i + 1}</Text>
                </View>
                <View style={styles.lessonContent}>
                  <Text style={[styles.lessonTitle, { color: C.text }]}>{lesson.title}</Text>
                  {lesson.description && (
                    <Text style={[styles.lessonDesc, { color: C.textSecondary }]}>{lesson.description}</Text>
                  )}
                </View>
              </View>
            )) || (
              <View style={[styles.noContent, { borderColor: C.border }]}>
                <Text style={styles.noContentEmoji}>🎓</Text>
                <Text style={[styles.noContentText, { color: C.textSecondary }]}>AI içeriği bekleniyor</Text>
              </View>
            )}
          </View>
        );

      case 'questions':
        const questions = book.questions || {};
        const questionTypes = [
          { key: 'knowledge', label: 'Bilgi Soruları', emoji: '🔍' },
          { key: 'interpretation', label: 'Yorum Soruları', emoji: '🤔' },
          { key: 'critical', label: 'Eleştirel Düşünce', emoji: '💭' },
          { key: 'application', label: 'Uygulama Soruları', emoji: '🛠️' },
        ];
        return (
          <View>
            {questionTypes.map(({ key, label, emoji }) =>
              questions[key]?.length > 0 && (
                <View key={key} style={[styles.questionSection, { backgroundColor: C.card, borderColor: C.border }]}>
                  <Text style={[styles.questionSectionTitle, { color: C.text }]}>{emoji} {label}</Text>
                  {questions[key].map((q: string, i: number) => (
                    <View key={i} style={[styles.questionItem, { borderColor: C.borderLight }]}>
                      <Text style={[styles.questionText, { color: C.text }]}>• {q}</Text>
                    </View>
                  ))}
                </View>
              )
            )}
          </View>
        );

      case 'actions':
        return (
          <View>
            {book.action_plan?.map((action: any, i: number) => (
              <View key={i} style={[styles.actionItem, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={styles.actionEmoji}>⚡</Text>
                <View style={styles.actionContent}>
                  <Text style={[styles.actionTitle, { color: C.text }]}>{action.action}</Text>
                  {action.description && (
                    <Text style={[styles.actionDesc, { color: C.textSecondary }]}>{action.description}</Text>
                  )}
                  {action.timeframe && (
                    <View style={[styles.actionTime, { backgroundColor: C.goldLight }]}>
                      <Text style={[styles.actionTimeText, { color: C.gold }]}>⏱ {action.timeframe}</Text>
                    </View>
                  )}
                </View>
              </View>
            )) || (
              <View style={[styles.noContent, { borderColor: C.border }]}>
                <Text style={styles.noContentEmoji}>⚡</Text>
                <Text style={[styles.noContentText, { color: C.textSecondary }]}>AI içeriği bekleniyor</Text>
              </View>
            )}
          </View>
        );

      case 'notes':
        return (
          <View>
            {book.notes?.length > 0 ? book.notes.map((note: any) => (
              <View key={note.id} style={[styles.noteCard, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={[styles.noteText, { color: C.text }]}>{note.content}</Text>
                <Text style={[styles.noteDate, { color: C.textTertiary }]}>
                  {new Date(note.created_at).toLocaleDateString('tr-TR')}
                </Text>
              </View>
            )) : (
              <View style={[styles.noContent, { borderColor: C.border }]}>
                <Text style={styles.noContentEmoji}>📝</Text>
                <Text style={[styles.noContentText, { color: C.textSecondary }]}>Henüz not eklemediniz</Text>
              </View>
            )}
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <LinearGradient
          colors={theme === 'dark' ? ['#1A1A2E', '#0F0F1A'] : ['#1A1A2E', '#2A2A4A']}
          style={[styles.hero, { paddingTop: insets.top + 12 }]}
        >
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Geri</Text>
          </TouchableOpacity>

          <View style={styles.heroContent}>
            <View style={styles.heroCover}>
              {book.cover_url ? (
                <Image source={{ uri: book.cover_url }} style={styles.coverImage} />
              ) : (
                <View style={[styles.coverPlaceholder]}>
                  <Text style={{ fontSize: 48 }}>📚</Text>
                </View>
              )}
            </View>

            <View style={styles.heroInfo}>
              <Text style={styles.heroTitle}>{book.title}</Text>
              <Text style={styles.heroAuthor}>{book.author}</Text>
              {book.rating && (
                <Text style={[styles.heroRating, { color: '#C9A84C' }]}>
                  {'★'.repeat(book.rating)}{'☆'.repeat(5 - book.rating)}
                </Text>
              )}
              <View style={styles.heroMeta}>
                {book.total_pages && (
                  <Text style={styles.heroMetaText}>📄 {book.total_pages} sayfa</Text>
                )}
                {book.finished_at && (
                  <Text style={styles.heroMetaText}>
                    ✅ {new Date(book.finished_at).toLocaleDateString('tr-TR')}
                  </Text>
                )}
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.heroActions}>
            <TouchableOpacity
              style={[styles.heroBtn, { backgroundColor: '#C9A84C' }]}
              onPress={() => navigation.navigate('Chat', { bookId })}
            >
              <Text style={styles.heroBtnText}>🤖 AI Koç</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.heroBtn, { backgroundColor: 'rgba(255,255,255,0.15)' }]}
              onPress={() => navigation.navigate('AddBook', { bookId })}
            >
              <Text style={styles.heroBtnText}>✏️ Düzenle</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.tabs, { borderBottomColor: C.border }]}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[styles.tab, activeTab === tab.id && { borderBottomColor: C.gold, borderBottomWidth: 2 }]}
            >
              <Text style={styles.tabEmoji}>{tab.emoji}</Text>
              <Text style={[styles.tabLabel, { color: activeTab === tab.id ? C.gold : C.textSecondary }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Tab Content */}
        <View style={styles.tabContent}>{renderTabContent()}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { padding: Spacing.xl, paddingBottom: Spacing['2xl'] },
  backBtn: { marginBottom: Spacing.lg },
  backBtnText: { color: 'rgba(255,255,255,0.8)', fontSize: Typography.sizes.md },
  heroContent: { flexDirection: 'row', gap: Spacing.xl, marginBottom: Spacing.xl },
  heroCover: { width: 110, height: 160, borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadows.lg },
  coverImage: { width: '100%', height: '100%' },
  coverPlaceholder: { width: '100%', height: '100%', backgroundColor: '#2A2A4A', alignItems: 'center', justifyContent: 'center' },
  heroInfo: { flex: 1, justifyContent: 'flex-end' },
  heroTitle: { color: '#fff', fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold, lineHeight: 28 },
  heroAuthor: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.sizes.md, marginTop: 6 },
  heroRating: { fontSize: Typography.sizes.lg, marginTop: 8 },
  heroMeta: { gap: 6, marginTop: 10 },
  heroMetaText: { color: 'rgba(255,255,255,0.6)', fontSize: Typography.sizes.sm },
  heroActions: { flexDirection: 'row', gap: 12 },
  heroBtn: { flex: 1, paddingVertical: 12, borderRadius: BorderRadius.xl, alignItems: 'center' },
  heroBtnText: { color: '#fff', fontWeight: Typography.weights.semibold, fontSize: Typography.sizes.sm },
  tabs: { borderBottomWidth: 1 },
  tab: { paddingHorizontal: 16, paddingVertical: 14, alignItems: 'center', flexDirection: 'row', gap: 6 },
  tabEmoji: { fontSize: 16 },
  tabLabel: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.medium },
  tabContent: { padding: Spacing.xl, paddingBottom: 40 },
  aiBlock: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.md },
  aiBlockTitle: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, marginBottom: 8 },
  aiBlockText: { fontSize: Typography.sizes.sm, lineHeight: 22 },
  quoteCard: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.md },
  quoteText: { fontSize: Typography.sizes.md, lineHeight: 24, fontStyle: 'italic' },
  quoteActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, gap: 16 },
  quoteAction: {},
  lessonCard: { flexDirection: 'row', borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.md, gap: 12 },
  lessonNumber: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  lessonNumberText: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold },
  lessonContent: { flex: 1 },
  lessonTitle: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold },
  lessonDesc: { fontSize: Typography.sizes.sm, marginTop: 4, lineHeight: 20 },
  questionSection: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.md },
  questionSectionTitle: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, marginBottom: 12 },
  questionItem: { borderTopWidth: 1, paddingTop: 10, marginTop: 10 },
  questionText: { fontSize: Typography.sizes.sm, lineHeight: 22 },
  actionItem: { flexDirection: 'row', borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.md, gap: 12 },
  actionEmoji: { fontSize: 24 },
  actionContent: { flex: 1 },
  actionTitle: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold },
  actionDesc: { fontSize: Typography.sizes.sm, marginTop: 4, lineHeight: 20 },
  actionTime: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full, marginTop: 8 },
  actionTimeText: { fontSize: Typography.sizes.xs, fontWeight: Typography.weights.medium },
  noteCard: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.md },
  noteText: { fontSize: Typography.sizes.md, lineHeight: 24 },
  noteDate: { fontSize: Typography.sizes.xs, marginTop: 8 },
  noContent: { borderRadius: BorderRadius.xl, borderWidth: 1, borderStyle: 'dashed', padding: 40, alignItems: 'center' },
  noContentEmoji: { fontSize: 48, marginBottom: 12 },
  noContentText: { fontSize: Typography.sizes.md, textAlign: 'center' },
  generateBtn: { marginTop: 16, paddingHorizontal: 24, paddingVertical: 12, borderRadius: BorderRadius.full },
  generateBtnText: { color: '#fff', fontWeight: Typography.weights.semibold },
});
