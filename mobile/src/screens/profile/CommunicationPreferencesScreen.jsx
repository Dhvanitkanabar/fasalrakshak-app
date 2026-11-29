import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { communicationService } from '../../services/api';

export const CommunicationPreferencesScreen = ({ navigation }) => {
  const { user, updateCommunication } = useAuth();
  const { t, language } = useLanguage();

  const userComm = user?.communication || {};
  const userChannels = userComm?.channels || {};

  const [primaryChannel, setPrimaryChannel] = useState(userComm?.preferredPrimaryChannel || 'push');
  const [deviceType, setDeviceType] = useState(userComm?.deviceType || user?.deviceType || 'smartphone');

  const [pushEnabled, setPushEnabled] = useState(userChannels?.push?.enabled ?? true);
  const [whatsappConsent, setWhatsappConsent] = useState(userChannels?.whatsapp?.consented ?? false);
  const [smsConsent, setSmsConsent] = useState(userChannels?.sms?.consented ?? false);
  const [voiceConsent, setVoiceConsent] = useState(userChannels?.voice?.consented ?? false);

  const [weatherAlerts, setWeatherAlerts] = useState(userComm?.alertCategories?.weatherAlerts ?? true);
  const [pestAlerts, setPestAlerts] = useState(userComm?.alertCategories?.pestDiseaseAlerts ?? true);
  const [mandiAlerts, setMandiAlerts] = useState(userComm?.alertCategories?.mandiPriceAlerts ?? false);
  const [schemeAlerts, setSchemeAlerts] = useState(userComm?.alertCategories?.govtSchemesAlerts ?? false);
  const [storageAlerts, setStorageAlerts] = useState(true);
  const [inputAlerts, setInputAlerts] = useState(true);

  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [mobileVerified, setMobileVerified] = useState(false);
  const [whatsappVerified, setWhatsappVerified] = useState(false);
  const [securityPin, setSecurityPin] = useState('');
  const [verifyingTarget, setVerifyingTarget] = useState('');
  const [smsFallbackEligible, setSmsFallbackEligible] = useState(false);
  const [emergencyOverride, setEmergencyOverride] = useState(true);
  const [maxDailyNonCritical, setMaxDailyNonCritical] = useState(6);
  const [activeConsents, setActiveConsents] = useState([]);
  const [mobileMasked, setMobileMasked] = useState(user?.mobile || '');

  const [quietHoursEnabled, setQuietHoursEnabled] = useState(userComm?.quietHours?.enabled ?? false);
  const [quietStart, setQuietStart] = useState(userComm?.quietHours?.start || '21:00');
  const [quietEnd, setQuietEnd] = useState(userComm?.quietHours?.end || '07:00');

  const [isLoadingPrefs, setIsLoadingPrefs] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState('');

  const syncFromBackend = useCallback(async () => {
    try {
      const res = await communicationService.getPreferences();
      const pref = res?.preferences;
      const grants = Array.isArray(res?.activeConsents) ? res.activeConsents : [];
      setActiveConsents(grants);
      if (res?.kisan?.mobileMasked) setMobileMasked(res.kisan.mobileMasked);

      if (pref) {
        setPrimaryChannel(pref.preferredPrimaryChannel || 'push');
        setPushEnabled(pref.channelPreferences?.push?.enabled ?? true);
        setWhatsappNumber(pref.whatsappNumber || '');
        setMobileVerified(Boolean(pref.mobileVerified));
        setWhatsappVerified(Boolean(pref.whatsappNumberVerified));
        setSmsFallbackEligible(Boolean(pref.smsFallbackEligible));
        setEmergencyOverride(Boolean(pref.emergencyCommunication?.criticalWeatherOverride ?? true));
        setMaxDailyNonCritical(Number(pref.frequencyControls?.maxDailyNonCritical ?? 6));
        setWeatherAlerts(pref.alertCategories?.weatherAlerts ?? true);
        setPestAlerts(pref.alertCategories?.pestDiseaseAlerts ?? true);
        setMandiAlerts(pref.alertCategories?.mandiPriceAlerts ?? false);
        setSchemeAlerts(pref.alertCategories?.govtSchemesAlerts ?? false);
        setStorageAlerts(pref.alertCategories?.storageAlerts ?? true);
        setInputAlerts(pref.alertCategories?.inputVerificationAlerts ?? true);
        setQuietHoursEnabled(Boolean(pref.quietHours?.enabled));
        setQuietStart(pref.quietHours?.start || '21:00');
        setQuietEnd(pref.quietHours?.end || '07:00');

        setWhatsappConsent(grants.some((c) => c.channel === 'whatsapp' && c.isActive));
        setSmsConsent(grants.some((c) => c.channel === 'sms' && c.isActive));
        setVoiceConsent(grants.some((c) => c.channel === 'voice' && c.isActive));
      }
    } catch (_err) {
      
    } finally {
      setIsLoadingPrefs(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      syncFromBackend();
    }, [syncFromBackend])
  );

  const handleVerifyNumber = async (targetType) => {
    if (!/^\d{4}$/.test(securityPin.trim())) {
      Alert.alert(t('unverifiedBadge'), t('enterOtpPlaceholder'));
      return;
    }
    setVerifyingTarget(targetType);
    try {
      await communicationService.verifyContactNumber({
        targetType,
        phoneNumber: targetType === 'whatsapp' ? whatsappNumber : undefined,
        pin: securityPin.trim(),
      });
      setSecurityPin('');
      await syncFromBackend();
      setSaveSuccessMessage(t('verifiedBadge'));
      setTimeout(() => setSaveSuccessMessage(''), 3500);
    } catch (err) {
      Alert.alert('Verification Error', err?.response?.data?.message || err.message);
    } finally {
      setVerifyingTarget('');
    }
  };

  const handleConsentSwitch = async (channel, wantEnable) => {
    try {
      if (wantEnable) {
        await communicationService.grantConsent({
          channel,
          purpose: 'agricultural_advisory',
          consentSource: 'mobile_preferences_screen',
        });
      } else {
        const matching = activeConsents.filter((c) => c.channel === channel && c.isActive);
        for (const item of matching) {
          await communicationService.revokeConsent(item._id, 'farmer_toggled_off');
        }
      }
      await syncFromBackend();
      setSaveSuccessMessage(t('savedCommPrefs'));
      setTimeout(() => setSaveSuccessMessage(''), 3500);
    } catch (err) {
      Alert.alert(
        t('unverifiedBadge'),
        err?.response?.data?.message || err.message
      );
      await syncFromBackend();
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccessMessage('');

    try {
      const legacyPayload = {
        preferredPrimaryChannel: primaryChannel,
        deviceType,
        alertCategories: {
          weatherAlerts,
          pestDiseaseAlerts: pestAlerts,
          mandiPriceAlerts: mandiAlerts,
          govtSchemesAlerts: schemeAlerts,
        },
        quietHours: {
          enabled: quietHoursEnabled,
          start: quietStart,
          end: quietEnd,
        },
        channels: {
          push: {
            enabled: pushEnabled,
            consentSource: 'mobile_preferences_screen',
          },
          whatsapp: {
            enabled: whatsappConsent,
            consented: whatsappConsent,
            consentSource: whatsappConsent ? 'mobile_preferences_screen_optin' : '',
          },
          sms: {
            enabled: smsConsent,
            consented: smsConsent,
            consentSource: smsConsent ? 'mobile_preferences_screen_optin' : '',
          },
          voice: {
            enabled: voiceConsent,
            consented: voiceConsent,
            consentSource: voiceConsent ? 'mobile_preferences_screen_optin' : '',
          },
        },
        consentSource: 'mobile_preferences_screen',
      };

      await updateCommunication(legacyPayload);

      await communicationService.updatePreferences({
        preferredLanguage: language,
        preferredPrimaryChannel: primaryChannel,
        whatsappNumber: whatsappNumber.trim(),
        alertCategories: {
          weatherAlerts,
          pestDiseaseAlerts: pestAlerts,
          mandiPriceAlerts: mandiAlerts,
          govtSchemesAlerts: schemeAlerts,
          storageAlerts,
          inputVerificationAlerts: inputAlerts,
        },
        quietHours: {
          enabled: quietHoursEnabled,
          start: quietStart,
          end: quietEnd,
        },
        smsFallbackEligible,
        emergencyCommunication: {
          criticalWeatherOverride: emergencyOverride,
          criticalCropOutbreakOverride: emergencyOverride,
          criticalStorageHazardOverride: emergencyOverride,
        },
        frequencyControls: {
          maxDailyNonCritical,
        },
        channelPreferences: {
          push: { enabled: pushEnabled },
          sms: { fallbackEnabled: smsFallbackEligible },
        },
      });

      await syncFromBackend();
      setSaveSuccessMessage(t('savedCommPrefs'));
      setTimeout(() => setSaveSuccessMessage(''), 4000);
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || err.message || 'Failed to save communication preferences');
    } finally {
      setIsSaving(false);
    }
  };

  const channelOptions = [
    { id: 'push', label: t('channelPush'), icon: 'notifications-outline' },
    { id: 'whatsapp', label: t('channelWhatsApp'), icon: 'logo-whatsapp' },
    { id: 'sms', label: t('channelSms'), icon: 'chatbox-ellipses-outline' },
    { id: 'voice', label: t('channelVoice'), icon: 'call-outline' },
  ];

  const deviceOptions = [
    { id: 'smartphone', label: t('deviceSmartphone'), icon: 'phone-portrait-outline' },
    { id: 'basic_phone', label: t('deviceBasicPhone'), icon: 'keypad-outline' },
    { id: 'shared_phone', label: t('deviceSharedPhone'), icon: 'people-outline' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primaryDark} />
        </TouchableOpacity>
        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>{t('commSettingsTitle')}</Text>
          <Text style={styles.headerSubtitle}>{t('commSettingsSubtitle')}</Text>
        </View>
        <TouchableOpacity
          style={styles.historyBtn}
          onPress={() => navigation.navigate('CommunicationHistory')}
        >
          <Ionicons name="time-outline" size={20} color={COLORS.primaryDark} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoadingPrefs && (
          <View style={styles.loaderInline}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        )}

        {saveSuccessMessage ? (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={20} color="#059669" />
            <Text style={styles.successBannerText}>{saveSuccessMessage}</Text>
          </View>
        ) : null}

        <Card style={styles.privacyCard}>
          <View style={styles.privacyHeader}>
            <Ionicons name="shield-checkmark" size={22} color="#059669" />
            <Text style={styles.privacyTitle}>{t('privacyConsentHeading')}</Text>
          </View>
          <Text style={styles.privacyDesc}>{t('consentNotice')}</Text>
          <Text style={[styles.privacyDesc, { marginTop: 4, fontWeight: '700' }]}>
            {t('revokeImmediatelyNote')}
          </Text>
        </Card>

        <Text style={styles.sectionHeading}>{t('contactVerificationHeading')}</Text>
        <Card style={styles.card}>
          <View style={styles.verifyRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.verifyLabel}>{t('mobileNumberLabel')}</Text>
              <Text style={styles.verifyNumber}>{mobileMasked || '-'}</Text>
            </View>
            <View style={[styles.statusBadge, mobileVerified ? styles.statusActive : styles.statusInactive]}>
              <Text style={[styles.statusBadgeText, mobileVerified ? styles.statusActiveText : styles.statusInactiveText]}>
                {mobileVerified ? t('verifiedBadge') : t('unverifiedBadge')}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.verifyLabel}>{t('whatsappNumberLabel')}</Text>
          <View style={styles.waInputRow}>
            <TextInput
              style={styles.textInput}
              value={whatsappNumber}
              onChangeText={setWhatsappNumber}
              placeholder="98XXXXXXXX"
              keyboardType="phone-pad"
              maxLength={10}
            />
            <View style={[styles.statusBadge, whatsappVerified ? styles.statusActive : styles.statusInactive]}>
              <Text style={[styles.statusBadgeText, whatsappVerified ? styles.statusActiveText : styles.statusInactiveText]}>
                {whatsappVerified ? t('verifiedBadge') : t('unverifiedBadge')}
              </Text>
            </View>
          </View>

          <View style={styles.pinRow}>
            <TextInput
              style={styles.pinInput}
              value={securityPin}
              onChangeText={setSecurityPin}
              placeholder={t('enterOtpPlaceholder')}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
            />
            <TouchableOpacity
              style={styles.verifyActionBtn}
              onPress={() => handleVerifyNumber('mobile')}
              disabled={Boolean(verifyingTarget)}
            >
              <Text style={styles.verifyActionText}>
                {verifyingTarget === 'mobile' ? '...' : t('requestOtpBtn')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.verifyActionBtn, { backgroundColor: '#15803D' }]}
              onPress={() => handleVerifyNumber('whatsapp')}
              disabled={Boolean(verifyingTarget)}
            >
              <Text style={styles.verifyActionText}>
                {verifyingTarget === 'whatsapp' ? '...' : t('confirmOtpBtn')}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.consentHelper}>{t('verificationPendingHint')}</Text>
        </Card>

        <Text style={styles.sectionHeading}>{t('primaryChannel')}</Text>
        <Card style={styles.card}>
          {channelOptions.map((opt) => {
            const isSelected = primaryChannel === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[styles.radioRow, isSelected && styles.radioRowSelected]}
                onPress={() => setPrimaryChannel(opt.id)}
                activeOpacity={0.7}
              >
                <View style={styles.rowLeft}>
                  <View style={[styles.iconBox, isSelected && styles.iconBoxSelected]}>
                    <Ionicons
                      name={opt.icon}
                      size={18}
                      color={isSelected ? COLORS.primaryDark : COLORS.secondaryText}
                    />
                  </View>
                  <Text style={[styles.channelLabel, isSelected && styles.channelLabelSelected]}>
                    {opt.label}
                  </Text>
                </View>
                <Ionicons
                  name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={isSelected ? COLORS.primary : '#CBD5E1'}
                />
              </TouchableOpacity>
            );
          })}
        </Card>

        <Text style={styles.sectionHeading}>{t('privacyConsentHeading')}</Text>
        <Card style={styles.card}>
          
          <View style={styles.consentItem}>
            <View style={styles.consentInfo}>
              <View style={styles.consentTitleRow}>
                <Ionicons name="notifications" size={16} color={COLORS.primary} />
                <Text style={styles.consentName}>{t('channelPush')}</Text>
              </View>
              <Text style={styles.consentHelper}>{t('osPushNote')}</Text>
              <View style={styles.badgeRow}>
                <View style={[styles.statusBadge, pushEnabled ? styles.statusActive : styles.statusInactive]}>
                  <Text style={[styles.statusBadgeText, pushEnabled ? styles.statusActiveText : styles.statusInactiveText]}>
                    {pushEnabled ? t('consentGranted') : t('consentWithdrawn')}
                  </Text>
                </View>
              </View>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={setPushEnabled}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={pushEnabled ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.consentItem}>
            <View style={styles.consentInfo}>
              <View style={styles.consentTitleRow}>
                <Ionicons name="logo-whatsapp" size={16} color="#25D366" />
                <Text style={styles.consentName}>{t('channelWhatsApp')}</Text>
              </View>
              <View style={styles.badgeRow}>
                <View style={[styles.statusBadge, whatsappConsent ? styles.statusActive : styles.statusInactive]}>
                  <Text style={[styles.statusBadgeText, whatsappConsent ? styles.statusActiveText : styles.statusInactiveText]}>
                    {whatsappConsent ? t('consentGranted') : t('consentWithdrawn')}
                  </Text>
                </View>
              </View>
            </View>
            <Switch
              value={whatsappConsent}
              onValueChange={(val) => {
                setWhatsappConsent(val);
                handleConsentSwitch('whatsapp', val);
              }}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={whatsappConsent ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.consentItem}>
            <View style={styles.consentInfo}>
              <View style={styles.consentTitleRow}>
                <Ionicons name="chatbox-ellipses" size={16} color="#0284C7" />
                <Text style={styles.consentName}>{t('channelSms')}</Text>
              </View>
              <View style={styles.badgeRow}>
                <View style={[styles.statusBadge, smsConsent ? styles.statusActive : styles.statusInactive]}>
                  <Text style={[styles.statusBadgeText, smsConsent ? styles.statusActiveText : styles.statusInactiveText]}>
                    {smsConsent ? t('consentGranted') : t('consentWithdrawn')}
                  </Text>
                </View>
              </View>
            </View>
            <Switch
              value={smsConsent}
              onValueChange={(val) => {
                setSmsConsent(val);
                handleConsentSwitch('sms', val);
              }}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={smsConsent ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.consentItem}>
            <View style={styles.consentInfo}>
              <View style={styles.consentTitleRow}>
                <Ionicons name="call" size={16} color="#D97706" />
                <Text style={styles.consentName}>{t('channelVoice')}</Text>
              </View>
              <View style={styles.badgeRow}>
                <View style={[styles.statusBadge, voiceConsent ? styles.statusActive : styles.statusInactive]}>
                  <Text style={[styles.statusBadgeText, voiceConsent ? styles.statusActiveText : styles.statusInactiveText]}>
                    {voiceConsent ? t('consentGranted') : t('consentWithdrawn')}
                  </Text>
                </View>
              </View>
            </View>
            <Switch
              value={voiceConsent}
              onValueChange={(val) => {
                setVoiceConsent(val);
                handleConsentSwitch('voice', val);
              }}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={voiceConsent ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.categoryRow}>
            <View style={styles.catLeft}>
              <Ionicons name="swap-horizontal-outline" size={18} color="#0284C7" />
              <View style={{ flex: 1 }}>
                <Text style={styles.catTitle}>{t('smsFallbackLabel')}</Text>
                <Text style={styles.catSubtitle}>{t('smsFallbackDesc')}</Text>
              </View>
            </View>
            <Switch
              value={smsFallbackEligible}
              onValueChange={setSmsFallbackEligible}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={smsFallbackEligible ? COLORS.primary : '#F8FAFC'}
            />
          </View>
        </Card>

        <Text style={styles.sectionHeading}>{t('alertCategoriesTitle')}</Text>
        <Card style={styles.card}>
          <View style={styles.categoryRow}>
            <View style={styles.catLeft}>
              <Ionicons name="rainy-outline" size={18} color="#0284C7" />
              <View style={{ flex: 1 }}>
                <Text style={styles.catTitle}>{t('catWeatherAlerts')}</Text>
              </View>
            </View>
            <Switch
              value={weatherAlerts}
              onValueChange={setWeatherAlerts}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={weatherAlerts ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.categoryRow}>
            <View style={styles.catLeft}>
              <Ionicons name="bug-outline" size={18} color="#DC2626" />
              <View style={{ flex: 1 }}>
                <Text style={styles.catTitle}>{t('catPestAlerts')}</Text>
              </View>
            </View>
            <Switch
              value={pestAlerts}
              onValueChange={setPestAlerts}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={pestAlerts ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.categoryRow}>
            <View style={styles.catLeft}>
              <Ionicons name="trending-up-outline" size={18} color="#059669" />
              <View style={{ flex: 1 }}>
                <Text style={styles.catTitle}>{t('catMandiAlerts')}</Text>
              </View>
            </View>
            <Switch
              value={mandiAlerts}
              onValueChange={setMandiAlerts}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={mandiAlerts ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.categoryRow}>
            <View style={styles.catLeft}>
              <Ionicons name="document-text-outline" size={18} color="#7C3AED" />
              <View style={{ flex: 1 }}>
                <Text style={styles.catTitle}>{t('catSchemeAlerts')}</Text>
              </View>
            </View>
            <Switch
              value={schemeAlerts}
              onValueChange={setSchemeAlerts}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={schemeAlerts ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.categoryRow}>
            <View style={styles.catLeft}>
              <Ionicons name="cube-outline" size={18} color="#D97706" />
              <View style={{ flex: 1 }}>
                <Text style={styles.catTitle}>{t('catStorageAlerts')}</Text>
              </View>
            </View>
            <Switch
              value={storageAlerts}
              onValueChange={setStorageAlerts}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={storageAlerts ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.categoryRow}>
            <View style={styles.catLeft}>
              <Ionicons name="qr-code-outline" size={18} color="#0D9488" />
              <View style={{ flex: 1 }}>
                <Text style={styles.catTitle}>{t('catInputAlerts')}</Text>
              </View>
            </View>
            <Switch
              value={inputAlerts}
              onValueChange={setInputAlerts}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={inputAlerts ? COLORS.primary : '#F8FAFC'}
            />
          </View>
        </Card>

        <Text style={styles.sectionHeading}>{t('deviceType')}</Text>
        <Card style={styles.card}>
          {deviceOptions.map((dev) => {
            const isSelected = deviceType === dev.id;
            return (
              <TouchableOpacity
                key={dev.id}
                style={[styles.radioRow, isSelected && styles.radioRowSelected]}
                onPress={() => setDeviceType(dev.id)}
                activeOpacity={0.7}
              >
                <View style={styles.rowLeft}>
                  <View style={[styles.iconBox, isSelected && styles.iconBoxSelected]}>
                    <Ionicons
                      name={dev.icon}
                      size={18}
                      color={isSelected ? COLORS.primaryDark : COLORS.secondaryText}
                    />
                  </View>
                  <Text style={[styles.channelLabel, isSelected && styles.channelLabelSelected]}>
                    {dev.label}
                  </Text>
                </View>
                <Ionicons
                  name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={isSelected ? COLORS.primary : '#CBD5E1'}
                />
              </TouchableOpacity>
            );
          })}
        </Card>

        <Text style={styles.sectionHeading}>{t('quietHoursTitle')}</Text>
        <Card style={styles.card}>
          <View style={styles.categoryRow}>
            <View style={styles.catLeft}>
              <Ionicons name="moon-outline" size={18} color="#6366F1" />
              <View style={{ flex: 1 }}>
                <Text style={styles.catTitle}>{t('enableQuietHours')}</Text>
                <Text style={styles.catSubtitle}>{t('quietHoursDesc')}</Text>
              </View>
            </View>
            <Switch
              value={quietHoursEnabled}
              onValueChange={setQuietHoursEnabled}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={quietHoursEnabled ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          {quietHoursEnabled ? (
            <View style={styles.quietTimeBoxes}>
              <View style={styles.quietTimeCol}>
                <Text style={styles.quietLabel}>{t('quietHoursStart')}</Text>
                <View style={styles.timePill}>
                  <Ionicons name="time-outline" size={14} color={COLORS.secondaryText} />
                  <Text style={styles.timeValue}>{quietStart}</Text>
                </View>
              </View>
              <Ionicons name="arrow-forward" size={16} color="#94A3B8" style={{ marginTop: 18 }} />
              <View style={styles.quietTimeCol}>
                <Text style={styles.quietLabel}>{t('quietHoursEnd')}</Text>
                <View style={styles.timePill}>
                  <Ionicons name="sunny-outline" size={14} color={COLORS.secondaryText} />
                  <Text style={styles.timeValue}>{quietEnd}</Text>
                </View>
              </View>
            </View>
          ) : null}

          <View style={styles.divider} />

          <View style={styles.categoryRow}>
            <View style={styles.catLeft}>
              <Ionicons name="warning-outline" size={18} color="#DC2626" />
              <View style={{ flex: 1 }}>
                <Text style={styles.catTitle}>{t('emergencyOverrideLabel')}</Text>
                <Text style={styles.catSubtitle}>{t('emergencyOverrideDesc')}</Text>
              </View>
            </View>
            <Switch
              value={emergencyOverride}
              onValueChange={setEmergencyOverride}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={emergencyOverride ? COLORS.primary : '#F8FAFC'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.capRow}>
            <Text style={[styles.catTitle, { flex: 1 }]}>{t('frequencyCapLabel')}</Text>
            <View style={styles.stepper}>
              <TouchableOpacity
                style={styles.stepBtn}
                onPress={() => setMaxDailyNonCritical((v) => Math.max(1, v - 1))}
              >
                <Text style={styles.stepBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.stepVal}>{maxDailyNonCritical}</Text>
              <TouchableOpacity
                style={styles.stepBtn}
                onPress={() => setMaxDailyNonCritical((v) => Math.min(20, v + 1))}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>

        <View style={styles.btnRow}>
          <Button
            title={t('saveChanges')}
            onPress={handleSave}
            loading={isSaving}
            icon={<Ionicons name="checkmark-done" size={18} color={COLORS.white} />}
            style={styles.saveBtn}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOWS.small,
  },
  backBtn: {
    padding: 4,
    marginRight: SPACING.sm,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  historyBtn: {
    padding: 8,
    backgroundColor: '#F0FDF4',
    borderRadius: 18,
  },
  loaderInline: {
    paddingVertical: 6,
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: 60,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    padding: 12,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    gap: 8,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  successBannerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
    flex: 1,
  },
  privacyCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  privacyTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: '#065F46',
  },
  privacyDesc: {
    fontSize: 11,
    color: '#047857',
    lineHeight: 16,
  },
  sectionHeading: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.darkGreen,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
    paddingHorizontal: 2,
    letterSpacing: 0.2,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 4,
  },
  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  verifyLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondaryText,
    marginBottom: 2,
  },
  verifyNumber: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  waInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    marginBottom: 8,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    backgroundColor: '#F8FAFC',
  },
  pinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  pinInput: {
    width: 110,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 11,
    color: COLORS.primaryText,
    backgroundColor: '#F8FAFC',
  },
  verifyActionBtn: {
    flex: 1,
    backgroundColor: COLORS.darkGreen,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  verifyActionText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.md,
  },
  radioRowSelected: {
    backgroundColor: '#F0FDF4',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: {
    backgroundColor: '#DCFCE7',
  },
  channelLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  channelLabelSelected: {
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  consentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  consentInfo: {
    flex: 1,
    paddingRight: 10,
  },
  consentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  consentName: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  consentHelper: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  statusActive: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  statusInactive: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  statusActiveText: {
    color: '#059669',
  },
  statusInactiveText: {
    color: '#64748B',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 6,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 8,
  },
  catTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  catSubtitle: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  quietTimeBoxes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  quietTimeCol: {
    alignItems: 'center',
  },
  quietLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.secondaryText,
    marginBottom: 4,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  timeValue: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  capRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  stepVal: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.darkGreen,
    minWidth: 20,
    textAlign: 'center',
  },
  btnRow: {
    marginTop: SPACING.xl,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
  },
});

export default CommunicationPreferencesScreen;
