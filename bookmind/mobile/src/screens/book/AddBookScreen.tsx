import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Switch, Alert, Image, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { bookApi } from '../../services/api';

const CATEGORIES = [
  { value: 'roman', label: 'Roman', emoji: '📖' },
  { value: 'kisisel_gelisim', label: 'Kişisel Gelişim', emoji: '🌱' },
  { value: 'psikoloji', label: 'Psikoloji', emoji: '🧠' },
  { value: 'tarih', label: 'Tarih', emoji: '🏛️' },
  { value: 'is_dunyasi', label: 'İş Dünyası', emoji: '💼' },
  { value: 'finans', label: 'Finans', emoji: '💰' },
  { value: 'bilim', label: 'Bilim', emoji: '🔬' },
  { value: 'felsefe', label: 'Felsefe', emoji: '💭' },
  { value: 'other', label: 'Diğer', emoji: '📚' },
];

const STATUSES = [
  { value: 'okunacak', label: 'Okunacak', emoji: '📋' },
  { value: 'okunuyor', label: 'Okunuyor', emoji: '📖' },
  { value: 'tamamlandi', label: 'Tamamlandı', emoji: '✅' },
  { value: 'yarida_birakildi', label: 'Yarıda Bırakıldı', emoji: '⏸️' },
];

const InputField = ({ label, value, onChangeText, placeholder, keyboardType, C, multiline }: any) => (
  <View style={styles.inputGroup}>
    <Text style={[styles.inputLabel, { color: C.textSecondary }]}>{label}</Text>
    <TextInput
      style={[styles.input, { backgroundColor: C.surfaceSecondary, color: C.text, borderColor: C.border },
        multiline && { height: 80, textAlignVertical: 'top' }]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={C.textTertiary}
      keyboardType={keyboardType || 'default'}
      multiline={multiline}
    />
  </View>
);

export default function AddBookScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { theme } = useAppStore();
  const C = Colors[theme];
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    title: '',
    author: '',
    category: 'other',
    status: 'okunacak',
    total_pages: '',
    current_page: '',
    rating: 0,
    started_at: '',
    finished_at: '',
    publisher: '',
    published_year: '',
  });
  const [coverImage, setCoverImage] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: (data: any) => bookApi.create(data),
    onSuccess: (book) => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      if (coverImage) {
        const formData = new FormData();
        formData.append('cover', { uri: coverImage, type: 'image/jpeg', name: 'cover.jpg' } as any);
        bookApi.uploadCover(book.id, formData).catch(console.error);
      }
      navigation.goBack();
    },
    onError: (err: Error) => Alert.alert('Hata', err.message),
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [2, 3],
      quality: 0.8,
    });
    if (!result.canceled) setCoverImage(result.assets[0].uri);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.author.trim()) {
      return Alert.alert('Eksik Bilgi', 'Kitap adı ve yazar zorunludur');
    }
    createMutation.mutate({
      ...form,
      total_pages: form.total_pages ? parseInt(form.total_pages) : null,
      current_page: form.current_page ? parseInt(form.current_page) : 0,
      published_year: form.published_year ? parseInt(form.published_year) : null,
      rating: form.rating || null,
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.container, { backgroundColor: C.background }]}>
        {/* Header */}
        <View style={[styles.navBar, { paddingTop: insets.top + 12, borderBottomColor: C.border }]}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.cancelBtn, { color: C.textSecondary }]}>İptal</Text>
          </TouchableOpacity>
          <Text style={[styles.navTitle, { color: C.text }]}>Kitap Ekle</Text>
          <TouchableOpacity onPress={handleSave} disabled={createMutation.isPending}>
            <Text style={[styles.saveBtn, { color: C.gold, opacity: createMutation.isPending ? 0.5 : 1 }]}>
              {createMutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Cover */}
          <View style={styles.coverSection}>
            <TouchableOpacity onPress={pickImage} style={[styles.coverPicker, { backgroundColor: C.surfaceSecondary, borderColor: C.border }]}>
              {coverImage ? (
                <Image source={{ uri: coverImage }} style={styles.coverPreview} />
              ) : (
                <>
                  <Text style={styles.coverPickerEmoji}>📷</Text>
                  <Text style={[styles.coverPickerText, { color: C.textSecondary }]}>Kapak Ekle</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Basic Info */}
          <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
            <InputField label="Kitap Adı *" value={form.title} onChangeText={(v: string) => setForm({ ...form, title: v })}
              placeholder="Kitabın adını girin" C={C} />
            <InputField label="Yazar *" value={form.author} onChangeText={(v: string) => setForm({ ...form, author: v })}
              placeholder="Yazarın adını girin" C={C} />
            <InputField label="Yayınevi" value={form.publisher} onChangeText={(v: string) => setForm({ ...form, publisher: v })}
              placeholder="Yayınevi adı" C={C} />
            <InputField label="Yayın Yılı" value={form.published_year} onChangeText={(v: string) => setForm({ ...form, published_year: v })}
              placeholder="2024" keyboardType="numeric" C={C} />
          </View>

          {/* Reading Info */}
          <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.cardTitle, { color: C.text }]}>Okuma Bilgileri</Text>
            <View style={styles.pageRow}>
              <View style={{ flex: 1 }}>
                <InputField label="Toplam Sayfa" value={form.total_pages}
                  onChangeText={(v: string) => setForm({ ...form, total_pages: v })}
                  placeholder="350" keyboardType="numeric" C={C} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <InputField label="Mevcut Sayfa" value={form.current_page}
                  onChangeText={(v: string) => setForm({ ...form, current_page: v })}
                  placeholder="0" keyboardType="numeric" C={C} />
              </View>
            </View>
            <InputField label="Başlangıç Tarihi" value={form.started_at}
              onChangeText={(v: string) => setForm({ ...form, started_at: v })}
              placeholder="YYYY-MM-DD" C={C} />
            <InputField label="Bitiş Tarihi" value={form.finished_at}
              onChangeText={(v: string) => setForm({ ...form, finished_at: v })}
              placeholder="YYYY-MM-DD" C={C} />
          </View>

          {/* Status */}
          <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.cardTitle, { color: C.text }]}>Durum</Text>
            <View style={styles.chipGrid}>
              {STATUSES.map((s) => (
                <TouchableOpacity
                  key={s.value}
                  onPress={() => setForm({ ...form, status: s.value })}
                  style={[styles.chip, {
                    backgroundColor: form.status === s.value ? C.gold : C.surfaceSecondary,
                    borderColor: form.status === s.value ? C.gold : C.border,
                  }]}
                >
                  <Text style={styles.chipEmoji}>{s.emoji}</Text>
                  <Text style={[styles.chipLabel, { color: form.status === s.value ? '#fff' : C.text }]}>
                    {s.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Category */}
          <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.cardTitle, { color: C.text }]}>Kategori</Text>
            <View style={styles.chipGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.value}
                  onPress={() => setForm({ ...form, category: cat.value })}
                  style={[styles.chip, {
                    backgroundColor: form.category === cat.value ? C.gold : C.surfaceSecondary,
                    borderColor: form.category === cat.value ? C.gold : C.border,
                  }]}
                >
                  <Text style={styles.chipEmoji}>{cat.emoji}</Text>
                  <Text style={[styles.chipLabel, { color: form.category === cat.value ? '#fff' : C.text }]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Rating */}
          <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.cardTitle, { color: C.text }]}>Puanınız</Text>
            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setForm({ ...form, rating: star })}>
                  <Text style={[styles.star, { color: form.rating >= star ? C.gold : C.border, fontSize: 36 }]}>★</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  navBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingBottom: 12, borderBottomWidth: 1,
  },
  cancelBtn: { fontSize: Typography.sizes.md },
  navTitle: { fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold },
  saveBtn: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold },
  content: { padding: Spacing.xl, paddingBottom: 40 },
  coverSection: { alignItems: 'center', marginBottom: Spacing['2xl'] },
  coverPicker: {
    width: 120, height: 180, borderRadius: BorderRadius.xl,
    borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  coverPreview: { width: '100%', height: '100%' },
  coverPickerEmoji: { fontSize: 32, marginBottom: 8 },
  coverPickerText: { fontSize: Typography.sizes.sm },
  card: {
    borderRadius: BorderRadius.xl, borderWidth: 1,
    padding: Spacing.lg, marginBottom: Spacing.lg,
  },
  cardTitle: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.semibold, marginBottom: Spacing.md },
  inputGroup: { marginBottom: Spacing.md },
  inputLabel: { fontSize: Typography.sizes.sm, marginBottom: 6, fontWeight: Typography.weights.medium },
  input: { borderRadius: BorderRadius.md, borderWidth: 1, padding: 12, fontSize: Typography.sizes.md },
  pageRow: { flexDirection: 'row' },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: BorderRadius.full, borderWidth: 1, gap: 4 },
  chipEmoji: { fontSize: 14 },
  chipLabel: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.medium },
  starRow: { flexDirection: 'row', gap: 8 },
  star: {},
});
