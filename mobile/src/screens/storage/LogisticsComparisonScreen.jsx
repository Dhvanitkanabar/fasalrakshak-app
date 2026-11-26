import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { storageService } from '../../services/api';

const CROPS = [
  { id: 'groundnut', name: 'Groundnut', nameGu: 'મગફળી', nameHi: 'मूंगफली' },
  { id: 'cotton', name: 'Cotton', nameGu: 'કપાસ', nameHi: 'कपास' },
  { id: 'wheat', name: 'Wheat', nameGu: 'ઘઉં', nameHi: 'गेहूं' },
  { id: 'cumin', name: 'Cumin', nameGu: 'જીરું', nameHi: 'जीरा' },
  { id: 'castor', name: 'Castor', nameGu: 'એરંડા', nameHi: 'अरंडी' },
  { id: 'chana', name: 'Gram / Chana', nameGu: 'ચણા', nameHi: 'चना' },
  { id: 'mustard', name: 'Mustard', nameGu: 'રાયડો / સરસવ', nameHi: 'सरसों' },
];

const DURATIONS = [
  { months: 1, labelEn: '1 Month', labelGu: '૧ મહિનો', labelHi: '1 महीना' },
  { months: 3, labelEn: '3 Months', labelGu: '૩ મહિના', labelHi: '3 महीने' },
  { months: 6, labelEn: '6 Months', labelGu: '૬ મહિના', labelHi: '6 महीने' },
];

export const LogisticsComparisonScreen = ({ route, navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const initialDistance = route?.params?.distanceKm ? String(route.params.distanceKm) : '35';
  const initialQuantity = route?.params?.quantityQuintals ? String(route.params.quantityQuintals) : '50';

  const [selectedCrop, setSelectedCrop] = useState('groundnut');
  const [quantity, setQuantity] = useState(initialQuantity);
  const [storageMonths, setStorageMonths] = useState(3);
  const [distanceKm, setDistanceKm] = useState(initialDistance);

  const [comparison, setComparison] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const runComparison = useCallback(async () => {
    const qty = parseFloat(quantity);
    const dist = parseFloat(distanceKm);
    if (isNaN(qty) || qty <= 0 || isNaN(dist) || dist <= 0) return;

    setIsLoading(true);
    try {
      const res = await storageService.compareLogistics({
        cropId: selectedCrop,
        quantityQuintals: qty,
        storageMonths,
        distanceKm: dist,
      });

      if (res && res.success) {
        setComparison(res.comparison);
      }
    } catch (err) {
      console.warn('Logistics comparison error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCrop, quantity, storageMonths, distanceKm]);

  useEffect(() => {
    runComparison();
  }, [runComparison]);

  const getScoreColor = (score) => {
    if (score >= 80) return '#15803d';
    if (score >= 60) return '#b45309';
    return '#b91c1c';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>
            {language === 'gu' ? 'સંગ્રહ વિકલ્પો સરખામણી' : language === 'hi' ? 'भंडारण विकल्प तुलना' : 'Logistics Comparison'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {language === 'gu' ? 'ખેતર vs સરકારી વેરહાઉસ vs કોલ્ડ સ્ટોરેજ' : language === 'hi' ? 'खेत vs सरकारी गोदाम vs कोल्ड स्टोरेज' : 'On-Farm vs Warehouse vs Cold Storage'}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        
        <Card style={styles.paramsCard}>
          <Text style={styles.sectionTitle}>
            {language === 'gu' ? 'આયોજન પરિમાણો' : language === 'hi' ? 'योजना इनपुट' : 'Comparison Parameters'}
          </Text>

          <View style={styles.paramItem}>
            <Text style={styles.paramLabel}>
              {language === 'gu' ? 'પાક પસંદ કરો' : language === 'hi' ? 'फसल चुनें' : 'Crop'}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cropScrollView}>
              {CROPS.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.cropPill, selectedCrop === c.id && styles.cropPillActive]}
                  onPress={() => setSelectedCrop(c.id)}
                >
                  <Text style={[styles.cropPillText, selectedCrop === c.id && styles.cropPillTextActive]}>
                    {language === 'gu' ? c.nameGu : language === 'hi' ? c.nameHi : c.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.twoColRow}>
            <View style={styles.colInput}>
              <Text style={styles.paramLabel}>
                {language === 'gu' ? 'જથ્થો (ક્વિન્ટલ)' : language === 'hi' ? 'मात्रा (क्विंटल)' : 'Quantity (Qtl)'}
              </Text>
              <TextInput
                style={styles.inputBox}
                keyboardType="numeric"
                value={quantity}
                onChangeText={setQuantity}
                placeholder="50"
              />
            </View>

            <View style={styles.colInput}>
              <Text style={styles.paramLabel}>
                {language === 'gu' ? 'અંતર (કિ.મી.)' : language === 'hi' ? 'दूरी (किमी)' : 'Distance (Km)'}
              </Text>
              <TextInput
                style={styles.inputBox}
                keyboardType="numeric"
                value={distanceKm}
                onChangeText={setDistanceKm}
                placeholder="35"
              />
            </View>
          </View>

          <View style={styles.paramItem}>
            <Text style={styles.paramLabel}>
              {language === 'gu' ? 'આયોજિત સંગ્રહ સમયગાળો' : language === 'hi' ? 'भंडारण अवधि' : 'Planned Storage Duration'}
            </Text>
            <View style={styles.durationBtnRow}>
              {DURATIONS.map((dur) => (
                <TouchableOpacity
                  key={dur.months}
                  style={[styles.durationBtn, storageMonths === dur.months && styles.durationBtnActive]}
                  onPress={() => setStorageMonths(dur.months)}
                >
                  <Text style={[styles.durationBtnText, storageMonths === dur.months && styles.durationBtnTextActive]}>
                    {language === 'gu' ? dur.labelGu : language === 'hi' ? dur.labelHi : dur.labelEn}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Card>

        {isLoading && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.loadingText}>
              {language === 'gu' ? 'સરખામણી ગણાઈ રહી છે...' : 'Evaluating logistics scenarios...'}
            </Text>
          </View>
        )}

        {!isLoading && comparison && comparison.scenarios && (
          <View style={styles.scenariosContainer}>
            <Text style={styles.comparisonHeaderTitle}>
              {language === 'gu' ? '૩ સંગ્રહ વિકલ્પોનું વિશ્લેષણ' : language === 'hi' ? '3 भंडारण विकल्पों की तुलना' : 'Scenario Analysis'}
            </Text>

            {comparison.scenarios.map((scenario, index) => {
              const score = scenario.suitabilityScore || 70;
              const scoreColor = getScoreColor(score);
              const isRecommended = comparison.recommendedScenarioId === scenario.scenarioId;

              return (
                <Card
                  key={scenario.scenarioId || index}
                  style={[styles.scenarioCard, isRecommended && styles.recommendedScenarioCard]}
                >
                  {isRecommended && (
                    <View style={styles.recBadge}>
                      <Ionicons name="star" size={12} color="#fff" />
                      <Text style={styles.recBadgeText}>
                        {language === 'gu' ? 'અગ્રિમ ભલામણ' : language === 'hi' ? 'अनुशंसित विकल्प' : 'RECOMMENDED OPTION'}
                      </Text>
                    </View>
                  )}

                  <View style={styles.scenarioHeader}>
                    <View style={styles.scenarioTitleWrap}>
                      <Text style={styles.scenarioName}>
                        {language === 'gu' && scenario.nameGu
                          ? scenario.nameGu
                          : language === 'hi' && scenario.nameHi
                          ? scenario.nameHi
                          : scenario.name}
                      </Text>
                      <Text style={styles.scenarioSubtitle}>{scenario.facilityType || 'Storage Solution'}</Text>
                    </View>

                    <View style={[styles.scoreBadge, { borderColor: scoreColor, backgroundColor: scoreColor + '12' }]}>
                      <Text style={[styles.scoreValue, { color: scoreColor }]}>{score}</Text>
                      <Text style={styles.scoreScale}>/100</Text>
                    </View>
                  </View>

                  <View style={styles.costBreakdownBox}>
                    <View style={styles.costRow}>
                      <Text style={styles.costLabel}>
                        {language === 'gu' ? 'વાહન ભાડું (આવક/જાવક)' : 'Freight Transport:'}
                      </Text>
                      <Text style={styles.costVal}>₹{Math.round(scenario.freightCost || 0).toLocaleString()}</Text>
                    </View>
                    <View style={styles.costRow}>
                      <Text style={styles.costLabel}>
                        {language === 'gu' ? `ગોડાઉન ભાડું (${storageMonths} મહિના)` : `Storage Rent (${storageMonths} mo):`}
                      </Text>
                      <Text style={styles.costVal}>₹{Math.round(scenario.storageRentCost || 0).toLocaleString()}</Text>
                    </View>
                    <View style={styles.costRow}>
                      <Text style={styles.costLabel}>
                        {language === 'gu' ? 'હમાલી અને હેન્ડલિંગ' : 'Labor & Handling:'}
                      </Text>
                      <Text style={styles.costVal}>₹{Math.round(scenario.handlingCost || 0).toLocaleString()}</Text>
                    </View>
                    <View style={[styles.costRow, styles.totalCostRow]}>
                      <Text style={styles.totalCostLabel}>
                        {language === 'gu' ? 'કુલ લણણી પછીનો ખર્ચ' : 'Total Landed Post-Harvest Cost:'}
                      </Text>
                      <Text style={styles.totalCostVal}>₹{Math.round(scenario.totalCost || 0).toLocaleString()}</Text>
                    </View>
                    <Text style={styles.costPerQtlSub}>
                      {language === 'gu'
                        ? `(₹${Math.round((scenario.totalCost || 0) / parseFloat(quantity || 1))} / ક્વિન્ટલ)`
                        : `(₹${Math.round((scenario.totalCost || 0) / parseFloat(quantity || 1))} / Quintal)`}
                    </Text>
                  </View>

                  <View style={styles.riskProfileBox}>
                    <View style={styles.riskHeader}>
                      <Ionicons
                        name={scenario.riskLevel === 'HIGH' ? 'alert-circle' : 'shield-checkmark'}
                        size={16}
                        color={scenario.riskLevel === 'HIGH' ? '#dc2626' : '#15803d'}
                      />
                      <Text
                        style={[
                          styles.riskHeaderText,
                          { color: scenario.riskLevel === 'HIGH' ? '#dc2626' : '#15803d' },
                        ]}
                      >
                        {scenario.riskLevel === 'HIGH'
                          ? language === 'gu'
                            ? 'સંગ્રહ જોખમ: ઊંચું (જીવાત/ભેજ સંભાવના)'
                            : 'High Quality Degradation Risk'
                          : language === 'gu'
                          ? 'સંગ્રહ સુરક્ષા: પ્રમાણિત વૈજ્ઞાનિક પદ્ધતિ'
                          : 'Scientifically Preserved'}
                      </Text>
                    </View>

                    {scenario.advantages && scenario.advantages.length > 0 && (
                      <View style={styles.prosList}>
                        {scenario.advantages.map((adv, idx) => (
                          <View key={idx} style={styles.proItem}>
                            <Ionicons name="checkmark" size={14} color="#15803d" />
                            <Text style={styles.proText}>{adv}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>

                  {scenario.rationale && (
                    <View style={styles.rationaleBox}>
                      <Text style={styles.rationaleText}>{scenario.rationale}</Text>
                    </View>
                  )}
                </Card>
              );
            })}

            {comparison.breakEvenPriceDifference && (
              <Card style={styles.breakEvenCard}>
                <View style={styles.breakEvenHeader}>
                  <Ionicons name="trending-up" size={18} color="#0284c7" />
                  <Text style={styles.breakEvenTitle}>
                    {language === 'gu' ? 'ભાવ વધારાનું ગણિત (બ્રેક-ઇવન)' : language === 'hi' ? 'न्यूनतम लाभ मूल्य अंतर' : 'Break-Even Mandi Bhav Requirement'}
                  </Text>
                </View>
                <Text style={styles.breakEvenDesc}>
                  {language === 'gu'
                    ? `સરકારી વેરહાઉસમાં ${storageMonths} મહિના માલ સાચવવાનો ખર્ચ વસૂલવા માટે, વેચાણ સમયે બજાર ભાવમાં ઓછામાં ઓછો ₹${Math.round(comparison.breakEvenPriceDifference)}/ક્વિન્ટલ નો વધારો મળવો જરૂરી છે.`
                    : `To recover warehouse and transport costs for ${storageMonths} months, the post-harvest mandi price should increase by at least ₹${Math.round(comparison.breakEvenPriceDifference)} per quintal over harvest price.`}
                </Text>
              </Card>
            )}

            <View style={styles.bottomActions}>
              <TouchableOpacity
                style={styles.actionBtnPrimary}
                onPress={() => navigation.navigate('StorageFacilityDiscovery')}
              >
                <Ionicons name="business-outline" size={18} color="#fff" />
                <Text style={styles.actionBtnPrimaryText}>
                  {language === 'gu' ? 'નજીકના વેરહાઉસ શોધો' : language === 'hi' ? 'गोदाम खोजें' : 'Discover Warehouses'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={{ height: SPACING.xl }} />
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
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: SPACING.xs,
    marginRight: SPACING.sm,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  paramsCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
  },
  paramItem: {
    marginBottom: SPACING.sm,
  },
  paramLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginBottom: 4,
  },
  cropScrollView: {
    flexDirection: 'row',
    paddingVertical: 2,
  },
  cropPill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#f1f5f9',
    marginRight: SPACING.xs,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cropPillActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  cropPillText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text,
  },
  cropPillTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  colInput: {
    flex: 1,
  },
  inputBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.sm,
    height: 40,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  durationBtnRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  durationBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  durationBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  durationBtnText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text,
  },
  durationBtnTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  loadingBox: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  scenariosContainer: {
    gap: SPACING.md,
  },
  comparisonHeaderTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  scenarioCard: {
    padding: SPACING.md,
    position: 'relative',
    overflow: 'hidden',
  },
  recommendedScenarioCard: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  recBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderBottomLeftRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  recBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  scenarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
    paddingRight: SPACING.lg,
  },
  scenarioTitleWrap: {
    flex: 1,
  },
  scenarioName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  scenarioSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    borderWidth: 1.5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.md,
  },
  scoreValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
  },
  scoreScale: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  costBreakdownBox: {
    backgroundColor: '#f8fafc',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  costLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  costVal: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text,
  },
  totalCostRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 4,
    paddingTop: 6,
  },
  totalCostLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalCostVal: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primary,
  },
  costPerQtlSub: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: 2,
  },
  riskProfileBox: {
    marginBottom: SPACING.xs,
  },
  riskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  riskHeaderText: {
    fontSize: 11,
    fontWeight: '700',
  },
  prosList: {
    gap: 2,
    marginTop: 2,
  },
  proItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  proText: {
    fontSize: 11,
    color: COLORS.text,
    lineHeight: 16,
  },
  rationaleBox: {
    backgroundColor: '#f1f5f9',
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: SPACING.xs,
  },
  rationaleText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  breakEvenCard: {
    backgroundColor: '#f0f9ff',
    borderColor: '#bae6fd',
    borderWidth: 1,
    padding: SPACING.md,
  },
  breakEvenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  breakEvenTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: '#0369a1',
  },
  breakEvenDesc: {
    fontSize: FONT_SIZES.xs,
    color: '#0284c7',
    lineHeight: 18,
  },
  bottomActions: {
    marginTop: SPACING.xs,
  },
  actionBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    gap: 8,
  },
  actionBtnPrimaryText: {
    color: '#fff',
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
});

export default LogisticsComparisonScreen;
