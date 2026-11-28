import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { communicationService } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

export const VoiceAssistantScreen = ({ navigation }) => {
  const { t, language } = useLanguage();
  const [voiceLang, setVoiceLang] = useState(language || 'gu');
  const [session, setSession] = useState(null);
  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceConfig, setVoiceConfig] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    communicationService
      .getProvidersStatus()
      .then((res) => setVoiceConfig(res?.providers?.voice || null))
      .catch(() => {});
  }, []);

  const handleStartSession = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await communicationService.startVoiceSession({
        language: voiceLang,
        direction: 'INBOUND',
      });
      setSession(res?.session || null);
      if (res?.voiceConfig) setVoiceConfig(res.voiceConfig);
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err?.message || '');
    } finally {
      setLoading(false);
    }
  };

  const handleEndSession = async () => {
    if (!session?._id) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await communicationService.endVoiceSession(session._id);
      setSession(res?.session || null);
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Could not close session cleanly.');
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  const sendTurn = async ({ query = '', dtmfDigit = '' }) => {
    if (!session?._id || session.status === 'ENDED') return;
    if (!query.trim() && !dtmfDigit) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await communicationService.sendVoiceTurn(session._id, {
        query: query.trim(),
        dtmfDigit,
        inputType: dtmfDigit ? 'dtmf' : 'text',
        language: voiceLang,
      });
      if (res?.session) {
        setSession(res.session);
      }
      if (!dtmfDigit) setQueryText('');
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err?.message || '');
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    { dtmf: '1', labelKey: 'voicePromptMandi', icon: 'trending-up-outline' },
    { dtmf: '2', labelKey: 'voicePromptWeather', icon: 'partly-sunny-outline' },
    { dtmf: '4', labelKey: 'voicePromptStorage', icon: 'cube-outline' },
    { dtmf: '5', labelKey: 'voicePromptSchemes', icon: 'document-text-outline' },
  ];

  const isSessionActive = session && session.status !== 'ENDED' && session.status !== 'COMPLETED';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primaryText} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{t('voiceAssistantTitle')}</Text>
          <Text style={styles.headerSubtitle}>{t('voiceAssistantSubtitle')}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Card style={styles.safetyCard}>
          <View style={styles.safetyHeader}>
            <Ionicons name="shield-checkmark" size={18} color="#065F46" />
            <Text style={styles.safetyText}>{t('voiceSafetyDisclaimer')}</Text>
          </View>
          <Text style={styles.providerNoteText}>
            {t('voiceProviderNote')}
            {voiceConfig ? ` (${voiceConfig.provider} / ${voiceConfig.modeLabel})` : ''}
          </Text>
        </Card>

        <View style={styles.langRow}>
          {[
            { code: 'gu', label: 'ગુજરાતી (gu-IN)' },
            { code: 'hi', label: 'हिन्दी (hi-IN)' },
            { code: 'en', label: 'English (en-IN)' },
          ].map((item) => {
            const active = voiceLang === item.code;
            return (
              <TouchableOpacity
                key={item.code}
                style={[styles.langPill, active && styles.langPillActive]}
                onPress={() => setVoiceLang(item.code)}
              >
                <Text style={[styles.langPillText, active && styles.langPillTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Card style={styles.sessionCard}>
          <View style={styles.sessionTop}>
            <Ionicons
              name={isSessionActive ? 'call' : 'mic-circle-outline'}
              size={24}
              color={isSessionActive ? COLORS.primary : COLORS.secondaryText}
            />
            <Text style={styles.sessionBannerText}>
              {isSessionActive ? `${t('voiceActiveBanner')} • ${session.localeTag}` : t('voiceInactiveBanner')}
            </Text>
          </View>

          {!isSessionActive ? (
            <Button
              title={t('voiceStartSessionBtn')}
              onPress={handleStartSession}
              loading={loading}
              style={{ backgroundColor: COLORS.primary }}
            />
          ) : (
            <Button
              title={t('voiceEndSessionBtn')}
              onPress={handleEndSession}
              variant="outline"
            />
          )}
        </Card>

        {Boolean(errorMsg) && (
          <View style={styles.errBox}>
            <Text style={styles.errText}>{errorMsg}</Text>
          </View>
        )}

        {isSessionActive && (
          <>
            <Text style={styles.sectionLabel}>{t('voiceQuickPromptsLabel')}</Text>
            <View style={styles.quickGrid}>
              {quickPrompts.map((qp) => (
                <TouchableOpacity
                  key={qp.dtmf}
                  style={styles.quickBtn}
                  onPress={() => sendTurn({ dtmfDigit: qp.dtmf, query: t(qp.labelKey) })}
                  disabled={loading}
                >
                  <Ionicons name={qp.icon} size={18} color={COLORS.darkGreen} />
                  <Text style={styles.quickBtnText}>{t(qp.labelKey)}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.inputRow}>
              <TextInput
                style={styles.textInput}
                value={queryText}
                onChangeText={setQueryText}
                placeholder={t('voiceAskPlaceholder')}
                placeholderTextColor={COLORS.secondaryText}
                editable={!loading}
              />
              <TouchableOpacity
                style={styles.sendBtn}
                onPress={() => sendTurn({ query: queryText })}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <Text style={styles.sendBtnText}>{t('voiceSendBtn')}</Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}

        {Array.isArray(session?.turns) &&
          session.turns.map((turn, index) => {
            const isAssistant = turn.speaker === 'assistant';
            return (
              <Card
                key={`${index}-${turn.intent}`}
                style={[styles.turnCard, isAssistant ? styles.assistantTurn : styles.farmerTurn]}
              >
                <Text style={styles.turnSpeaker}>
                  {isAssistant ? t('voiceSpeakOutLabel') : 'Farmer'}
                </Text>
                <Text style={styles.turnText}>
                  {isAssistant ? turn.responseText : turn.query}
                </Text>
                {Boolean(turn.uncertaintyNotice) && (
                  <Text style={styles.uncertaintyText}>{turn.uncertaintyNotice}</Text>
                )}
                {isAssistant && Boolean(turn.escalationScreen) && turn.escalationScreen !== 'VoiceAssistant' && (
                  <TouchableOpacity
                    style={styles.escalateBtn}
                    onPress={() => {
                      try {
                        navigation.navigate(turn.escalationScreen);
                      } catch (_e) {}
                    }}
                  >
                    <Text style={styles.escalateBtnText}>{t('openRelevantModule')}</Text>
                    <Ionicons name="arrow-forward" size={14} color={COLORS.darkGreen} />
                  </TouchableOpacity>
                )}
              </Card>
            );
          })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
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
    gap: 10,
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.secondaryText,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
  },
  safetyCard: {
    padding: SPACING.md,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: SPACING.sm,
  },
  safetyHeader: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  safetyText: {
    flex: 1,
    fontSize: 11,
    color: '#065F46',
    lineHeight: 16,
    fontWeight: '600',
  },
  providerNoteText: {
    fontSize: 11,
    color: '#047857',
    marginTop: 6,
  },
  langRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  langPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  langPillActive: {
    backgroundColor: COLORS.darkGreen,
    borderColor: COLORS.darkGreen,
  },
  langPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  langPillTextActive: {
    color: COLORS.white,
  },
  sessionCard: {
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: 10,
  },
  sessionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sessionBannerText: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  errBox: {
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  errText: {
    color: '#991B1B',
    fontSize: 12,
  },
  sectionLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.darkGreen,
    marginBottom: 6,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  quickBtn: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickBtnText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  textInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: FONT_SIZES.xs,
  },
  turnCard: {
    padding: SPACING.md,
    marginBottom: SPACING.xs,
  },
  assistantTurn: {
    backgroundColor: COLORS.white,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  farmerTurn: {
    backgroundColor: '#F8FAFC',
  },
  turnSpeaker: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.darkGreen,
    marginBottom: 4,
  },
  turnText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    lineHeight: 19,
  },
  uncertaintyText: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 6,
    fontStyle: 'italic',
  },
  escalateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
  escalateBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
});

export default VoiceAssistantScreen;
