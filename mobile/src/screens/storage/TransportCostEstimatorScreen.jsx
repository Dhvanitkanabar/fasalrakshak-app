import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { storageService } from '../../services/api';

const VEHICLES = [
  {
    id: 'TRACTOR_TROLLEY',
    nameEn: 'Tractor Trolley',
    nameGu: 'ટ્રેક્ટર ટ્રોલી',
    nameHi: 'ट्रैक्टर ट्रॉली',
    payloadQtl: 30, 
    maxRadiusKm: 50,
    icon: 'car-sport-outline',
  },
  {
    id: 'PICKUP_BOLERO',
    nameEn: 'Bolero / Pickup',
    nameGu: 'બોલેરો / પિકઅપ',
    nameHi: 'बोलेरो / पिकअप',
    payloadQtl: 15, 
    maxRadiusKm: 150,
    icon: 'car-outline',
  },
  {
    id: 'MINI_TRUCK_ACE',
    nameEn: 'Mini Truck (Tata Ace)',
    nameGu: 'છોટા હાથી / મિની ટ્રક',
    nameHi: 'छोटा हाथी / मिनी ट्रक',
    payloadQtl: 10, 
    maxRadiusKm: 80,
    icon: 'bus-outline',
  },
  {
    id: 'MEDIUM_TRUCK_EICHER',
    nameEn: 'Medium Truck (Eicher)',
    nameGu: 'આઇશર / મધ્યમ ટ્રક',
    nameHi: 'आयशर / मध्यम ट्रक',
    payloadQtl: 70, 
    maxRadiusKm: 300,
    icon: 'cube-outline',
  },
  {
    id: 'HEAVY_TRUCK_10_TYRE',
    nameEn: 'Heavy Truck (10-Tyre)',
    nameGu: 'ભારે ટ્રક (૧૦ ટાયર)',
    nameHi: 'भारी ट्रक (10-चक्का)',
    payloadQtl: 150, 
    maxRadiusKm: 800,
    icon: 'boat-outline',
  },
];

export const TransportCostEstimatorScreen = ({ route, navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const destinationName = route?.params?.destinationName || '';
  const initialDistance = route?.params?.distanceKm ? String(Math.round(route.params.distanceKm)) : '25';
  const initialWeight = route?.params?.weightQuintals ? String(route.params.weightQuintals) : '40';

  const [distanceKm, setDistanceKm] = useState(initialDistance);
  const [weight, setWeight] = useState(initialWeight);
  const [unit, setUnit] = useState('QUINTAL'); 
  const [selectedVehicle, setSelectedVehicle] = useState('TRACTOR_TROLLEY');
  const [includeLabor, setIncludeLabor] = useState(true);

  const [estimate, setEstimate] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const getWeightInQuintals = useCallback(() => {
    const val = parseFloat(weight);
    if (isNaN(val) || val <= 0) return 0;
    return unit === 'MANN' ? val * 0.2 : val;
  }, [weight, unit]);

  const calculateEstimate = useCallback(async () => {
    const dist = parseFloat(distanceKm);
    const wQtl = getWeightInQuintals();

    if (isNaN(dist) || dist <= 0 || wQtl <= 0) {
      setEstimate(null);
      return;
    }

    setIsCalculating(true);
    try {
      const res = await storageService.estimateTransport({
        distanceKm: dist,
        weightQuintals: wQtl,
        vehicleType: selectedVehicle,
        includeLoadingLabor: includeLabor,
      });

      if (res && res.success) {
        setEstimate(res.estimate);
      }
    } catch (err) {
      console.warn('Estimate error:', err);
    } finally {
      setIsCalculating(false);
    }
  }, [distanceKm, getWeightInQuintals, selectedVehicle, includeLabor]);

  useEffect(() => {
    calculateEstimate();
  }, [calculateEstimate]);

  const currentVehicleObj = VEHICLES.find((v) => v.id === selectedVehicle) || VEHICLES[0];
  const weightInQtl = getWeightInQuintals();
  const isOverloaded = weightInQtl > currentVehicleObj.payloadQtl;
  const isLongDistance = parseFloat(distanceKm) > currentVehicleObj.maxRadiusKm;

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
            {language === 'gu' ? 'વાહન ભાડું અને પરિવહન ખર્ચ' : language === 'hi' ? 'वाहन किराया कैलकुलेटर' : 'Freight & Transport Cost'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {destinationName
              ? destinationName
              : language === 'gu'
              ? 'ગુજરાત સ્થાનિક વાહન દર અંદાજ'
              : language === 'hi'
              ? 'गुजरात स्थानीय वाहन दर अनुमान'
              : 'Gujarat Regional Agricultural Rates'}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        
        <Card style={styles.inputCard}>
          <Text style={styles.cardSectionTitle}>
            {language === 'gu' ? '૧. ઉપજ અને અંતરની વિગતો' : language === 'hi' ? '1. उपज एवं दूरी विवरण' : '1. Cargo & Distance Details'}
          </Text>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.inputLabel}>
                {language === 'gu' ? 'ઉપજ જથ્થો (વજન)' : language === 'hi' ? 'उपज का वजन' : 'Cargo Weight'}
              </Text>
              
              <View style={styles.unitToggle}>
                <TouchableOpacity
                  style={[styles.unitBtn, unit === 'QUINTAL' && styles.unitBtnActive]}
                  onPress={() => setUnit('QUINTAL')}
                >
                  <Text style={[styles.unitBtnText, unit === 'QUINTAL' && styles.unitBtnTextActive]}>
                    {language === 'gu' ? 'ક્વિન્ટલ' : language === 'hi' ? 'क्विंटल' : 'Quintal (100kg)'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.unitBtn, unit === 'MANN' && styles.unitBtnActive]}
                  onPress={() => setUnit('MANN')}
                >
                  <Text style={[styles.unitBtnText, unit === 'MANN' && styles.unitBtnTextActive]}>
                    {language === 'gu' ? 'મણ' : language === 'hi' ? 'मन' : 'Mann (20kg)'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.textInputWrap}>
              <Ionicons name="scale-outline" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                value={weight}
                onChangeText={setWeight}
                placeholder="e.g. 40"
                placeholderTextColor={COLORS.textSecondary}
              />
              <Text style={styles.inputSuffix}>
                {unit === 'MANN'
                  ? `${(parseFloat(weight || 0) * 0.2).toFixed(1)} Qtl`
                  : `${(parseFloat(weight || 0) * 5).toFixed(0)} Mann`}
              </Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {language === 'gu' ? 'ખેતરથી ગોડાઉન/માર્કેટ અંતર (કિ.મી.)' : language === 'hi' ? 'खेत से दूरी (कि.मी.)' : 'One-way Distance (Kilometres)'}
            </Text>
            <View style={styles.textInputWrap}>
              <Ionicons name="speedometer-outline" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                value={distanceKm}
                onChangeText={setDistanceKm}
                placeholder="e.g. 30"
                placeholderTextColor={COLORS.textSecondary}
              />
              <Text style={styles.inputSuffix}>km</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.laborToggleRow}
            onPress={() => setIncludeLabor(!includeLabor)}
          >
            <Ionicons
              name={includeLabor ? 'checkbox' : 'square-outline'}
              size={22}
              color={includeLabor ? COLORS.primary : COLORS.textSecondary}
            />
            <View style={styles.laborTextWrap}>
              <Text style={styles.laborTitle}>
                {language === 'gu' ? 'મજૂરી ખર્ચ સામેલ કરો (ચડાવવા/ઉતારવા)' : language === 'hi' ? 'मजदूरी जोड़ें (हमाली / लोडिंग)' : 'Include Loading & Unloading Labor'}
              </Text>
              <Text style={styles.laborDesc}>
                {language === 'gu' ? 'ગુજરાત મંડી માનક: ~₹૧૨ પ્રતિ ક્વિન્ટલ' : language === 'hi' ? 'गुजरात मंडी दर: ~₹12 प्रति क्विंटल' : 'Standard Gujarat APMC benchmark: ~₹12/qtl'}
              </Text>
            </View>
          </TouchableOpacity>
        </Card>

        <Card style={styles.vehicleCard}>
          <Text style={styles.cardSectionTitle}>
            {language === 'gu' ? '૨. વાહન પ્રકાર પસંદ કરો' : language === 'hi' ? '2. वाहन का प्रकार चुनें' : '2. Select Vehicle Category'}
          </Text>

          <View style={styles.vehicleGrid}>
            {VEHICLES.map((vehicle) => {
              const isSelected = selectedVehicle === vehicle.id;
              return (
                <TouchableOpacity
                  key={vehicle.id}
                  style={[styles.vehicleOption, isSelected && styles.vehicleOptionSelected]}
                  onPress={() => setSelectedVehicle(vehicle.id)}
                >
                  <View style={[styles.vehicleIconWrap, isSelected && styles.vehicleIconWrapSelected]}>
                    <Ionicons
                      name={vehicle.icon}
                      size={20}
                      color={isSelected ? '#fff' : COLORS.primary}
                    />
                  </View>
                  <View style={styles.vehicleInfo}>
                    <Text style={[styles.vehicleName, isSelected && styles.vehicleNameSelected]}>
                      {language === 'gu' ? vehicle.nameGu : language === 'hi' ? vehicle.nameHi : vehicle.nameEn}
                    </Text>
                    <Text style={styles.vehicleSub}>
                      {language === 'gu'
                        ? `ક્ષમતા: ${vehicle.payloadQtl} ક્વિન્ટલ (${vehicle.payloadQtl / 10} MT)`
                        : `Capacity: ${vehicle.payloadQtl} Qtl (${vehicle.payloadQtl / 10} MT)`}
                    </Text>
                  </View>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        {isOverloaded && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning-outline" size={20} color="#b45309" />
            <Text style={styles.warningText}>
              {language === 'gu'
                ? `ઓવરલોડ ચેતવણી: તમારો જથ્થો (${weightInQtl.toFixed(1)} ક્વિન્ટલ) વાહનની ક્ષમતા (${currentVehicleObj.payloadQtl} ક્વિન્ટલ) કરતાં વધુ છે. મોટું વાહન પસંદ કરો.`
                : `Overload Warning: Cargo (${weightInQtl.toFixed(1)} Qtl) exceeds vehicle payload limit (${currentVehicleObj.payloadQtl} Qtl). Please select a higher capacity truck.`}
            </Text>
          </View>
        )}

        {isLongDistance && (
          <View style={[styles.warningBanner, { backgroundColor: '#fef3c7', borderColor: '#fde68a' }]}>
            <Ionicons name="information-circle-outline" size={20} color="#d97706" />
            <Text style={styles.warningText}>
              {language === 'gu'
                ? `અંતર સલાહ: ${parseFloat(distanceKm)} કિ.મી. અંતર માટે ${currentVehicleObj.nameGu} અનુકૂળ નથી. ભારે અથવા મધ્યમ ટ્રક પસંદ કરો.`
                : `Distance Advisory: ${currentVehicleObj.nameEn} is not recommended for trips exceeding ${currentVehicleObj.maxRadiusKm} km.`}
            </Text>
          </View>
        )}

        {isCalculating ? (
          <Card style={styles.loadingCard}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.loadingText}>
              {language === 'gu' ? 'ભાડું ગણાઈ રહ્યું છે...' : language === 'hi' ? 'किराया निकाला जा रहा है...' : 'Calculating freight estimate...'}
            </Text>
          </Card>
        ) : estimate ? (
          <Card style={styles.resultsCard}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultSectionTitle}>
                {language === 'gu' ? 'અંદાજિત પરિવહન ખર્ચ' : language === 'hi' ? 'अनुमानित परिवहन खर्च' : 'Estimated Freight Cost'}
              </Text>
              <View style={styles.calcBadge}>
                <Ionicons name="calculator-outline" size={14} color={COLORS.primary} />
                <Text style={styles.calcBadgeText}>ESTIMATE</Text>
              </View>
            </View>

            <View style={styles.totalHighlightBox}>
              <Text style={styles.totalLabel}>
                {language === 'gu' ? 'કુલ વાહન ખર્ચ' : language === 'hi' ? 'कुल अनुमानित खर्च' : 'Total Freight Expense'}
              </Text>
              <Text style={styles.totalValue}>₹{Math.round(estimate.totalCost).toLocaleString()}</Text>
              <Text style={styles.totalSub}>
                {language === 'gu'
                  ? `${distanceKm} કિ.મી. | ${weightInQtl.toFixed(1)} ક્વિન્ટલ`
                  : `${distanceKm} km trip | ${weightInQtl.toFixed(1)} Qtl payload`}
              </Text>
            </View>

            <View style={styles.unitMetricsRow}>
              <View style={styles.unitMetricCard}>
                <Text style={styles.unitMetricLabel}>
                  {language === 'gu' ? 'પ્રતિ ક્વિન્ટલ ખર્ચ' : language === 'hi' ? 'प्रति क्विंटल खर्च' : 'Cost / Quintal'}
                </Text>
                <Text style={styles.unitMetricValue}>₹{estimate.costPerQuintal.toFixed(1)}</Text>
                <Text style={styles.unitMetricSub}>
                  {language === 'gu' ? `(₹${(estimate.costPerQuintal * 0.2).toFixed(1)} / મણ)` : `(₹${(estimate.costPerQuintal * 0.2).toFixed(1)} / Mann)`}
                </Text>
              </View>

              <View style={styles.unitMetricCard}>
                <Text style={styles.unitMetricLabel}>
                  {language === 'gu' ? 'પ્રતિ કિ.મી. દર' : language === 'hi' ? 'प्रति किमी दर' : 'Cost / Km'}
                </Text>
                <Text style={styles.unitMetricValue}>₹{estimate.costPerKm.toFixed(1)}</Text>
                <Text style={styles.unitMetricSub}>
                  {language === 'gu' ? 'એક તરફી પ્રવાસ' : 'One-way basis'}
                </Text>
              </View>
            </View>

            <View style={styles.breakdownTable}>
              <Text style={styles.breakdownTitle}>
                {language === 'gu' ? 'ખર્ચ વિભાજન' : language === 'hi' ? 'खर्च का विवरण' : 'Expense Breakdown'}
              </Text>

              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownItemLabel}>
                  {language === 'gu' ? 'વાહન મૂળ ભાડું (ડીઝલ/ડ્રાઇવર)' : 'Base Haulage Freight'}
                </Text>
                <Text style={styles.breakdownItemVal}>₹{Math.round(estimate.baseFreight).toLocaleString()}</Text>
              </View>

              {includeLabor && (
                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownItemLabel}>
                    {language === 'gu' ? 'હમાલી / મજૂરી ખર્ચ' : 'Handling & Labor (₹12/Qtl)'}
                  </Text>
                  <Text style={styles.breakdownItemVal}>₹{Math.round(estimate.handlingCost).toLocaleString()}</Text>
                </View>
              )}

              <View style={[styles.breakdownRow, styles.breakdownTotalRow]}>
                <Text style={styles.breakdownTotalLabel}>
                  {language === 'gu' ? 'કુલ રકમ' : 'Grand Total'}
                </Text>
                <Text style={styles.breakdownTotalVal}>₹{Math.round(estimate.totalCost).toLocaleString()}</Text>
              </View>
            </View>

            <View style={styles.disclaimerBox}>
              <Ionicons name="information-circle-outline" size={16} color={COLORS.textSecondary} />
              <Text style={styles.disclaimerText}>
                {language === 'gu'
                  ? 'આ અંદાજ ગુજરાતના સરેરાશ પ્રાદેશિક બજાર દરો પર આધારિત છે. સ્થાનિક વાહનચાલક સાથે વાટાઘાટ, ડીઝલ ભાવ અને લોડિંગ-અનલોડિંગ સમય મુજબ આખરી રકમ બદલાઈ શકે છે.'
                  : language === 'hi'
                  ? 'यह केवल योजना अनुमान है। वास्तविक किराया वाहन चालक से बातचीत, डीजल के मौजूदा भाव व लोडिंग समय पर निर्भर करेगा।'
                  : 'Tariff estimates are for planning based on Gujarat regional benchmarks. Actual charges depend on local transporter negotiation, return load availability, and diesel prices.'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.compareBtn}
              onPress={() =>
                navigation.navigate('LogisticsComparison', {
                  distanceKm: parseFloat(distanceKm),
                  quantityQuintals: weightInQtl,
                  vehicleType: selectedVehicle,
                })
              }
            >
              <Ionicons name="git-compare-outline" size={18} color="#fff" />
              <Text style={styles.compareBtnText}>
                {language === 'gu' ? 'સંગ્રહ વિકલ્પોની સરખામણી કરો' : language === 'hi' ? 'भंडारण विकल्पों की तुलना करें' : 'Compare Storage Scenarios'}
              </Text>
            </TouchableOpacity>
          </Card>
        ) : null}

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
  inputCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardSectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: BORDER_RADIUS.sm,
    padding: 2,
  },
  unitBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.sm,
  },
  unitBtnActive: {
    backgroundColor: COLORS.primary,
  },
  unitBtnText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  unitBtnTextActive: {
    color: '#fff',
  },
  textInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.sm,
    height: 44,
  },
  textInput: {
    flex: 1,
    marginLeft: SPACING.xs,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  inputSuffix: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  laborToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  laborTextWrap: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  laborTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text,
  },
  laborDesc: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  vehicleCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  vehicleGrid: {
    gap: SPACING.xs,
  },
  vehicleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  vehicleOptionSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  vehicleIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  vehicleIconWrapSelected: {
    backgroundColor: COLORS.primary,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  vehicleNameSelected: {
    color: COLORS.primary,
  },
  vehicleSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    gap: SPACING.xs,
  },
  warningText: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: '#991b1b',
    lineHeight: 18,
  },
  loadingCard: {
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  loadingText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  resultsCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  resultSectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  calcBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
    gap: 3,
  },
  calcBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  totalHighlightBox: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  totalLabel: {
    fontSize: FONT_SIZES.xs,
    color: '#166534',
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#15803d',
    marginVertical: 4,
  },
  totalSub: {
    fontSize: 11,
    color: '#166534',
  },
  unitMetricsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  unitMetricCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  unitMetricLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  unitMetricValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  unitMetricSub: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  breakdownTable: {
    backgroundColor: '#f8fafc',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  breakdownTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  breakdownItemLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.text,
  },
  breakdownItemVal: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text,
  },
  breakdownTotalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 6,
    paddingTop: 6,
  },
  breakdownTotalLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.text,
  },
  breakdownTotalVal: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primary,
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fffbeb',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#fef3c7',
    marginBottom: SPACING.md,
    gap: 6,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 10,
    color: '#92400e',
    lineHeight: 15,
  },
  compareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    gap: 8,
  },
  compareBtnText: {
    color: '#fff',
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
});

export default TransportCostEstimatorScreen;
