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
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useLanguage } from '../../contexts/LanguageContext';
import { storageService } from '../../services/api';

export const SmartStorageAdvisorScreen = ({ route, navigation }) => {
  const { t, language } = useLanguage();

  const initialCrop = route?.params?.cropId || 'groundnut';
  const initialMoisture = route?.params?.moisturePercentage ? String(route?.params?.moisturePercentage) : '';

  const [cropId, setCropId] = useState(initialCrop);
  const [moisturePercentage, setMoisturePercentage] = useState(initialMoisture);
  const [durationMonths, setDurationMonths] = useState(3);
  const [storageType, setStorageType] = useState('farm_shed');
  const [temperatureC, setTemperatureC] = useState('26');
  const [relativeHumidity, setRelativeHumidity] = useState('65');

  const [evaluation, setEvaluation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const crops = [
    { id: 'cotton', name: 'Cotton', nameGu: 'કપાસ', nameHi: 'कपास' },
    { id: 'groundnut', name: 'Groundnut', nameGu: 'મગફળી', nameHi: 'मूंगफली' },
    { id: 'wheat', name: 'Wheat', nameGu: 'ઘઉં', nameHi: 'गेहूं' },
    { id: 'cumin', name: 'Cumin', nameGu: 'જીરું', nameHi: 'जीरा' },
    { id: 'castor', name: 'Castor', nameGu: 'એરંડા', nameHi: 'अरंडी' },
    { id: 'paddy', name: 'Paddy', nameGu: 'ડાંગર', nameHi: 'धान' },
  ];

  const durations = [
    { months: 1, label: '1 Month' },
    { months: 3, label: '3 Months' },
    { months: 6, label: '6 Months' },
    { months: 12, label: '12 Months' },
  ];

  const storageTypes = [
    { id: 'farm_shed', label: 'On-Farm Shed' },
    { id: 'airtight_bin', label: 'Airtight Bin / Silo' },
    { id: 'warehouse', label: 'Commercial Warehouse' },
    { id: 'cold_storage', label: 'Cold Storage' },
  ];

  const handleEvaluate = async () => {
    setIsLoading(true);
    try {
      const res = await storageService.getStorageRecommendation({
        cropId,
        moisturePercentage: moisturePercentage.trim() ? parseFloat(moisturePercentage) : undefined,
        storageType,
        intendedDurationMonths: durationMonths,
        ambientTemperatureC: temperatureC.trim() ? parseFloat(temperatureC) : undefined,
        ambientRelativeHumidity: relativeHumidity.trim() ? parseFloat(relativeHumidity) : undefined,
      });

      if (res && res.success) {
        setEvaluation(res);
      }
    } catch (err) {
      console.warn('Evaluation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleEvaluate();
  }, [cropId, durationMonths, storageType]);

  const getMoistureBadge = (status) => {
    switch (status) {
      case 'OPTIMAL':
        return { label: 'Optimal Moisture Content', bg: '#DCFCE7', text: '#15803D', icon: 'checkmark-circle' };
      case 'BORDERLINE_EXCESS':
        return { label: 'Excess Moisture (Drying Needed)', bg: '#FEF3C7', text: '#B45309', icon: 'alert-circle' };
      case 'CRITICAL_HAZARD':
        return { label: 'Dangerous Moisture Hazard', bg: '#FEE2E2', text: '#B91C1C', icon: 'warning' };
      default:
        return { label: 'Moisture Unspecified', bg: '#F3F4F6', text: '#4B5563', icon: 'help-circle' };
    }
  };

  const moistureBadge = evaluation?.moistureEvaluation
    ? getMoistureBadge(evaluation.moistureEvaluation.status)
    : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('storageAdvisorCardTitle')}</Text>
          <Text style={styles.headerSubtitle}>Scientific Post-Harvest Management</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Card style={styles.paramCard}>
          <Text style={styles.cardTitle}>1. Storage Assessment Parameters</Text>

          <Text style={styles.fieldLabel}>Select Crop</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {crops.map((c) => {
              const isSelected = cropId === c.id;
              const displayName = language === 'gu' ? c.nameGu : language === 'hi' ? c.nameHi : c.name;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.cropChip, isSelected && styles.cropChipActive]}
                  onPress={() => setCropId(c.id)}
                >
                  <Text style={[styles.cropChipText, isSelected && styles.cropChipTextActive]}>
                    {displayName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.inputRow}>
            <View style={{ flex: 1, marginRight: SPACING.sm }}>
              <Text style={styles.fieldLabel}>{t('moistureContentLabel')}</Text>
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                placeholder="e.g. 7.5% (or blank)"
                value={moisturePercentage}
                onChangeText={setMoisturePercentage}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Intended Duration</Text>
              <View style={styles.durationRow}>
                {durations.map((d) => (
                  <TouchableOpacity
                    key={d.months}
                    style={[styles.durationChip, durationMonths === d.months && styles.durationChipActive]}
                    onPress={() => setDurationMonths(d.months)}
                  >
                    <Text
                      style={[
                        styles.durationChipText,
                        durationMonths === d.months && styles.durationChipTextActive,
                      ]}
                    >
                      {d.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <Text style={[styles.fieldLabel, { marginTop: SPACING.sm }]}>Storage Facility Environment</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {storageTypes.map((st) => {
              const isSelected = storageType === st.id;
              return (
                <TouchableOpacity
                  key={st.id}
                  style={[styles.smallChip, isSelected && styles.smallChipActive]}
                  onPress={() => setStorageType(st.id)}
                >
                  <Text style={[styles.smallChipText, isSelected && styles.smallChipTextActive]}>
                    {st.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TouchableOpacity style={styles.evalBtn} onPress={handleEvaluate}>
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons name="shield-checkmark" size={16} color="#FFFFFF" />
                <Text style={styles.evalBtnText}>Evaluate Storage Risk & Advice</Text>
              </>
            )}
          </TouchableOpacity>
        </Card>

        {evaluation && (
          <>
            
            <Card style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <View style={[styles.statusBadge, { backgroundColor: moistureBadge?.bg }]}>
                  <Ionicons name={moistureBadge?.icon} size={14} color={moistureBadge?.text} />
                  <Text style={[styles.statusBadgeText, { color: moistureBadge?.text }]}>
                    {moistureBadge?.label}
                  </Text>
                </View>
                <Text style={styles.safeCeilingText}>
                  Safe Limit: &le; {evaluation.moistureEvaluation.safeThreshold}%
                </Text>
              </View>
              <Text style={styles.moistureMsgText}>{evaluation.moistureEvaluation.message}</Text>
            </Card>

            {evaluation.facilityWarnings?.length > 0 && (
              <View style={styles.warningList}>
                {evaluation.facilityWarnings.map((warn, i) => (
                  <View key={i} style={styles.warningBox}>
                    <Ionicons name="warning-outline" size={16} color="#B45309" style={{ marginTop: 2 }} />
                    <Text style={styles.warningBoxText}>{warn}</Text>
                  </View>
                ))}
              </View>
            )}

            <Card style={styles.methodsCard}>
              <Text style={styles.cardSectionTitle}>{t('storageMethodLabel')}</Text>
              {evaluation.recommendedMethods?.map((m, idx) => (
                <View key={idx} style={styles.methodItem}>
                  <View style={styles.methodHeader}>
                    <Ionicons name="checkmark-circle-outline" size={16} color="#15803D" />
                    <Text style={styles.methodName}>
                      {language === 'gu' && m.methodGu
                        ? m.methodGu
                        : language === 'hi' && m.methodHi
                        ? m.methodHi
                        : m.method}
                    </Text>
                  </View>
                  <Text style={styles.methodDesc}>{m.description}</Text>
                </View>
              ))}
            </Card>

            <Card style={styles.pestsCard}>
              <Text style={styles.cardSectionTitle}>{t('pestsAndFungiLabel')}</Text>
              {evaluation.primaryPestsAndFungi?.map((p, idx) => (
                <View key={idx} style={styles.pestRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pestName}>{p.name}</Text>
                    <Text style={styles.pestType}>{p.type}</Text>
                  </View>
                  <View style={styles.riskTag}>
                    <Text style={styles.riskTagText}>{p.riskLevel}</Text>
                  </View>
                </View>
              ))}
            </Card>

            <Card style={styles.guidelinesCard}>
              <Text style={styles.cardSectionTitle}>Preventive Storage Guidelines</Text>
              {evaluation.preventiveGuidelines?.map((g, idx) => (
                <View key={idx} style={styles.guideRow}>
                  <Ionicons name="ellipse" size={6} color={COLORS.primary} style={{ marginTop: 6, marginRight: 8 }} />
                  <Text style={styles.guideText}>{g}</Text>
                </View>
              ))}
            </Card>

            <View style={styles.disclaimerContainer}>
              <Ionicons name="information-circle-outline" size={16} color="#4B5563" style={{ marginTop: 2 }} />
              <Text style={styles.disclaimerText}>{evaluation.disclaimer}</Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backBtn: {
    padding: SPACING.xs,
    marginRight: SPACING.xs,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },
  paramCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  chipRow: {
    gap: 6,
    paddingBottom: 4,
  },
  cropChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cropChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  cropChipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  cropChipTextActive: {
    color: '#FFFFFF',
  },
  inputRow: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
    backgroundColor: '#FAFAFA',
  },
  durationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  durationChip: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  durationChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  durationChipText: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  durationChipTextActive: {
    color: '#2563EB',
    fontWeight: '700',
  },
  smallChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  smallChipActive: {
    backgroundColor: '#E8F5E9',
    borderColor: COLORS.primary,
  },
  smallChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  smallChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  evalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
    gap: 6,
  },
  evalBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  safeCeilingText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  moistureMsgText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 16,
  },
  warningList: {
    marginBottom: SPACING.sm,
    gap: 6,
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 8,
  },
  warningBoxText: {
    flex: 1,
    fontSize: 11,
    color: '#B45309',
    lineHeight: 15,
  },
  methodsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  cardSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  methodItem: {
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  methodName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
  },
  methodDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 15,
    marginLeft: 22,
  },
  pestsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  pestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  pestName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  pestType: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  riskTag: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  riskTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#B91C1C',
  },
  guidelinesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  guideRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  guideText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 15,
  },
  disclaimerContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    gap: 8,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 10,
    color: '#4B5563',
    lineHeight: 14,
  },
});

export default SmartStorageAdvisorScreen;
