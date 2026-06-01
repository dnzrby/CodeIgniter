import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { chatApi, bookApi } from '../../services/api';

const SUGGESTED_QUESTIONS = [
  'Bu kitabın en önemli fikri nedir?',
  'Yazar burada ne anlatmak istemiş?',
  'Bu kitabı 10 yaşındaki bir çocuğa anlat',
  'Bu kitap hangi kitaplara benziyor?',
  'Hayatıma nasıl uygulayabilirim?',
];

const MessageBubble = ({ message, C }: { message: any; C: any }) => {
  const isUser = message.role === 'user';
  return (
    <View style={[styles.messageRow, isUser && styles.messageRowUser]}>
      {!isUser && (
        <View style={[styles.avatar, { backgroundColor: C.goldLight }]}>
          <Text style={{ fontSize: 16 }}>🤖</Text>
        </View>
      )}
      <View style={[
        styles.bubble,
        isUser
          ? [styles.bubbleUser, { backgroundColor: C.gold }]
          : [styles.bubbleAI, { backgroundColor: C.card, borderColor: C.border }],
      ]}>
        <Text style={[styles.bubbleText, { color: isUser ? '#fff' : C.text }]}>
          {message.content}
        </Text>
        <Text style={[styles.bubbleTime, { color: isUser ? 'rgba(255,255,255,0.6)' : C.textTertiary }]}>
          {new Date(message.created_at || Date.now()).toLocaleTimeString('tr-TR', {
            hour: '2-digit', minute: '2-digit',
          })}
        </Text>
      </View>
    </View>
  );
};

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { bookId, sessionId: initialSessionId } = route.params;
  const { theme } = useAppStore();
  const C = Colors[theme];
  const queryClient = useQueryClient();
  const flatListRef = useRef<FlatList>(null);
  const [message, setMessage] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(initialSessionId || null);

  const { data: book } = useQuery({
    queryKey: ['book', bookId],
    queryFn: () => bookApi.get(bookId),
  });

  const { data: messages = [], refetch: refetchMessages } = useQuery({
    queryKey: ['chat', sessionId, 'messages'],
    queryFn: () => sessionId ? chatApi.getMessages(sessionId) : Promise.resolve([]),
    enabled: !!sessionId,
  });

  const createSessionMutation = useMutation({
    mutationFn: () => chatApi.createSession(bookId, `${book?.title} Sohbeti`),
    onSuccess: (session: any) => setSessionId(session.id),
  });

  const sendMutation = useMutation({
    mutationFn: (msg: string) => chatApi.sendMessage(sessionId!, msg),
    onSuccess: () => {
      refetchMessages();
      setMessage('');
    },
  });

  useEffect(() => {
    if (!sessionId) {
      createSessionMutation.mutate();
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed || !sessionId || sendMutation.isPending) return;
    sendMutation.mutate(trimmed);
  };

  const handleSuggestedQuestion = (q: string) => {
    setMessage(q);
  };

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backBtn, { color: C.gold }]}>← Geri</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: C.text }]}>🤖 AI Kitap Koçu</Text>
          {book && (
            <Text style={[styles.headerSubtitle, { color: C.textSecondary }]} numberOfLines={1}>
              {book.title}
            </Text>
          )}
        </View>
        <View style={{ width: 50 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages as any[]}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} C={C} />}
          contentContainerStyle={styles.messageList}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🤖</Text>
              <Text style={[styles.emptyTitle, { color: C.text }]}>AI Kitap Koçunuza Hoş Geldiniz</Text>
              <Text style={[styles.emptySubtitle, { color: C.textSecondary }]}>
                {book?.title} hakkında her şeyi sorabilirsiniz
              </Text>
              <View style={styles.suggestions}>
                {SUGGESTED_QUESTIONS.map((q, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[styles.suggestion, { backgroundColor: C.surfaceSecondary, borderColor: C.border }]}
                    onPress={() => handleSuggestedQuestion(q)}
                  >
                    <Text style={[styles.suggestionText, { color: C.text }]}>{q}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          }
        />

        {sendMutation.isPending && (
          <View style={[styles.typingIndicator, { backgroundColor: C.surface }]}>
            <ActivityIndicator color={C.gold} size="small" />
            <Text style={[styles.typingText, { color: C.textSecondary }]}>AI düşünüyor...</Text>
          </View>
        )}

        {/* Input */}
        <View style={[styles.inputBar, { backgroundColor: C.surface, borderTopColor: C.border, paddingBottom: insets.bottom + 8 }]}>
          <TextInput
            style={[styles.input, { backgroundColor: C.surfaceSecondary, color: C.text, borderColor: C.border }]}
            value={message}
            onChangeText={setMessage}
            placeholder="Kitap hakkında soru sor..."
            placeholderTextColor={C.textTertiary}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: message.trim() ? C.gold : C.border }]}
            onPress={handleSend}
            disabled={!message.trim() || sendMutation.isPending}
          >
            <Text style={styles.sendBtnText}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold },
  headerSubtitle: { fontSize: Typography.sizes.xs, marginTop: 2 },
  messageList: { padding: Spacing.xl, paddingBottom: 20 },
  messageRow: { flexDirection: 'row', marginBottom: Spacing.md, gap: 10, alignItems: 'flex-end' },
  messageRowUser: { flexDirection: 'row-reverse' },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: '78%', borderRadius: BorderRadius.xl, padding: 14 },
  bubbleUser: { borderBottomRightRadius: 4 },
  bubbleAI: { borderWidth: 1, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: Typography.sizes.md, lineHeight: 22 },
  bubbleTime: { fontSize: 10, marginTop: 4, textAlign: 'right' },
  emptyState: { alignItems: 'center', paddingTop: 40 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold, textAlign: 'center' },
  emptySubtitle: { fontSize: Typography.sizes.md, textAlign: 'center', marginTop: 8, marginBottom: 24 },
  suggestions: { width: '100%', gap: 10 },
  suggestion: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: 14 },
  suggestionText: { fontSize: Typography.sizes.sm },
  typingIndicator: { flexDirection: 'row', alignItems: 'center', padding: 12, paddingHorizontal: Spacing.xl, gap: 8 },
  typingText: { fontSize: Typography.sizes.sm },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, gap: 10 },
  input: { flex: 1, borderRadius: BorderRadius.xl, borderWidth: 1, padding: 12, fontSize: Typography.sizes.md, maxHeight: 120 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  sendBtnText: { color: '#fff', fontSize: 20, fontWeight: Typography.weights.bold },
});
