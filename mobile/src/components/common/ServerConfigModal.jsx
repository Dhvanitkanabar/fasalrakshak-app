import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import { API_CONFIG, LIVE_TUNNEL_URL, LOCAL_WIFI_URL, getCandidateUrls } from '../../constants/config';
import {
  apiClient,
  checkServerHealth,
  saveCustomApiUrl,
  resetApiUrlToDefault,
  findWorkingServer,
} from '../../services/api';

export const ServerConfigModal = ({ visible, onClose, onSaved }) => {
  const [url, setUrl] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isAutoDetecting, setIsAutoDetecting] = useState(false);

  useEffect(() => {
    if (visible) {
      setUrl(apiClient.defaults.baseURL || API_CONFIG.BASE_URL);
      setTestResult(null);
      setSaveSuccess(false);
    }
  }, [visible]);

  const handleTest = async (testUrl) => {
    const targetUrl = (testUrl || url).trim().replace(/\/+$/, '');
    if (!targetUrl) return;

    setIsTesting(true);
    setTestResult(null);
    setSaveSuccess(false);

    try {
      const res = await checkServerHealth(targetUrl);
      if (res.ok) {
        setTestResult({
          ok: true,
          latency: res.latency,
          message: `Connected successfully (${res.latency}ms latency).`,
        });
      } else {
        setTestResult({
          ok: false,
          latency: res.latency,
          message: `Connection failed: ${res.error}`,
        });
      }
    } catch (err) {
      setTestResult({
        ok: false,
        message: err.message || 'Connection test failed',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleAutoDetect = async () => {
    setIsAutoDetecting(true);
    setTestResult(null);
    setSaveSuccess(false);

    try {
      const res = await findWorkingServer();
      if (res.ok && res.url) {
        setUrl(res.url);
        setTestResult({
          ok: true,
          latency: res.latency || 50,
          message: `Auto-detected live server: ${res.url}`,
        });
        setSaveSuccess(true);
        setTimeout(() => {
          if (onSaved) onSaved(res.url);
          if (onClose) onClose();
        }, 1000);
      } else {
        setTestResult({
          ok: false,
          message: 'No live servers responded. Check Wi-Fi or restart cloudflared.',
        });
      }
    } catch (err) {
      setTestResult({
        ok: false,
        message: 'Auto-detect error: ' + (err.message || 'Unknown'),
      });
    } finally {
      setIsAutoDetecting(false);
    }
  };

  const handleSave = async () => {
    const targetUrl = url.trim().replace(/\/+$/, '');
    if (!targetUrl) return;

    await saveCustomApiUrl(targetUrl);
    setSaveSuccess(true);
    setTimeout(() => {
      if (onSaved) onSaved(targetUrl);
      if (onClose) onClose();
    }, 600);
  };

  const handleReset = async () => {
    const defaultUrl = await resetApiUrlToDefault();
    setUrl(defaultUrl);
    setTestResult(null);
    setSaveSuccess(false);
  };

  const candidatePresets = [
    { label: '🌐 Cloudflare Tunnel', url: LIVE_TUNNEL_URL },
    { label: '📶 Home Wi-Fi LAN', url: LOCAL_WIFI_URL },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <TouchableOpacity
          style={styles.backdropDismiss}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.card}>
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <View style={styles.iconCircle}>
                  <Ionicons name="server-outline" size={20} color={COLORS.primary} />
                </View>
                <View style={styles.headerTextGroup}>
                  <Text style={styles.title}>Server Connection</Text>
                  <Text style={styles.subtitle}>Wi-Fi & API Diagnostics</Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close" size={20} color={COLORS.secondaryText} />
              </TouchableOpacity>
            </View>

            <View style={styles.guideBox}>
              <Ionicons name="wifi-outline" size={16} color={COLORS.primary} style={styles.guideIcon} />
              <Text style={styles.guideText}>
                Ensure phone and PC are on the same Wi-Fi, or connect through the live Cloudflare tunnel.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.autoDetectBtn}
              onPress={handleAutoDetect}
              disabled={isAutoDetecting || isTesting}
              activeOpacity={0.8}
            >
              {isAutoDetecting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="flash-outline" size={18} color="#FFFFFF" />
              )}
              <Text style={styles.autoDetectText}>
                {isAutoDetecting ? 'Testing All Servers...' : '⚡ Auto-Detect & Connect'}
              </Text>
            </TouchableOpacity>

            <View style={styles.presetsSection}>
              <Text style={styles.presetsLabel}>Quick Presets:</Text>
              <View style={styles.presetsRow}>
                {candidatePresets.map((p, idx) => (
                  <TouchableOpacity
                    key={String(idx)}
                    style={[styles.presetChip, url === p.url && styles.presetChipActive]}
                    onPress={() => {
                      setUrl(p.url);
                      handleTest(p.url);
                    }}
                  >
                    <Text style={[styles.presetChipText, url === p.url && styles.presetChipTextActive]}>
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Backend Server URL</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="link-outline" size={18} color={COLORS.secondaryText} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={url}
                  onChangeText={setUrl}
                  placeholder="http://192.168.1.88:5000"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                />
              </View>
            </View>

            {isTesting && (
              <View style={styles.statusRow}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.testingText}>Testing connection to backend...</Text>
              </View>
            )}

            {testResult && !isTesting && (
              <View
                style={[
                  styles.resultCard,
                  testResult.ok ? styles.resultSuccess : styles.resultError,
                ]}
              >
                <Ionicons
                  name={testResult.ok ? 'checkmark-circle' : 'alert-circle'}
                  size={18}
                  color={testResult.ok ? '#15803D' : COLORS.error}
                />
                <Text
                  style={[
                    styles.resultText,
                    testResult.ok ? styles.resultTextSuccess : styles.resultTextError,
                  ]}
                >
                  {testResult.message}
                </Text>
              </View>
            )}

            {saveSuccess && (
              <View style={[styles.resultCard, styles.resultSuccess]}>
                <Ionicons name="checkmark-done" size={18} color="#15803D" />
                <Text style={[styles.resultText, styles.resultTextSuccess]}>
                  Saved! Server URL updated.
                </Text>
              </View>
            )}

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.testBtn}
                onPress={() => handleTest(url)}
                disabled={isTesting || isAutoDetecting}
                activeOpacity={0.7}
              >
                <Text style={styles.testBtnText}>Test URL</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSave}
                disabled={isTesting || isAutoDetecting}
                activeOpacity={0.7}
              >
                <Text style={styles.saveBtnText}>Save & Apply</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.resetBtn}
              onPress={handleReset}
              activeOpacity={0.7}
            >
              <Text style={styles.resetBtnText}>Reset to Live Tunnel</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  backdropDismiss: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    width: '100%',
    maxWidth: 390,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  headerTextGroup: {
    justifyContent: 'center',
  },
  title: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  subtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  closeBtn: {
    padding: 4,
  },
  guideBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0FDF4',
    padding: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#DCFCE7',
    marginBottom: SPACING.md,
  },
  guideIcon: {
    marginRight: 6,
    marginTop: 1,
  },
  guideText: {
    flex: 1,
    fontSize: 11.5,
    color: '#166534',
    lineHeight: 16,
  },
  autoDetectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    gap: 8,
  },
  autoDetectText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  presetsSection: {
    marginBottom: SPACING.sm,
  },
  presetsLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondaryText,
    marginBottom: 6,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  presetChipActive: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  presetChipText: {
    fontSize: 11,
    color: COLORS.primaryText,
    fontWeight: '500',
  },
  presetChipTextActive: {
    color: '#15803D',
    fontWeight: '700',
  },
  inputSection: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  inputLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primaryText,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    fontSize: FONT_SIZES.sm,
    color: COLORS.primaryText,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.xs,
    gap: 6,
  },
  testingText: {
    fontSize: 11.5,
    color: COLORS.secondaryText,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.md,
    marginVertical: SPACING.xs,
    gap: 8,
  },
  resultSuccess: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  resultError: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  resultText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 16,
  },
  resultTextSuccess: {
    color: '#15803D',
    fontWeight: '600',
  },
  resultTextError: {
    color: COLORS.error,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  testBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  testBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  resetBtn: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  resetBtnText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    textDecorationLine: 'underline',
  },
});

export default ServerConfigModal;
