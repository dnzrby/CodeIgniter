import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { useAppStore } from '../store';
import { Colors } from '../theme';

// Screens
import HomeScreen from '../screens/home/HomeScreen';
import LibraryScreen from '../screens/library/LibraryScreen';
import AddBookScreen from '../screens/book/AddBookScreen';
import BookDetailScreen from '../screens/book/BookDetailScreen';
import ChatScreen from '../screens/book/ChatScreen';
import StatsScreen from '../screens/stats/StatsScreen';
import YearlySummaryScreen from '../screens/stats/YearlySummaryScreen';
import FavoriteQuotesScreen from '../screens/book/FavoriteQuotesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';

export type RootStackParams = {
  Main: undefined;
  BookDetail: { bookId: string };
  AddBook: { bookId?: string };
  Chat: { bookId: string; sessionId?: string };
  YearlySummary: { year: number };
  FavoriteQuotes: undefined;
  Login: undefined;
  Register: undefined;
  Onboarding: undefined;
};

export type TabParams = {
  Home: undefined;
  Library: undefined;
  Stats: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParams>();
const Tab = createBottomTabNavigator<TabParams>();

const TabIcon = ({ name, focused, color }: { name: string; focused: boolean; color: string }) => {
  const icons: Record<string, string> = {
    Home: '🏠',
    Library: '📚',
    Stats: '📊',
    Profile: '👤',
  };
  return (
    <View style={styles.tabIcon}>
      <Text style={[styles.tabIconEmoji, { opacity: focused ? 1 : 0.5 }]}>{icons[name]}</Text>
      {focused && <View style={[styles.tabDot, { backgroundColor: color }]} />}
    </View>
  );
};

const MainTabs = () => {
  const theme = useAppStore((s) => s.theme);
  const C = Colors[theme];

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: C.surface,
          borderTopColor: C.border,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 70,
        },
        tabBarActiveTintColor: C.gold,
        tabBarInactiveTintColor: C.textTertiary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500', marginTop: 2 },
        tabBarIcon: ({ focused, color }) => (
          <TabIcon name={route.name} focused={focused} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Ana Sayfa' }} />
      <Tab.Screen name="Library" component={LibraryScreen} options={{ tabBarLabel: 'Kütüphane' }} />
      <Tab.Screen name="Stats" component={StatsScreen} options={{ tabBarLabel: 'İstatistik' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profil' }} />
    </Tab.Navigator>
  );
};

export const Navigation = () => {
  const { theme, user, isOnboarded } = useAppStore();
  const C = Colors[theme];

  const navTheme = theme === 'dark'
    ? { ...DarkTheme, colors: { ...DarkTheme.colors, background: C.background, card: C.surface } }
    : { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.background, card: C.surface } };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isOnboarded ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : !user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="BookDetail"
              component={BookDetailScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen
              name="AddBook"
              component={AddBookScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              options={{ animation: 'slide_from_right' }}
            />
            <Stack.Screen name="YearlySummary" component={YearlySummaryScreen} />
            <Stack.Screen name="FavoriteQuotes" component={FavoriteQuotesScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabIcon: { alignItems: 'center', justifyContent: 'center' },
  tabIconEmoji: { fontSize: 22 },
  tabDot: { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
});
