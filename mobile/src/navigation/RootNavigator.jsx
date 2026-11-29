import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

export const RootNavigator = () => {
  const { isLoading, isAuthenticated } = useAuth();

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
    <NavigationContainer>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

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

export default RootNavigator;
