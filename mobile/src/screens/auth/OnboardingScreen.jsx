import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../constants/theme';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import LanguageSelector from '../../components/common/LanguageSelector';
import { useLanguage } from '../../contexts/LanguageContext';

export const OnboardingScreen = ({ navigation }) => {
  const { t, language } = useLanguage();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        
        <View style={styles.topBar}>
          <View style={{ flex: 1 }} />
          <LanguageSelector />
        </View>

        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoEmoji}>🌾</Text>
          </View>
          <Text style={styles.brandTitle}>
            {language === 'gu' ? 'કિસાન દોસ્ત' : language === 'hi' ? 'किसान दोस्त' : 'KisanDost'}
          </Text>
          <Text style={styles.brandSubtitleHindi}>{t('appSubtitle')}</Text>
          <Text style={styles.tagline}>{t('tagline')}</Text>
        </View>

        <View style={styles.featureList}>
          <Card style={styles.featureCard}>
            <View style={[styles.iconCircle, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="scan-outline" size={20} color={COLORS.primary} />
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>{t('cardScanTitle')}</Text>
              <Text style={styles.featureDesc} numberOfLines={2}>
                {t('cardScanDesc')}
              </Text>
            </View>
          </Card>

          <Card style={styles.featureCard}>
            <View style={[styles.iconCircle, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="partly-sunny-outline" size={20} color="#2563EB" />
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>{t('cardWeatherTitle')}</Text>
              <Text style={styles.featureDesc} numberOfLines={2}>
                {t('cardWeatherDesc')}
              </Text>
            </View>
          </Card>

          <Card style={styles.featureCard}>
            <View style={[styles.iconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="flask-outline" size={20} color="#D97706" />
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>{t('cardSoilTitle')}</Text>
              <Text style={styles.featureDesc} numberOfLines={2}>
                {t('cardSoilDesc')}
              </Text>
            </View>
          </Card>
        </View>

        <View style={styles.actionContainer}>
          <Button
            title={t('loginBtn')}
            onPress={() => navigation.navigate('Login')}
            variant="primary"
            style={styles.actionButton}
          />
          <Button
            title={t('registerBtn')}
            onPress={() => navigation.navigate('Signup')}
            variant="outline"
            style={styles.actionButton}
          />

          <Text style={styles.mottoText}>{t('motto')}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.md,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    height: 38,
    marginBottom: 2,
  },
  header: {
    alignItems: 'center',
    marginBottom: 4,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#86EFAC',
    marginBottom: 4,
  },
  logoEmoji: {
    fontSize: 32,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: 0.5,
  },
  brandSubtitleHindi: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 1,
  },
  tagline: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
    textAlign: 'center',
  },
  featureList: {
    marginVertical: 4,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginVertical: 4,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  featureDesc: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
    lineHeight: 15,
  },
  actionContainer: {
    marginTop: 4,
  },
  actionButton: {
    height: 48,
    marginVertical: 4,
  },
  mottoText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '600',
  },
});

export default OnboardingScreen;
