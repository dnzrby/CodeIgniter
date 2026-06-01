import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import { useAppStore } from '../../store';
import { Colors, Typography, Spacing, BorderRadius } from '../../theme';

const SettingRow = ({ icon, label, value, onPress, isSwitch, switchValue, onToggle, C }: any) => (
  <TouchableOpacity
    style={[styles.settingRow, { borderBottomColor: C.borderLight }]}
    onPress={onPress}
    disabled={isSwitch}
  >
    <Text style={styles.settingIcon}>{icon}</Text>
    <Text style={[styles.settingLabel, { color: C.text }]}>{label}</Text>
    <View style={styles.settingRight}>
      {isSwitch ? (
        <Switch value={switchValue} onValueChange={onToggle} trackColor={{ true: '#C9A84C' }} />
      ) : (
        <>
          {value && <Text style={[styles.settingValue, { color: C.textTertiary }]}>{value}</Text>}
          <Text style={[styles.settingArrow, { color: C.textTertiary }]}>›</Text>
        </>
      )}
    </View>
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { theme, user, toggleTheme, logout } = useAppStore();
  const C = Colors[theme];

  const handleLogout = () => {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkmak istediğinizden emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await auth().signOut();
          logout();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: C.background }]}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Profile Card */}
      <View style={[styles.profileCard, { paddingTop: insets.top + 20, backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <View style={[styles.avatar, { backgroundColor: C.goldLight }]}>
          <Text style={styles.avatarText}>
            {user?.display_name?.[0]?.toUpperCase() || '📚'}
          </Text>
        </View>
        <Text style={[styles.name, { color: C.text }]}>{user?.display_name || 'Kullanıcı'}</Text>
        <Text style={[styles.email, { color: C.textSecondary }]}>{user?.email}</Text>

        <View style={[styles.planBadge, {
          backgroundColor: user?.plan === 'premium' ? '#C9A84C20' : C.surfaceSecondary,
          borderColor: user?.plan === 'premium' ? '#C9A84C' : C.border,
        }]}>
          <Text style={[styles.planBadgeText, {
            color: user?.plan === 'premium' ? '#C9A84C' : C.textSecondary,
          }]}>
            {user?.plan === 'premium' ? '⭐ Premium' : '🆓 Ücretsiz Plan'}
          </Text>
        </View>

        {user?.plan === 'free' && (
          <TouchableOpacity style={styles.upgradeBtn}>
            <Text style={styles.upgradeBtnText}>✨ Premium'a Geç</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Settings */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: C.textSecondary }]}>GÖRÜNÜM</Text>
        <View style={[styles.settingCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow
            icon={theme === 'dark' ? '🌙' : '☀️'}
            label="Koyu Tema"
            isSwitch
            switchValue={theme === 'dark'}
            onToggle={toggleTheme}
            C={C}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: C.textSecondary }]}>OKUMA HEDEFLERİ</Text>
        <View style={[styles.settingCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow icon="📚" label="Yıllık Kitap Hedefi" value={`${user?.reading_goal_yearly || 12} kitap`} onPress={() => {}} C={C} />
          <SettingRow icon="📄" label="Haftalık Sayfa Hedefi" value={`${user?.reading_goal_weekly_pages || 50} sayfa`} onPress={() => {}} C={C} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: C.textSecondary }]}>BİLDİRİMLER</Text>
        <View style={[styles.settingCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow icon="🔔" label="Bildirimler" isSwitch switchValue={true} onToggle={() => {}} C={C} />
          <SettingRow icon="⏰" label="Günlük Hatırlatıcı" value="21:00" onPress={() => {}} C={C} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: C.textSecondary }]}>HESAP</Text>
        <View style={[styles.settingCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow icon="🔐" label="Gizlilik Politikası" onPress={() => {}} C={C} />
          <SettingRow icon="📋" label="Kullanım Şartları" onPress={() => {}} C={C} />
          <SettingRow icon="💌" label="Geri Bildirim Gönder" onPress={() => {}} C={C} />
          <SettingRow icon="⭐" label="Uygulamayı Değerlendir" onPress={() => {}} C={C} />
        </View>
      </View>

      <View style={[styles.section, { marginBottom: 20 }]}>
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: '#FF4444' + '15', borderColor: '#FF4444' + '40' }]}
          onPress={handleLogout}
        >
          <Text style={[styles.logoutBtnText, { color: '#FF4444' }]}>🚪 Çıkış Yap</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.version, { color: C.textTertiary }]}>BookMind v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  profileCard: { alignItems: 'center', paddingBottom: Spacing['2xl'], borderBottomWidth: 1 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 36, fontWeight: '700' },
  name: { fontSize: Typography.sizes.xl, fontWeight: Typography.weights.bold },
  email: { fontSize: Typography.sizes.sm, marginTop: 4 },
  planBadge: { marginTop: 12, paddingHorizontal: 16, paddingVertical: 6, borderRadius: BorderRadius.full, borderWidth: 1 },
  planBadgeText: { fontSize: Typography.sizes.sm, fontWeight: Typography.weights.semibold },
  upgradeBtn: { marginTop: 12, backgroundColor: '#C9A84C', paddingHorizontal: 24, paddingVertical: 10, borderRadius: BorderRadius.full },
  upgradeBtnText: { color: '#fff', fontWeight: Typography.weights.bold },
  section: { paddingHorizontal: Spacing.xl, marginTop: Spacing.xl },
  sectionTitle: { fontSize: 11, fontWeight: Typography.weights.semibold, letterSpacing: 1, marginBottom: 8 },
  settingCard: { borderRadius: BorderRadius.xl, borderWidth: 1, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1 },
  settingIcon: { fontSize: 20, width: 32 },
  settingLabel: { flex: 1, fontSize: Typography.sizes.md },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settingValue: { fontSize: Typography.sizes.sm },
  settingArrow: { fontSize: 20 },
  logoutBtn: { borderRadius: BorderRadius.xl, borderWidth: 1, paddingVertical: 16, alignItems: 'center' },
  logoutBtnText: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold },
  version: { textAlign: 'center', fontSize: Typography.sizes.xs, marginBottom: 20 },
});
