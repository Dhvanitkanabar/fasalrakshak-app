import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, LogBox } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { LanguageProvider } from '../src/contexts/LanguageContext';
import { StoreProvider } from '../src/contexts/StoreContext';
import ErrorBoundary from '../src/components/common/ErrorBoundary';
import { COLORS, FONT_SIZES, SPACING } from '../src/constants/theme';

LogBox.ignoreLogs([
  "The action 'CLOSE_DRAWER' was not handled by any navigator",
  "InteractionManager has been removed",
]);

export const unstable_settings = {
  anchor: '(drawer)',
};

function RootLayoutNav() {
  const { isLoading, isAuthenticated } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(drawer)/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoEmoji}>🌾</Text>
        </View>
        <Text style={styles.title}>KisanDost</Text>
        <Text style={styles.subtitleHindi}>किसान दोस्त</Text>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={styles.spinner}
        />
        <Text style={styles.loadingText}>Restoring Farmer Session...</Text>
        <Text style={styles.loadingTextHindi}>सत्र पुनर्स्थापित किया जा रहा है...</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <ThemeProvider value={DefaultTheme}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(drawer)" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen
              name="modal"
              options={{
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen name="+not-found" options={{ title: 'Not Found' }} />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <StoreProvider>
            <RootLayoutNav />
          </StoreProvider>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  logoBadge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#86EFAC',
    marginBottom: SPACING.md,
  },
  logoEmoji: {
    fontSize: 50,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: 0.5,
  },
  subtitleHindi: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 2,
  },
  spinner: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  loadingText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  loadingTextHindi: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
});
