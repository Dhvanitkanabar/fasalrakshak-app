import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useLanguage } from '../../contexts/LanguageContext';
import { diseaseService } from '../../services/diseaseService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const DiseaseResultScreen = ({ route, navigation }) => {
  const { result, imageUri } = route?.params || {};
  const { t } = useLanguage();

  const [activeImageView, setActiveImageView] = useState('original'); 
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  if (!result) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={54} color={COLORS.error} />
          <Text style={styles.errorTitle}>No Diagnosis Data Available</Text>
          <Text style={styles.errorDesc}>Please capture or select a leaf photo to analyze.</Text>
          <Button
            title={t('tabScan')}
            onPress={() => navigation.navigate('MainTabs', { screen: 'Scan' })}
            style={{ marginTop: SPACING.md }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const isHealthy =
    result.healthStatus?.toLowerCase() === 'healthy' ||
    result.disease?.toLowerCase().includes('healthy');

  const getSeverityStyle = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return { bg: '#FEE2E2', text: '#991B1B', border: '#EF4444' };
      case 'high':
        return { bg: '#FFEDD5', text: '#C2410C', border: '#FDBA74' };
      case 'medium':
        return { bg: '#FEF3C7', text: '#D97706', border: '#FCD34D' };
      case 'low':
      default:
        return { bg: '#DCFCE7', text: '#16A34A', border: '#86EFAC' };
    }
  };

  const severityStyle = getSeverityStyle(result.severity);
  const confidence = result.confidence || 95;
  const hasHeatmap = Boolean(result.heatmap);

  const handleSaveDiagnosis = async () => {
    if (isSaved || isSaving) return;

    try {
      setIsSaving(true);
      setSaveError('');
      await diseaseService.saveScanHistory(result, imageUri);
      setIsSaved(true);
      Alert.alert(
        '🌾 ' + t('savedToHistory'),
        'Your crop diagnosis has been recorded into your farm history archive.',
        [{ text: 'OK' }]
      );
    } catch (err) {
      console.warn('Failed to save diagnosis:', err);
      setSaveError('Could not sync to cloud right now. Your result remains accessible.');
      Alert.alert('Notice', 'Cloud history sync failed. Your diagnosis is still active on this screen.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.primaryText} />
          </TouchableOpacity>

          <Text style={styles.navTitle}>{t('diagnosisReport')}</Text>

          <TouchableOpacity
            style={[styles.saveBadgeBtn, isSaved && styles.savedBadgeBtn]}
            onPress={handleSaveDiagnosis}
            activeOpacity={0.7}
            disabled={isSaved || isSaving}
          >
            <Ionicons
              name={isSaved ? 'checkmark-circle' : 'bookmark-outline'}
              size={16}
              color={isSaved ? '#15803D' : COLORS.primary}
            />
            <Text style={[styles.saveBadgeText, isSaved && styles.savedBadgeText]}>
              {isSaved ? 'Archived' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.imageCard}>
          {activeImageView === 'heatmap' && result.heatmap ? (
            <Image source={{ uri: result.heatmap }} style={styles.mainImage} resizeMode="cover" />
          ) : imageUri && !imageUri.includes('res.cloudinary.com/fasal') ? (
            <Image source={{ uri: imageUri }} style={styles.mainImage} resizeMode="cover" />
          ) : (
            <View style={styles.noImagePlaceholder}>
              <Ionicons name="leaf-outline" size={44} color="#A7F3D0" />
              <Text style={styles.noImageText}>Leaf image stored locally only</Text>
            </View>
          )}

          {hasHeatmap && (
            <View style={styles.imageToggleBar}>
              <TouchableOpacity
                style={[
                  styles.imageToggleBtn,
                  activeImageView === 'original' && styles.imageToggleBtnActive,
                ]}
                onPress={() => setActiveImageView('original')}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.imageToggleText,
                    activeImageView === 'original' && styles.imageToggleTextActive,
                  ]}
                >
                  Original Leaf Photo
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.imageToggleBtn,
                  activeImageView === 'heatmap' && styles.imageToggleBtnActive,
                ]}
                onPress={() => setActiveImageView('heatmap')}
                activeOpacity={0.7}
              >
                <Ionicons name="sparkles" size={12} color="#86EFAC" style={{ marginRight: 4 }} />
                <Text
                  style={[
                    styles.imageToggleText,
                    activeImageView === 'heatmap' && styles.imageToggleTextActive,
                  ]}
                >
                  AI Grad-CAM
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.floatingAiBadge}>
            <View style={styles.activeDot} />
            <Text style={styles.aiBadgeText}>
              {result.modelVersion || 'MobileNet v3 Agri'}
            </Text>
          </View>
        </View>

        <Card style={styles.diagnosisCard}>
          <View style={styles.cardTopRow}>
            <View style={styles.cropBadge}>
              <Text style={styles.cropBadgeText}>{result.crop || 'Crop Leaf'}</Text>
            </View>

            <View
              style={[
                styles.severityBadge,
                { backgroundColor: severityStyle.bg, borderColor: severityStyle.border },
              ]}
            >
              <Text style={[styles.severityBadgeText, { color: severityStyle.text }]}>
                {isHealthy ? 'Healthy Plant' : `${result.severity || 'Medium'} Severity`}
              </Text>
            </View>
          </View>

          <Text style={styles.diseaseHeadline}>{result.disease}</Text>

          <View style={styles.confidenceSection}>
            <View style={styles.confidenceHeader}>
              <View style={styles.confidenceLabelGroup}>
                <Ionicons name="sparkles" size={14} color={COLORS.primary} />
                <Text style={styles.confidenceLabel}>AI Match Confidence</Text>
              </View>
              <Text style={styles.confidenceValue}>{confidence}%</Text>
            </View>

            <View style={styles.meterTrack}>
              <View
                style={[
                  styles.meterFill,
                  {
                    width: `${Math.min(confidence, 100)}%`,
                    backgroundColor: isHealthy ? '#16A34A' : COLORS.primary,
                  },
                ]}
              />
            </View>
          </View>
        </Card>

        {result.symptoms && result.symptoms.length > 0 && (
          <Card style={styles.infoCard}>
            <View style={styles.infoCardHeader}>
              <Ionicons name="eye-outline" size={18} color={COLORS.primary} />
              <Text style={styles.infoCardTitle}>Diagnostic Symptoms / रोग के लक्षण</Text>
            </View>
            {result.symptoms.map((symptom, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{symptom}</Text>
              </View>
            ))}
          </Card>
        )}

        <Card style={[styles.infoCard, styles.treatmentCard]}>
          <View style={styles.infoCardHeader}>
            <Ionicons name="medkit-outline" size={18} color="#059669" />
            <Text style={[styles.infoCardTitle, { color: '#065F46' }]}>
              {t('treatmentHeading')}
            </Text>
          </View>
          <Text style={styles.treatmentBodyText}>
            {result.treatment ||
              'Consult your local Krishi Vigyan Kendra (KVK) officer or agricultural extension officer.'}
          </Text>
        </Card>

        <Card style={styles.infoCard}>
          <View style={styles.infoCardHeader}>
            <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.primary} />
            <Text style={styles.infoCardTitle}>{t('preventionHeading')}</Text>
          </View>
          <Text style={styles.preventionBodyText}>
            {result.prevention ||
              'Maintain optimal plant spacing for ventilation, sanitize pruning shears, and inspect foliage regularly.'}
          </Text>
        </Card>

        <View style={styles.bottomActions}>
          <Button
            title={t('scanAnother')}
            onPress={() => navigation.navigate('MainTabs', { screen: 'Scan' })}
            variant="primary"
            icon={<Ionicons name="camera" size={18} color={COLORS.white} />}
            style={{ height: 48 }}
          />

          <Button
            title="Return to Home Dashboard"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
            variant="outline"
            style={{ height: 44, marginTop: 10 }}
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
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
    paddingBottom: 60,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  navButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  navTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  saveBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    gap: 4,
  },
  savedBadgeBtn: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  saveBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  savedBadgeText: {
    color: '#15803D',
  },

  imageCard: {
    height: 280,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    backgroundColor: '#000',
    marginVertical: SPACING.xs,
    position: 'relative',
    borderWidth: 1.5,
    borderColor: '#D1FAE5',
    ...SHADOWS.card,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  noImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  noImageText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '700',
  },
  imageToggleBar: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    backgroundColor: 'rgba(13, 40, 30, 0.85)',
    borderRadius: BORDER_RADIUS.full,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  imageToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
  },
  imageToggleBtnActive: {
    backgroundColor: COLORS.primary,
  },
  imageToggleText: {
    color: '#D1FAE5',
    fontSize: 11,
    fontWeight: '600',
  },
  imageToggleTextActive: {
    color: COLORS.white,
    fontWeight: '800',
  },
  floatingAiBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(13, 40, 30, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    gap: 5,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ADE80',
  },
  aiBadgeText: {
    color: '#D1FAE5',
    fontSize: 10,
    fontWeight: '700',
  },

  diagnosisCard: {
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    marginVertical: SPACING.xs,
    ...SHADOWS.card,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cropBadge: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  cropBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  severityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  severityBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  diseaseHeadline: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: COLORS.darkGreen,
    marginTop: SPACING.xs,
    letterSpacing: 0.2,
  },

  confidenceSection: {
    marginTop: SPACING.md,
  },
  confidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  confidenceLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  confidenceLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  confidenceValue: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  meterTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: 4,
  },

  infoCard: {
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    marginVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  treatmentCard: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  infoCardTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
    gap: 8,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginTop: 6,
  },
  bulletText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    lineHeight: 18,
    flex: 1,
  },
  treatmentBodyText: {
    fontSize: FONT_SIZES.xs,
    color: '#166534',
    lineHeight: 19,
    fontWeight: '500',
  },
  preventionBodyText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    lineHeight: 19,
  },

  bottomActions: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },

  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  errorTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.error,
    marginTop: 8,
  },
  errorDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
});

export default DiseaseResultScreen;
