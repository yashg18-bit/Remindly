import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AddResourceScreen } from './src/screens/AddResourceScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ResourcesScreen } from './src/screens/ResourcesScreen';
import { colors, spacing } from './src/theme';

type Tab = 'resources' | 'add' | 'profile';

function MainApp() {
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState<Tab>('resources');

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {tab === 'resources' ? 'Resources' : tab === 'add' ? 'Add Resource' : 'Profile'}
        </Text>
      </View>

      <View style={styles.body}>
        {tab === 'resources' && <ResourcesScreen />}
        {tab === 'add' && (
          <AddResourceScreen onCreated={() => setTab('resources')} />
        )}
        {tab === 'profile' && <ProfileScreen />}
      </View>

      <View style={styles.tabBar}>
        {(
          [
            ['resources', 'Resources'],
            ['add', 'Add'],
            ['profile', 'Profile'],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <TouchableOpacity
            key={key}
            style={styles.tabItem}
            onPress={() => setTab(key)}
          >
            <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <MainApp />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  body: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  tabItem: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: '500',
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});
