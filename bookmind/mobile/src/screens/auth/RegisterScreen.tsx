import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import { LinearGradient } from 'expo-linear-gradient';
import { Typography, Spacing, BorderRadius } from '../../theme';

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      return Alert.alert('Eksik Bilgi', 'Tüm alanları doldurun');
    }
    if (password.length < 6) {
      return Alert.alert('Hata', 'Şifre en az 6 karakter olmalıdır');
    }
    try {
      setLoading(true);
      const { user } = await auth().createUserWithEmailAndPassword(email.trim(), password);
      await user.updateProfile({ displayName: name.trim() });
    } catch (err: any) {
      const messages: Record<string, string> = {
        'auth/email-already-in-use': 'Bu e-posta adresi zaten kullanılıyor',
        'auth/invalid-email': 'Geçersiz e-posta adresi',
        'auth/weak-password': 'Şifre çok zayıf',
      };
      Alert.alert('Kayıt Hatası', messages[err.code] || 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={['#1A1A2E', '#2A2A4A', '#1A1A2E']} style={[styles.container, { paddingTop: insets.top }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.logoSection}>
            <Text style={styles.logoEmoji}>📚</Text>
            <Text style={styles.appName}>BookMind</Text>
            <Text style={styles.tagline}>Hesap Oluştur</Text>
          </View>

          <View style={[styles.form, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
            {[
              { label: 'Ad Soyad', value: name, onChange: setName, placeholder: 'Adınızı girin', type: 'default' },
              { label: 'E-posta', value: email, onChange: setEmail, placeholder: 'ornek@email.com', type: 'email-address' },
              { label: 'Şifre', value: password, onChange: setPassword, placeholder: '••••••••', type: 'default', secure: true },
            ].map((field) => (
              <View key={field.label} style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{field.label}</Text>
                <TextInput
                  style={styles.input}
                  value={field.value}
                  onChangeText={field.onChange}
                  placeholder={field.placeholder}
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  keyboardType={field.type as any}
                  secureTextEntry={field.secure}
                  autoCapitalize={field.type === 'email-address' ? 'none' : 'words'}
                />
              </View>
            ))}

            <TouchableOpacity
              style={[styles.primaryBtn, { opacity: loading ? 0.7 : 1 }]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.primaryBtnText}>
                {loading ? 'Kaydediliyor...' : 'Kayıt Ol'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.loginLink}>
            <Text style={styles.loginLinkText}>
              Zaten hesabınız var mı? <Text style={{ color: '#C9A84C', fontWeight: '700' }}>Giriş Yap</Text>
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
  logoSection: { alignItems: 'center', paddingVertical: 32 },
  logoEmoji: { fontSize: 56 },
  appName: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 8 },
  tagline: { color: 'rgba(255,255,255,0.6)', fontSize: 14, marginTop: 4 },
  form: { borderRadius: BorderRadius['2xl'], padding: Spacing.xl },
  inputGroup: { marginBottom: Spacing.lg },
  inputLabel: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.sizes.sm, marginBottom: 8, fontWeight: '500' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', padding: 14,
    fontSize: Typography.sizes.md, color: '#fff',
  },
  primaryBtn: { backgroundColor: '#C9A84C', borderRadius: BorderRadius.xl, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  primaryBtnText: { color: '#fff', fontSize: Typography.sizes.md, fontWeight: '700' },
  loginLink: { alignItems: 'center', marginTop: Spacing.xl },
  loginLinkText: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.sizes.md },
});
