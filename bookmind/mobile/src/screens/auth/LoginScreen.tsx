import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
});

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { theme, setUser } = useAppStore();
  const C = Colors[theme];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState('');

  const handleEmailLogin = async () => {
    if (!email.trim() || !password.trim()) {
      return Alert.alert('Hata', 'E-posta ve şifre zorunludur');
    }
    try {
      setLoading('email');
      await auth().signInWithEmailAndPassword(email.trim(), password);
    } catch (err: any) {
      const messages: Record<string, string> = {
        'auth/user-not-found': 'Bu e-posta ile kayıtlı kullanıcı bulunamadı',
        'auth/wrong-password': 'Şifre hatalı',
        'auth/invalid-email': 'Geçersiz e-posta adresi',
        'auth/too-many-requests': 'Çok fazla başarısız deneme, lütfen bekleyin',
      };
      Alert.alert('Giriş Hatası', messages[err.code] || 'Bir hata oluştu');
    } finally {
      setLoading('');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading('google');
      await GoogleSignin.hasPlayServices();
      const { idToken } = await GoogleSignin.signIn();
      const credential = auth.GoogleAuthProvider.credential(idToken);
      await auth().signInWithCredential(credential);
    } catch (err: any) {
      if (err.code !== 'SIGN_IN_CANCELLED') {
        Alert.alert('Google Giriş Hatası', 'Google ile giriş yapılamadı');
      }
    } finally {
      setLoading('');
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      return Alert.alert('E-posta Gerekli', 'Şifre sıfırlamak için e-posta adresinizi girin');
    }
    try {
      await auth().sendPasswordResetEmail(email.trim());
      Alert.alert('E-posta Gönderildi', 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi');
    } catch (err) {
      Alert.alert('Hata', 'E-posta gönderilemedi');
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient
        colors={['#1A1A2E', '#2A2A4A', '#1A1A2E']}
        style={[styles.container, { paddingTop: insets.top }]}
      >
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={styles.logo}>
              <Text style={styles.logoEmoji}>📚</Text>
            </View>
            <Text style={styles.appName}>BookMind</Text>
            <Text style={styles.tagline}>Kişisel Dijital Kütüphaneniz</Text>
          </View>

          {/* Form */}
          <View style={[styles.form, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
            <Text style={styles.formTitle}>Giriş Yap</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>E-posta</Text>
              <TextInput
                style={[styles.input, { backgroundColor: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }]}
                value={email}
                onChangeText={setEmail}
                placeholder="ornek@email.com"
                placeholderTextColor="rgba(255,255,255,0.4)"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Şifre</Text>
              <TextInput
                style={[styles.input, { backgroundColor: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }]}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="rgba(255,255,255,0.4)"
                secureTextEntry
                autoComplete="password"
              />
            </View>

            <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotBtn}>
              <Text style={styles.forgotText}>Şifremi Unuttum</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryBtn, { opacity: loading ? 0.7 : 1 }]}
              onPress={handleEmailLogin}
              disabled={!!loading}
            >
              <Text style={styles.primaryBtnText}>
                {loading === 'email' ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
              </Text>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>veya</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={[styles.socialBtn, { opacity: loading ? 0.7 : 1 }]}
              onPress={handleGoogleLogin}
              disabled={!!loading}
            >
              <Text style={styles.socialBtnIcon}>🔍</Text>
              <Text style={styles.socialBtnText}>
                {loading === 'google' ? 'Bekleniyor...' : 'Google ile Giriş Yap'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.registerLink}>
            <Text style={styles.registerLinkText}>
              Hesabınız yok mu? <Text style={{ color: '#C9A84C', fontWeight: '700' }}>Kayıt Ol</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.xl, paddingBottom: 40 },
  logoSection: { alignItems: 'center', paddingVertical: 40 },
  logo: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: 'rgba(201,168,76,0.2)', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(201,168,76,0.5)',
  },
  logoEmoji: { fontSize: 40 },
  appName: { color: '#fff', fontSize: 32, fontWeight: '800', marginTop: 12, letterSpacing: 1 },
  tagline: { color: 'rgba(255,255,255,0.6)', fontSize: 14, marginTop: 6 },
  form: { borderRadius: BorderRadius['2xl'], padding: Spacing.xl },
  formTitle: { color: '#fff', fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold, marginBottom: Spacing.xl },
  inputGroup: { marginBottom: Spacing.lg },
  inputLabel: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.sizes.sm, marginBottom: 8, fontWeight: '500' },
  input: { borderRadius: BorderRadius.md, borderWidth: 1, padding: 14, fontSize: Typography.sizes.md },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: Spacing.xl },
  forgotText: { color: '#C9A84C', fontSize: Typography.sizes.sm },
  primaryBtn: {
    backgroundColor: '#C9A84C', borderRadius: BorderRadius.xl,
    paddingVertical: 16, alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.lg, gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.15)' },
  dividerText: { color: 'rgba(255,255,255,0.4)', fontSize: Typography.sizes.sm },
  socialBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: BorderRadius.xl,
    paddingVertical: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', gap: 10,
  },
  socialBtnIcon: { fontSize: 20 },
  socialBtnText: { color: '#fff', fontSize: Typography.sizes.md, fontWeight: '600' },
  registerLink: { alignItems: 'center', marginTop: Spacing.xl },
  registerLinkText: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.sizes.md },
});
