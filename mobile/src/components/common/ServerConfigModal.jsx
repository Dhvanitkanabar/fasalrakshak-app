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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import { API_CONFIG } from '../../constants/config';
import {
  apiClient,
  checkServerHealth,
  saveCustomApiUrl,
  resetApiUrlToDefault,
} from '../../services/api';

export const ServerConfigModal = ({ visible, onClose, onSaved }) => {
  const [url, setUrl] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); 
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (visible) {
      setUrl(apiClient.defaults.baseURL || API_CONFIG.BASE_URL);
      setTestResult(null);
      setSaveSuccess(false);
    }
  }, [visible]);

  const handleTest = async () => {
    const targetUrl = url.trim().replace(/\/+$/, '');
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
          message: `Server connected successfully (${res.latency}ms latency).`,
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
              Phone must be connected to Wi-Fi <Text style={styles.guideBold}>ASHISH-4GNET 2</Text> (same as PC). Ensure Wi-Fi is enabled.
            </Text>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Backend Server URL</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="link-outline" size={18} color={COLORS.secondaryText} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={url}
                onChangeText={setUrl}
                placeholder="http://192.168.29.238:5000"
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
              onPress={handleTest}
              disabled={isTesting}
              activeOpacity={0.7}
            >
              <Text style={styles.testBtnText}>Test Connection</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              disabled={isTesting}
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
            <Text style={styles.resetBtnText}>Reset to Default (192.168.29.238:5000)</Text>
          </TouchableOpacity>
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
    maxWidth: 380,
    backgroundColor: COLORS.surface,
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
    marginRight: 10,
  },
  headerTextGroup: {
    justifyContent: 'center',
  },
  title: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  guideBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#DCFCE7',
    marginBottom: SPACING.md,
  },
  guideIcon: {
    marginRight: 8,
  },
  guideText: {
    flex: 1,
    fontSize: 12,
    color: '#166534',
    lineHeight: 16,
  },
  guideBold: {
    fontWeight: '700',
  },
  inputSection: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#FAFCFA',
    paddingHorizontal: 10,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 42,
    fontSize: 13,
    color: COLORS.text,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingVertical: 4,
  },
  testingText: {
    marginLeft: 8,
    fontSize: 12,
    color: COLORS.secondaryText,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  resultSuccess: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  resultError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  resultText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 12,
    lineHeight: 16,
  },
  resultTextSuccess: {
    color: '#15803D',
    fontWeight: '600',
  },
  resultTextError: {
    color: COLORS.error,
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  testBtn: {
    flex: 1,
    height: 42,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  testBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  saveBtn: {
    flex: 1,
    height: 42,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  resetBtn: {
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 4,
  },
  resetBtnText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    textDecorationLine: 'underline',
  },
});

export default ServerConfigModal;
