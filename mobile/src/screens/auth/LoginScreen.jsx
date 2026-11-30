import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../constants/theme';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import LanguageSelector from '../../components/common/LanguageSelector';
import ServerConfigModal from '../../components/common/ServerConfigModal';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

export const LoginScreen = ({ navigation }) => {
  const router = useRouter();
  const { login } = useAuth();
  const { t, language } = useLanguage();

  const [mobile, setMobile] = useState('');
  const [pin, setPin] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showServerModal, setShowServerModal] = useState(false);

  const validate = () => {
    const newErrors = {};

    const cleanMobile = mobile.trim();
    if (!cleanMobile) {
      newErrors.mobile = t('mobileRequired');
    } else if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      newErrors.mobile = t('mobileInvalid');
    }

    const cleanPin = pin.trim();
    if (!cleanPin) {
      newErrors.pin = t('pinRequired');
    } else if (!/^\d{4}$/.test(cleanPin)) {
      newErrors.pin = t('pinInvalid');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    setServerError('');
    if (!validate()) return;

    try {
      setIsLoading(true);
      await login(mobile.trim(), pin.trim());
      
    } catch (err) {
      setServerError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else if (navigation && navigation.goBack) {
                  navigation.goBack();
                }
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.primaryText} />
            </TouchableOpacity>
            <View style={styles.topActions}>
              <TouchableOpacity
                style={styles.serverIconBtn}
                onPress={() => setShowServerModal(true)}
                activeOpacity={0.7}
                accessibilityLabel="Server connection settings"
              >
                <Ionicons name="server-outline" size={20} color={COLORS.primary} />
              </TouchableOpacity>
              <LanguageSelector />
            </View>
          </View>

          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoEmoji}>🌾</Text>
            </View>
            <Text style={styles.title}>{t('farmerLogin')}</Text>
            <Text style={styles.subtitleHindi}>{t('farmerLoginSubtitle')}</Text>
            <Text style={styles.desc}>{t('loginDesc')}</Text>
          </View>

          <Card style={styles.formCard}>
            
            {serverError ? (
              <View style={styles.serverErrorBanner}>
                <Ionicons name="alert-circle" size={18} color={COLORS.error} />
                <View style={styles.serverErrorBody}>
                  <Text style={styles.serverErrorText}>{serverError}</Text>
                  <TouchableOpacity
                    style={styles.serverConfigPrompt}
                    onPress={() => setShowServerModal(true)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="flash-outline" size={13} color={COLORS.primary} />
                    <Text style={styles.serverConfigPromptText}>
                      Auto-Detect or Change Server Connection →
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            <Input
              label={t('mobileNumber')}
              required
              placeholder={t('mobilePlaceholder')}
              value={mobile}
              onChangeText={(text) => {
                setMobile(text.replace(/[^0-9]/g, ''));
                if (errors.mobile) setErrors({ ...errors, mobile: null });
              }}
              keyboardType="phone-pad"
              maxLength={10}
              leftIcon={<Ionicons name="call-outline" size={20} color={COLORS.primary} />}
              error={errors.mobile}
              helperText={language === 'gu' ? '10 અંકનો નોંધાયેલ ફોન નંબર' : language === 'hi' ? '10 अंकों का पंजीकृत फोन नंबर' : '10-digit registered Indian phone number'}
            />

            <Input
              label={t('pin')}
              required
              placeholder={t('pinPlaceholder')}
              value={pin}
              onChangeText={(text) => {
                setPin(text.replace(/[^0-9]/g, ''));
                if (errors.pin) setErrors({ ...errors, pin: null });
              }}
              isPassword
              keyboardType="number-pad"
              maxLength={4}
              leftIcon={<Ionicons name="lock-closed-outline" size={20} color={COLORS.primary} />}
              error={errors.pin}
              helperText={language === 'gu' ? 'તમારો ગુપ્ત 4-અંકનો PIN' : language === 'hi' ? 'आपका गुप्त 4-अंकों का पिन' : 'Your secret 4-digit security PIN'}
            />

            <Button
              title={t('signInBtn')}
              onPress={handleLogin}
              loading={isLoading}
              style={styles.submitButton}
            />
          </Card>

          <View style={styles.footerRow}>
            <Text style={styles.footerPrompt}>{t('noAccount')} </Text>
            <TouchableOpacity
              onPress={() => router.push('/(auth)/signup')}
              activeOpacity={0.7}
            >
              <Text style={styles.signupLink}>{t('registerHere')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ServerConfigModal
        visible={showServerModal}
        onClose={() => setShowServerModal(false)}
        onSaved={() => setServerError('')}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  serverIconBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: SPACING.xs,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#86EFAC',
    marginBottom: 12,
  },
  logoEmoji: {
    fontSize: 34,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  subtitleHindi: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 3,
  },
  desc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
    paddingHorizontal: SPACING.md,
  },
  formCard: {
    padding: 22,
    marginVertical: 16,
  },
  serverErrorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.errorBg,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: SPACING.md,
  },
  serverErrorBody: {
    marginLeft: 8,
    flex: 1,
  },
  serverErrorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    lineHeight: 16,
  },
  serverConfigPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  serverConfigPromptText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  submitButton: {
    marginTop: SPACING.md,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  footerPrompt: {
    color: COLORS.secondaryText,
    fontSize: FONT_SIZES.sm,
  },
  signupLink: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: FONT_SIZES.sm,
  },
});

export default LoginScreen;
