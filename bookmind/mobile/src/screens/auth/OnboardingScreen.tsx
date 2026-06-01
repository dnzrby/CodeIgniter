import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity, FlatList, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '../../store';
import { BorderRadius, Spacing, Typography } from '../../theme';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '📚',
    title: 'Kişisel Kütüphaneniz',
    description: 'Okuduğunuz tüm kitapları kaydedin, okuma durumunuzu takip edin ve kütüphanenizi yönetin.',
    gradient: ['#1A1A2E', '#2A1A4A'],
  },
  {
    id: '2',
    emoji: '🤖',
    title: 'AI Kitap Koçunuz',
    description: 'Yapay zeka ile kitap özetleri, önemli dersler ve aksiyon planları oluşturun.',
    gradient: ['#1A2A2E', '#1A3A3E'],
  },
  {
    id: '3',
    emoji: '💬',
    title: 'Derin Anlayış',
    description: 'Kitaplarla ilgili sorularınızı sorun. AI koçunuz her soruyu yanıtlamaya hazır.',
    gradient: ['#2A1A1A', '#3A1A2A'],
  },
  {
    id: '4',
    emoji: '📊',
    title: 'Okuma İstatistikleri',
    description: 'Yıllık okuma özetinizi görün, hedefler belirleyin ve ilerlemenizi takip edin.',
    gradient: ['#1A2A1A', '#1A3A1A'],
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { setOnboarded } = useAppStore();
  const [current, setCurrent] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (current < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: current + 1 });
    } else {
      setOnboarded(true);
    }
  };

  const handleSkip = () => setOnboarded(true);

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        onMomentumScrollEnd={(e) => setCurrent(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <LinearGradient colors={item.gradient as [string, string]} style={styles.slide}>
            <TouchableOpacity onPress={handleSkip} style={[styles.skipBtn, { marginTop: insets.top + 20 }]}>
              <Text style={styles.skipBtnText}>Geç</Text>
            </TouchableOpacity>

            <View style={styles.slideContent}>
              <Text style={styles.slideEmoji}>{item.emoji}</Text>
              <Text style={styles.slideTitle}>{item.title}</Text>
              <Text style={styles.slideDesc}>{item.description}</Text>
            </View>
          </LinearGradient>
        )}
      />

      {/* Bottom Controls */}
      <LinearGradient
        colors={[SLIDES[current].gradient[1], SLIDES[current].gradient[1]]}
        style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}
      >
        {/* Dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, {
                width: i === current ? 24 : 8,
                backgroundColor: i === current ? '#C9A84C' : 'rgba(255,255,255,0.3)',
              }]}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
          <Text style={styles.nextBtnText}>
            {current === SLIDES.length - 1 ? 'Başla 🚀' : 'Devam →'}
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  slide: { width, height, padding: Spacing.xl },
  skipBtn: { alignSelf: 'flex-end' },
  skipBtnText: { color: 'rgba(255,255,255,0.6)', fontSize: Typography.sizes.md },
  slideContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 100 },
  slideEmoji: { fontSize: 96, marginBottom: Spacing['3xl'] },
  slideTitle: { color: '#fff', fontSize: Typography.sizes['3xl'], fontWeight: Typography.weights.extrabold, textAlign: 'center', marginBottom: Spacing.lg },
  slideDesc: { color: 'rgba(255,255,255,0.75)', fontSize: Typography.sizes.lg, textAlign: 'center', lineHeight: 28, paddingHorizontal: 20 },
  bottom: { paddingTop: Spacing.xl, paddingHorizontal: Spacing.xl, gap: Spacing.xl },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { height: 8, borderRadius: 4 },
  nextBtn: {
    backgroundColor: '#C9A84C', borderRadius: BorderRadius.xl,
    paddingVertical: 18, alignItems: 'center',
  },
  nextBtnText: { color: '#fff', fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold },
});
