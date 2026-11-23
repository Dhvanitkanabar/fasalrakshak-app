import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useLanguage } from '../../contexts/LanguageContext';
import { marketService } from '../../services/api';

export const NetReturnCalculatorScreen = ({ route, navigation }) => {
  const { t, language } = useLanguage();

  const initialCommodity = route?.params?.commodity || 'cotton';
  const initialMandiId = route?.params?.mandiId || 'rajkot_apmc';
  const initialPrice = route?.params?.pricePerQuintal ? String(route?.params?.pricePerQuintal) : '7150';
  const initialDistance = route?.params?.distanceKm || null;

  const [commodity, setCommodity] = useState(initialCommodity);
  const [mandiId, setMandiId] = useState(initialMandiId);
  const [quantityQuintals, setQuantityQuintals] = useState('25'); 
  const [pricePerQuintal, setPricePerQuintal] = useState(initialPrice);

  const [transportCost, setTransportCost] = useState(
    initialDistance ? String(Math.round(initialDistance * 35)) : '1200'
  );
  const [loadingUnloadingCost, setLoadingUnloadingCost] = useState('400');
  const [labourHandlingCost, setLabourHandlingCost] = useState('300');
  const [marketFeesDeductions, setMarketFeesDeductions] = useState('250');
  const [otherExpenses, setOtherExpenses] = useState('150');

  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const commodities = [
    { id: 'cotton', name: 'Cotton', nameGu: 'કપાસ', nameHi: 'कपास' },
    { id: 'groundnut', name: 'Groundnut', nameGu: 'મગફળી', nameHi: 'मूंगफली' },
    { id: 'wheat', name: 'Wheat', nameGu: 'ઘઉં', nameHi: 'गेहूं' },
    { id: 'cumin', name: 'Cumin', nameGu: 'જીરું', nameHi: 'जीरा' },
    { id: 'castor', name: 'Castor', nameGu: 'એરંડા', nameHi: 'अरंडी' },
  ];

  const mandis = [
    { id: 'rajkot_apmc', name: 'Rajkot APMC', defaultPrice: '7150' },
    { id: 'gondal_apmc', name: 'Gondal APMC', defaultPrice: '7220' },
    { id: 'amreli_apmc', name: 'Amreli APMC', defaultPrice: '7080' },
    { id: 'unjha_apmc', name: 'Unjha APMC', defaultPrice: '28400' },
    { id: 'patan_apmc', name: 'Patan APMC', defaultPrice: '6120' },
    { id: 'jamnagar_apmc', name: 'Jamnagar APMC', defaultPrice: '7020' },
  ];

  const handleMandiChange = (newMandiId) => {
    setMandiId(newMandiId);
    const m = mandis.find((x) => x.id === newMandiId);
    if (m && m.defaultPrice && commodity === 'cotton') {
      setPricePerQuintal(m.defaultPrice);
    }
  };

  const handleCalculate = async () => {
    const qty = parseFloat(quantityQuintals);
    const price = parseFloat(pricePerQuintal);

    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid quantity greater than 0 quintals.');
      return;
    }
    if (isNaN(price) || price <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid price per quintal greater than 0.');
      return;
    }

    setIsCalculating(true);
    try {
      const selectedMandiObj = mandis.find((m) => m.id === mandiId);
      const res = await marketService.calculateNetReturn({
        commodity,
        commodityName: commodity,
        mandiId,
        mandiName: selectedMandiObj ? selectedMandiObj.name : mandiId,
        quantityQuintals: qty,
        pricePerQuintal: price,
        transportCost: parseFloat(transportCost) || 0,
        loadingUnloadingCost: parseFloat(loadingUnloadingCost) || 0,
        labourHandlingCost: parseFloat(labourHandlingCost) || 0,
        marketFeesDeductions: parseFloat(marketFeesDeductions) || 0,
        otherExpenses: parseFloat(otherExpenses) || 0,
      });

      if (res && res.success) {
        setResult(res);
      }
    } catch (err) {
      Alert.alert('Calculation Error', err.message || 'Could not calculate net return');
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    handleCalculate();
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('netReturnCalcTitle')}</Text>
          <Text style={styles.headerSubtitle}>Realize Actual Cash Proceeds Before Selling</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Card style={styles.formCard}>
          <Text style={styles.cardSectionTitle}>1. Produce & Market Selection</Text>

          <Text style={styles.inputLabel}>{t('commodityLabel')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {commodities.map((item) => {
              const isSelected = commodity === item.id;
              const displayName = language === 'gu' ? item.nameGu : language === 'hi' ? item.nameHi : item.name;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.smallChip, isSelected && styles.smallChipActive]}
                  onPress={() => setCommodity(item.id)}
                >
                  <Text style={[styles.smallChipText, isSelected && styles.smallChipTextActive]}>{displayName}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={[styles.inputLabel, { marginTop: SPACING.sm }]}>{t('mandiLabel')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {mandis.map((item) => {
              const isSelected = mandiId === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.smallChip, isSelected && styles.smallChipActive]}
                  onPress={() => handleMandiChange(item.id)}
                >
                  <Text style={[styles.smallChipText, isSelected && styles.smallChipTextActive]}>{item.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Text style={styles.inputLabel}>{t('quantityQuintalsLabel')}</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.textInput}
                  keyboardType="numeric"
                  value={quantityQuintals}
                  onChangeText={setQuantityQuintals}
                  placeholder="e.g. 25"
                />
                <Text style={styles.inputUnit}>Qtl</Text>
              </View>
              <Text style={styles.helperText}>{t('quintalHelperText')}</Text>
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.inputLabel}>{t('expectedPriceLabel')}</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.textInput}
                  keyboardType="numeric"
                  value={pricePerQuintal}
                  onChangeText={setPricePerQuintal}
                  placeholder="e.g. 7150"
                />
                <Text style={styles.inputUnit}>₹/Qtl</Text>
              </View>
              <Text style={styles.helperText}>Editable auction quote</Text>
            </View>
          </View>
        </Card>

        <Card style={styles.formCard}>
          <View style={styles.expenseHeaderRow}>
            <Text style={styles.cardSectionTitle}>2. Transport & Marketing Expenses</Text>
            <Text style={styles.userEnteredTag}>Editable (₹)</Text>
          </View>

          <View style={styles.expenseInputRow}>
            <View style={styles.expenseLabelWrap}>
              <Text style={styles.expenseTitle}>{t('transportCostLabel')}</Text>
              <Text style={styles.expenseSub}>Truck / tractor hiring charge</Text>
            </View>
            <TextInput
              style={styles.expenseInput}
              keyboardType="numeric"
              value={transportCost}
              onChangeText={setTransportCost}
              placeholder="0"
            />
          </View>

          <View style={styles.expenseInputRow}>
            <View style={styles.expenseLabelWrap}>
              <Text style={styles.expenseTitle}>{t('loadingUnloadingCostLabel')}</Text>
              <Text style={styles.expenseSub}>Farm gate loading & yard unloading</Text>
            </View>
            <TextInput
              style={styles.expenseInput}
              keyboardType="numeric"
              value={loadingUnloadingCost}
              onChangeText={setLoadingUnloadingCost}
              placeholder="0"
            />
          </View>

          <View style={styles.expenseInputRow}>
            <View style={styles.expenseLabelWrap}>
              <Text style={styles.expenseTitle}>{t('labourHandlingCostLabel')}</Text>
              <Text style={styles.expenseSub}>Weighbridge (dharamkanta) & bag handling</Text>
            </View>
            <TextInput
              style={styles.expenseInput}
              keyboardType="numeric"
              value={labourHandlingCost}
              onChangeText={setLabourHandlingCost}
              placeholder="0"
            />
          </View>

          <View style={styles.expenseInputRow}>
            <View style={styles.expenseLabelWrap}>
              <Text style={styles.expenseTitle}>{t('marketFeesLabel')}</Text>
              <Text style={styles.expenseSub}>APMC market user cess or deductions</Text>
            </View>
            <TextInput
              style={styles.expenseInput}
              keyboardType="numeric"
              value={marketFeesDeductions}
              onChangeText={setMarketFeesDeductions}
              placeholder="0"
            />
          </View>

          <View style={styles.expenseInputRow}>
            <View style={styles.expenseLabelWrap}>
              <Text style={styles.expenseTitle}>{t('otherExpensesLabel')}</Text>
              <Text style={styles.expenseSub}>Farmer travel or subsistence</Text>
            </View>
            <TextInput
              style={styles.expenseInput}
              keyboardType="numeric"
              value={otherExpenses}
              onChangeText={setOtherExpenses}
              placeholder="0"
            />
          </View>

          <TouchableOpacity style={styles.calculateBtn} onPress={handleCalculate}>
            {isCalculating ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons name="calculator" size={18} color="#FFFFFF" />
                <Text style={styles.calculateBtnText}>{t('calculateNetReturnBtn')}</Text>
              </>
            )}
          </TouchableOpacity>
        </Card>

        {result && (
          <Card style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View>
                <Text style={styles.resultSuperLabel}>{t('estimatedNetReturnLabel')}</Text>
                <Text style={styles.resultHeroAmount}>₹{result.estimatedNetReturn.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.perQtlBox}>
                <Text style={styles.perQtlLabel}>{t('netReturnPerQuintalLabel')}</Text>
                <Text style={styles.perQtlValue}>₹{result.netReturnPerQuintal.toLocaleString('en-IN')}</Text>
                <Text style={styles.perQtlUnit}>/ Quintal</Text>
              </View>
            </View>

            <View style={styles.breakdownTable}>
              <View style={styles.breakdownRow}>
                <Text style={styles.tableLabel}>{t('grossSaleValueLabel')}</Text>
                <Text style={styles.tableValGreen}>₹{result.grossSaleValue.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.tableLabel}>{t('totalExpensesLabel')}</Text>
                <Text style={styles.tableValRed}>- ₹{result.totalExpenses.toLocaleString('en-IN')} ({result.totalExpensePercentage}%)</Text>
              </View>
              <View style={[styles.breakdownRow, styles.netRow]}>
                <Text style={styles.netRowLabel}>Net In Hand Realization</Text>
                <Text style={styles.netRowVal}>₹{result.estimatedNetReturn.toLocaleString('en-IN')}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.multiCompareBtn}
              onPress={() =>
                navigation.navigate('NearbyMandiComparison', {
                  commodity,
                })
              }
            >
              <Ionicons name="git-compare-outline" size={18} color={COLORS.primary} />
              <Text style={styles.multiCompareText}>{t('compareMultipleMandisBtn')}</Text>
            </TouchableOpacity>

            <View style={styles.disclaimerContainer}>
              <Ionicons name="warning-outline" size={16} color="#E65100" style={{ marginTop: 2 }} />
              <Text style={styles.disclaimerText}>{t('netReturnProfitDisclaimer')}</Text>
            </View>
          </Card>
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
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  cardSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs + 2,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  chipRow: {
    paddingBottom: 4,
    gap: 6,
  },
  smallChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  smallChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  smallChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  smallChipTextActive: {
    color: '#FFFFFF',
  },
  fieldRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  fieldHalf: {
    flex: 1,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CFD8DC',
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SPACING.sm,
    height: 42,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  inputUnit: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  helperText: {
    fontSize: 10,
    color: '#78909C',
    marginTop: 2,
  },
  expenseHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  userEnteredTag: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: '600',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  expenseInputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  expenseLabelWrap: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  expenseTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  expenseSub: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  expenseInput: {
    width: 90,
    height: 36,
    borderWidth: 1,
    borderColor: '#CFD8DC',
    borderRadius: 6,
    paddingHorizontal: 8,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    backgroundColor: '#FAFAFA',
  },
  calculateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
    gap: 8,
  },
  calculateBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: '#C8E6C9',
    ...SHADOWS.md,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: '#E8F5E9',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  resultSuperLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2E7D32',
  },
  resultHeroAmount: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1B5E20',
    marginTop: 2,
  },
  perQtlBox: {
    alignItems: 'flex-end',
  },
  perQtlLabel: {
    fontSize: 10,
    color: '#2E7D32',
  },
  perQtlValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1B5E20',
    marginTop: 2,
  },
  perQtlUnit: {
    fontSize: 9,
    color: COLORS.textSecondary,
  },
  breakdownTable: {
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingTop: 8,
    marginBottom: SPACING.md,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  tableLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  tableValGreen: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2E7D32',
  },
  tableValRed: {
    fontSize: 13,
    fontWeight: '700',
    color: '#C62828',
  },
  netRow: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 8,
    marginTop: 4,
  },
  netRowLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  netRowVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1B5E20',
  },
  multiCompareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F8E9',
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#C5E1A5',
    gap: 6,
    marginBottom: SPACING.md,
  },
  multiCompareText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  disclaimerContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: '#FFE0B2',
    gap: 8,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 10,
    color: '#E65100',
    lineHeight: 14,
  },
});

export default NetReturnCalculatorScreen;
