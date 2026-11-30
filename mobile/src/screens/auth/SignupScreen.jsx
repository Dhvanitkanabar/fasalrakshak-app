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

export const SignupScreen = ({ navigation }) => {
  const router = useRouter();
  const { signup } = useAuth();
  const { t, language } = useLanguage();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [gender, setGender] = useState('male');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [taluka, setTaluka] = useState('');
  const [pincode, setPincode] = useState('');
  const [stateName, setStateName] = useState('Gujarat');
  const [landSize, setLandSize] = useState('');

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showServerModal, setShowServerModal] = useState(false);

  const genderOptions = [
    { label: t('genderMale'), value: 'male', icon: 'man-outline' },
    { label: t('genderFemale'), value: 'female', icon: 'woman-outline' },
    { label: t('genderOther'), value: 'other', icon: 'person-outline' },
  ];

  const validate = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = t('fullNameRequired');
    }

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

    if (pin !== confirmPin) {
      newErrors.confirmPin = t('pinMatchError');
    }

    if (!village.trim()) {
      newErrors.village = t('villageRequired');
    }

    if (!district.trim()) {
      newErrors.district = t('districtRequired');
    }

    const cleanPincode = pincode.trim();
    if (cleanPincode && !/^\d{6}$/.test(cleanPincode)) {
      newErrors.pincode = t('pincodeInvalid') || 'Postal PIN code must be 6 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    setServerError('');
    if (!validate()) return;

    try {
      setIsLoading(true);
      const cleanPincode = pincode ? pincode.trim() : '';
      await signup({
        name: name.trim(),
        mobile: mobile.trim(),
        pin: pin.trim(),
        gender,
        village: village.trim(),
        district: district.trim(),
        taluka: taluka ? taluka.trim() : undefined,
        pincode: cleanPincode || undefined,
        state: stateName.trim() || 'Gujarat',
        landSize: landSize ? landSize.trim() : undefined,
      });
      
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please check details.');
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
        
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.circularBackBtn}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else if (navigation && navigation.goBack) {
                navigation.goBack();
              } else {
                router.replace('/(auth)/login');
              }
            }}
            activeOpacity={0.7}
            accessibilityLabel={t('back')}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.primaryText} />
          </TouchableOpacity>

          <View style={styles.navCenter}>
            <Text style={styles.navBarTitle}>{t('registrationTitle')}</Text>
          </View>

          <View style={styles.navActions}>
            <TouchableOpacity
              style={styles.serverIconBtn}
              onPress={() => setShowServerModal(true)}
              activeOpacity={0.7}
              accessibilityLabel="Server connection settings"
            >
              <Ionicons name="server-outline" size={18} color={COLORS.primary} />
            </TouchableOpacity>
            <LanguageSelector />
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          
          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoEmoji}>👨‍🌾</Text>
            </View>
            <Text style={styles.title}>{t('registrationTitle')}</Text>
            <Text style={styles.subtitle}>{t('registrationSubtitle')}</Text>
            <Text style={styles.desc}>{t('registrationDesc')}</Text>
          </View>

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

          <Card style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconBadge, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="person" size={16} color={COLORS.primary} />
              </View>
              <Text style={styles.sectionTitle}>{t('sectionPersonal')}</Text>
            </View>

            <Input
              label={t('fullName')}
              required
              placeholder={t('fullNamePlaceholder')}
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) setErrors({ ...errors, name: null });
              }}
              autoCapitalize="words"
              leftIcon={<Ionicons name="person-outline" size={20} color={COLORS.primary} />}
              error={errors.name}
            />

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
              helperText={t('mobileUsed')}
            />

            <View style={styles.genderSection}>
              <Text style={styles.fieldLabel}>
                {t('gender')} <Text style={styles.requiredAsterisk}>*</Text>
              </Text>
              <View style={styles.chipsRow}>
                {genderOptions.map((opt) => {
                  const selected = gender === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.genderChip, selected && styles.genderChipSelected]}
                      onPress={() => setGender(opt.value)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={opt.icon}
                        size={17}
                        color={selected ? COLORS.white : COLORS.secondaryText}
                      />
                      <Text
                        style={[
                          styles.genderChipText,
                          selected && styles.genderChipTextSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </Card>

          <Card style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconBadge, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="location" size={16} color="#2563EB" />
              </View>
              <Text style={styles.sectionTitle}>{t('sectionLocation')}</Text>
            </View>

            <Input
              label={t('village')}
              required
              placeholder={t('villagePlaceholder')}
              value={village}
              onChangeText={(text) => {
                setVillage(text);
                if (errors.village) setErrors({ ...errors, village: null });
              }}
              autoCapitalize="words"
              leftIcon={<Ionicons name="home-outline" size={20} color={COLORS.primary} />}
              error={errors.village}
            />

            <Input
              label={t('district')}
              required
              placeholder={t('districtPlaceholder')}
              value={district}
              onChangeText={(text) => {
                setDistrict(text);
                if (errors.district) setErrors({ ...errors, district: null });
              }}
              autoCapitalize="words"
              leftIcon={<Ionicons name="map-outline" size={20} color={COLORS.primary} />}
              error={errors.district}
            />

            <Input
              label={t('taluka')}
              placeholder={t('talukaPlaceholder')}
              value={taluka}
              onChangeText={setTaluka}
              autoCapitalize="words"
              leftIcon={<Ionicons name="navigate-outline" size={20} color={COLORS.primary} />}
            />

            <Input
              label={t('state')}
              placeholder="Gujarat"
              value={stateName}
              onChangeText={setStateName}
              autoCapitalize="words"
              leftIcon={<Ionicons name="location-outline" size={20} color={COLORS.primary} />}
            />

            <Input
              label={t('pincode')}
              placeholder={t('pincodePlaceholder')}
              value={pincode}
              onChangeText={(text) => setPincode(text.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              maxLength={6}
              leftIcon={<Ionicons name="pin-outline" size={20} color={COLORS.primary} />}
            />

            <Input
              label={t('landSize')}
              placeholder={t('landSizePlaceholder')}
              value={landSize}
              onChangeText={(text) => setLandSize(text.replace(/[^0-9.]/g, ''))}
              keyboardType="decimal-pad"
              leftIcon={<Ionicons name="leaf-outline" size={20} color={COLORS.primary} />}
            />
          </Card>

          <Card style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconBadge, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="lock-closed" size={16} color="#D97706" />
              </View>
              <Text style={styles.sectionTitle}>{t('sectionSecurity')}</Text>
            </View>

            <Input
              label={t('createPin')}
              required
              placeholder={t('createPinPlaceholder')}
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
              helperText={t('createPinHelper')}
            />

            <Input
              label={t('confirmPin')}
              required
              placeholder={t('confirmPinPlaceholder')}
              value={confirmPin}
              onChangeText={(text) => {
                setConfirmPin(text.replace(/[^0-9]/g, ''));
                if (errors.confirmPin) setErrors({ ...errors, confirmPin: null });
              }}
              isPassword
              keyboardType="number-pad"
              maxLength={4}
              leftIcon={<Ionicons name="shield-checkmark-outline" size={20} color={COLORS.primary} />}
              error={errors.confirmPin}
            />
          </Card>

          <Button
            title={t('registerActionBtn')}
            onPress={handleSignup}
            loading={isLoading}
            variant="primary"
            style={styles.submitButton}
            icon={<Ionicons name="checkmark-circle-outline" size={20} color={COLORS.white} />}
          />

          <View style={styles.footerRow}>
            <Text style={styles.footerPrompt}>{t('alreadyHaveAccount')} </Text>
            <TouchableOpacity
              onPress={() => router.push('/(auth)/login')}
              activeOpacity={0.7}
            >
              <Text style={styles.loginLink}>{t('loginLink')}</Text>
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
    backgroundColor: '#F8FAF8',
  },
  keyboardView: {
    flex: 1,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  circularBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
  },
  navBarTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.darkGreen,
  },
  navActions: {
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
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 44,
  },
  header: {
    alignItems: 'center',
    marginBottom: 22,
    paddingHorizontal: SPACING.sm,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#86EFAC',
    marginBottom: 10,
  },
  logoEmoji: {
    fontSize: 28,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 3,
  },
  desc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  serverErrorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.errorBg,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: 18,
    gap: 8,
  },
  serverErrorBody: {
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
  sectionCard: {
    padding: 18,
    marginBottom: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8EDEA',
    shadowColor: COLORS.primaryDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.darkGreen,
    letterSpacing: 0.2,
  },
  genderSection: {
    marginVertical: 6,
  },
  fieldLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginBottom: 8,
  },
  requiredAsterisk: {
    color: COLORS.error,
  },
  chipsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  genderChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  genderChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  genderChipText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  genderChipTextSelected: {
    color: COLORS.white,
  },
  submitButton: {
    marginTop: SPACING.sm,
    height: 52,
    borderRadius: 14,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  footerPrompt: {
    color: COLORS.secondaryText,
    fontSize: FONT_SIZES.sm,
  },
  loginLink: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: FONT_SIZES.sm,
  },
});

export default SignupScreen;
