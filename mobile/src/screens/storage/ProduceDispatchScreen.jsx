import React, { useState, useEffect } from 'react';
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

const DESTINATION_TYPES = [
  { id: 'APMC_MANDI', labelEn: 'APMC Mandi Yard', labelGu: 'APMC માર્કેટ યાર્ડ', labelHi: 'APMC मंडी' },
  { id: 'PRIVATE_BUYER', labelEn: 'Private Trader / Merchant', labelGu: 'વેપારી / દલાલ', labelHi: 'व्यापारी / खरीदार' },
  { id: 'PROCESSING_UNIT', labelEn: 'Mill / Processing Unit', labelGu: 'મિલ / પ્રોસેસિંગ યુનિટ', labelHi: 'प्रोसेसिंग मिल' },
  { id: 'ANOTHER_WAREHOUSE', labelEn: 'Another Warehouse', labelGu: 'અન્ય ગોડાઉન', labelHi: 'अन्य गोदाम' },
];

export const ProduceDispatchScreen = ({ route, navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const inventoryId = route?.params?.inventoryId;
  const lotNumber = route?.params?.lotNumber || '';
  const cropName = route?.params?.cropName || '';
  const variety = route?.params?.variety || '';
  const availableQty = parseFloat(route?.params?.availableQuantityQuintals || 0);
  const facilityName = route?.params?.facilityName || route?.params?.storageType || 'On-Farm';

  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('QUINTAL'); 
  const [destinationType, setDestinationType] = useState('APMC_MANDI');
  const [destinationName, setDestinationName] = useState('');
  const [salePricePerQtl, setSalePricePerQtl] = useState('');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeLots, setActiveLots] = useState([]);
  const [selectedLotId, setSelectedLotId] = useState(inventoryId || null);
  const [currentAvailableQty, setCurrentAvailableQty] = useState(availableQty);
  const [currentLotObj, setCurrentLotObj] = useState(null);

  useEffect(() => {
    if (!inventoryId) {
      storageService
        .getInventory({ status: 'ACTIVE' })
        .then((res) => {
          if (res && res.success && res.inventory && res.inventory.length > 0) {
            setActiveLots(res.inventory);
            setSelectedLotId(res.inventory[0]._id);
            setCurrentAvailableQty(res.inventory[0].availableQuantityQuintals);
            setCurrentLotObj(res.inventory[0]);
          }
        })
        .catch((err) => console.warn('Fetch active lots error:', err));
    }
  }, [inventoryId]);

  const handleSelectLot = (lot) => {
    setSelectedLotId(lot._id);
    setCurrentAvailableQty(lot.availableQuantityQuintals);
    setCurrentLotObj(lot);
  };

  const parsedQty = parseFloat(quantity) || 0;
  const dispatchQtyQuintals = unit === 'MANN' ? parsedQty * 0.2 : parsedQty;
  const remainingStock = Math.max(0, currentAvailableQty - dispatchQtyQuintals);
  const isOverDispatched = dispatchQtyQuintals > currentAvailableQty;

  const handleDispatchAll = () => {
    if (unit === 'MANN') {
      setQuantity(String((currentAvailableQty * 5).toFixed(1)));
    } else {
      setQuantity(String(currentAvailableQty));
    }
  };

  const handleDispatchSubmit = async () => {
    if (!selectedLotId) {
      Alert.alert('Error', language === 'gu' ? 'કૃપા કરીને લોટ પસંદ કરો' : 'Please select an inventory lot.');
      return;
    }

    if (dispatchQtyQuintals <= 0) {
      Alert.alert(
        language === 'gu' ? 'અમાન્ય જથ્થો' : 'Invalid Quantity',
        language === 'gu' ? 'કૃપા કરીને શૂન્ય કરતાં વધુ જથ્થો દાખલ કરો.' : 'Please enter a quantity greater than zero.'
      );
      return;
    }

    if (isOverDispatched) {
      Alert.alert(
        language === 'gu' ? 'સ્ટોક કરતાં વધુ રવાનગી' : 'Exceeds Available Stock',
        language === 'gu'
          ? `તમારી પાસે માત્ર ${currentAvailableQty.toFixed(1)} ક્વિન્ટલ સ્ટોક ઉપલબ્ધ છે.`
          : `You cannot dispatch more than the available ${currentAvailableQty.toFixed(1)} Quintals.`
      );
      return;
    }

    if (!destinationName.trim()) {
      Alert.alert(
        language === 'gu' ? 'ગંતવ્ય સ્થળ જરૂરી છે' : 'Destination Required',
        language === 'gu' ? 'કૃપા કરીને મંડી અથવા વેપારીનું નામ લખો.' : 'Please enter destination mandi or buyer name.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        inventoryId: selectedLotId,
        dispatchedQuantity: dispatchQtyQuintals,
        destinationType,
        destinationName: destinationName.trim(),
        salePricePerQuintal: salePricePerQtl ? parseFloat(salePricePerQtl) : undefined,
        vehicleInfo: vehicleInfo.trim() || undefined,
        notes: notes.trim() || undefined,
        dispatchDate: new Date().toISOString(),
      };

      const res = await storageService.dispatchInventory(payload);
      if (res && res.success) {
        Alert.alert(
          language === 'gu' ? 'રવાનગી સફળતાપૂર્વક નોંધાઈ' : 'Dispatch Recorded Successfully',
          language === 'gu'
            ? `${dispatchQtyQuintals.toFixed(1)} ક્વિન્ટલ ઉપજ રવાના કરવામાં આવી છે. બાકી સ્ટોક: ${res.remainingBalance || remainingStock.toFixed(1)} ક્વિન્ટલ.`
            : `${dispatchQtyQuintals.toFixed(1)} Quintals dispatched. Remaining balance: ${res.remainingBalance || remainingStock.toFixed(1)} Quintals.`,
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('StorageInventory'),
            },
          ]
        );
      } else {
        Alert.alert('Dispatch Error', res?.message || 'Could not record dispatch.');
      }
    } catch (err) {
      console.warn('Dispatch error:', err);
      Alert.alert('Error', err?.response?.data?.message || err.message || 'Server error occurred.');
    } finally {
      setIsSubmitting(false);
    }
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
            {language === 'gu' ? 'ઉપજ રવાનગી નોંધણી' : language === 'hi' ? 'उपज डिस्पैच रिकॉर्ड' : 'Dispatch Produce'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {lotNumber || currentLotObj?.lotNumber || (language === 'gu' ? 'મંડી કે વેપારીને મોકલો' : 'Record sale/mandi dispatch')}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        
        {activeLots.length > 1 && !inventoryId && (
          <Card style={styles.card}>
            <Text style={styles.sectionTitle}>
              {language === 'gu' ? 'સ્ટોક લોટ પસંદ કરો' : 'Select Inventory Lot'}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.lotScroll}>
              {activeLots.map((lot) => (
                <TouchableOpacity
                  key={lot._id}
                  style={[styles.lotPill, selectedLotId === lot._id && styles.lotPillActive]}
                  onPress={() => handleSelectLot(lot)}
                >
                  <Text style={[styles.lotPillText, selectedLotId === lot._id && styles.lotPillTextActive]}>
                    {lot.cropName} ({lot.availableQuantityQuintals} Qtl)
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Card>
        )}

        <Card style={styles.overviewCard}>
          <View style={styles.overviewTop}>
            <View>
              <Text style={styles.cropTitle}>
                {cropName || currentLotObj?.cropName || 'Field Crop'} {variety || currentLotObj?.variety ? `(${variety || currentLotObj?.variety})` : ''}
              </Text>
              <Text style={styles.lotSub}>
                Lot: {lotNumber || currentLotObj?.lotNumber || 'Active Batch'} | {facilityName || currentLotObj?.facilityName}
              </Text>
            </View>
            <View style={styles.availBadge}>
              <Text style={styles.availBadgeLabel}>
                {language === 'gu' ? 'ઉપલબ્ધ સ્ટોક' : 'Available Stock'}
              </Text>
              <Text style={styles.availBadgeVal}>{currentAvailableQty.toFixed(1)} Qtl</Text>
              <Text style={styles.availBadgeSub}>({(currentAvailableQty * 5).toFixed(0)} Mann)</Text>
            </View>
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>
            {language === 'gu' ? '૧. રવાનગી જથ્થો' : language === 'hi' ? '1. डिस्पैच मात्रा' : '1. Dispatch Quantity'}
          </Text>

          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>
              {language === 'gu' ? 'કેટલો જથ્થો મોકલવો છે?' : 'Quantity to Dispatch'}
            </Text>
            
            <View style={styles.unitToggle}>
              <TouchableOpacity
                style={[styles.unitBtn, unit === 'QUINTAL' && styles.unitBtnActive]}
                onPress={() => setUnit('QUINTAL')}
              >
                <Text style={[styles.unitBtnText, unit === 'QUINTAL' && styles.unitBtnTextActive]}>
                  {language === 'gu' ? 'ક્વિન્ટલ' : 'Quintal'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.unitBtn, unit === 'MANN' && styles.unitBtnActive]}
                onPress={() => setUnit('MANN')}
              >
                <Text style={[styles.unitBtnText, unit === 'MANN' && styles.unitBtnTextActive]}>
                  {language === 'gu' ? 'મણ' : 'Mann (20kg)'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputRow}>
            <TextInput
              style={[styles.inputBox, isOverDispatched && styles.inputError]}
              keyboardType="numeric"
              value={quantity}
              onChangeText={setQuantity}
              placeholder="e.g. 20"
              placeholderTextColor={COLORS.textSecondary}
            />
            <TouchableOpacity style={styles.allBtn} onPress={handleDispatchAll}>
              <Text style={styles.allBtnText}>
                {language === 'gu' ? 'બધો સ્ટોક' : 'All Stock'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.balancePreview, isOverDispatched && styles.balanceError]}>
            <View style={styles.balanceRow}>
              <Text style={styles.balanceLabel}>
                {language === 'gu' ? 'રવાનગી બાદ બાકી રહેતો સ્ટોક:' : 'Remaining stock balance:'}
              </Text>
              <Text style={[styles.balanceVal, isOverDispatched && { color: '#dc2626' }]}>
                {isOverDispatched ? 'OVERLOAD' : `${remainingStock.toFixed(1)} Qtl (${(remainingStock * 5).toFixed(0)} Mann)`}
              </Text>
            </View>
            {isOverDispatched && (
              <Text style={styles.errorText}>
                {language === 'gu'
                  ? `ભૂલ: ઉપલબ્ધ સ્ટોક (${currentAvailableQty.toFixed(1)} ક્વિન્ટલ) કરતાં વધુ રવાનગી શક્ય નથી.`
                  : `Cannot dispatch more than ${currentAvailableQty.toFixed(1)} Quintals.`}
              </Text>
            )}
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>
            {language === 'gu' ? '૨. ગંતવ્ય સ્થળ અને વેચાણ વિગતો' : language === 'hi' ? '2. गंतव्य व विक्रय विवरण' : '2. Destination & Sale Details'}
          </Text>

          <Text style={styles.inputLabel}>
            {language === 'gu' ? 'ગંતવ્ય પ્રકાર' : 'Destination Type'}
          </Text>
          <View style={styles.destTypesGrid}>
            {DESTINATION_TYPES.map((dt) => {
              const isSelected = destinationType === dt.id;
              return (
                <TouchableOpacity
                  key={dt.id}
                  style={[styles.destTypePill, isSelected && styles.destTypePillActive]}
                  onPress={() => setDestinationType(dt.id)}
                >
                  <Text style={[styles.destTypePillText, isSelected && styles.destTypePillTextActive]}>
                    {language === 'gu' ? dt.labelGu : language === 'hi' ? dt.labelHi : dt.labelEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>
              {language === 'gu' ? 'યાર્ડ / વેપારીનું નામ *' : 'Mandi / Buyer / Mill Name *'}
            </Text>
            <TextInput
              style={styles.textInput}
              value={destinationName}
              onChangeText={setDestinationName}
              placeholder={
                language === 'gu' ? 'દા.ત. ગોંડલ APMC યાર્ડ અથવા રામજી ટ્રેડર્સ' : 'e.g. Gondal APMC Market Yard'
              }
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.inputLabel}>
                {language === 'gu' ? 'સોદા ભાવ (₹ પ્રતિ ક્વિન્ટલ - વૈકલ્પિક)' : 'Agreed Sale Price (₹/Quintal - Optional)'}
              </Text>
              {salePricePerQtl && dispatchQtyQuintals > 0 && (
                <Text style={styles.expectedRevenueText}>
                  ≈ ₹{Math.round(parseFloat(salePricePerQtl) * dispatchQtyQuintals).toLocaleString()}
                </Text>
              )}
            </View>
            <TextInput
              style={styles.textInput}
              keyboardType="numeric"
              value={salePricePerQtl}
              onChangeText={setSalePricePerQtl}
              placeholder="e.g. 6800"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>
              {language === 'gu' ? 'વાહન / ડ્રાઇવર વિગતો (વૈકલ્પિક)' : 'Vehicle / Driver Details (Optional)'}
            </Text>
            <TextInput
              style={styles.textInput}
              value={vehicleInfo}
              onChangeText={setVehicleInfo}
              placeholder="e.g. GJ-03-XX-1234 (Tractor)"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.inputLabel}>
              {language === 'gu' ? 'નોંધ / ગેટ પાસ નંબર' : 'Notes / Gate Pass Reference'}
            </Text>
            <TextInput
              style={[styles.textInput, { height: 60 }]}
              multiline
              value={notes}
              onChangeText={setNotes}
              placeholder={language === 'gu' ? 'કોઈ વધારાની નોંધ...' : 'Any remarks or memo number...'}
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>
        </Card>

        <TouchableOpacity
          style={[styles.submitBtn, (isSubmitting || isOverDispatched) && styles.submitBtnDisabled]}
          onPress={handleDispatchSubmit}
          disabled={isSubmitting || isOverDispatched}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-done" size={20} color="#fff" />
              <Text style={styles.submitBtnText}>
                {language === 'gu' ? 'રવાનગી કન્ફર્મ કરો' : language === 'hi' ? 'डिस्पैच पुष्टि करें' : 'Confirm Dispatch'}
              </Text>
            </>
          )}
        </TouchableOpacity>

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
  card: {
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
  lotScroll: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  lotPill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#f1f5f9',
    marginRight: SPACING.xs,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  lotPillActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  lotPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  lotPillTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  overviewCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
    backgroundColor: '#f8fafc',
  },
  overviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cropTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  lotSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  availBadge: {
    alignItems: 'flex-end',
  },
  availBadgeLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  availBadgeVal: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: '#15803d',
  },
  availBadgeSub: {
    fontSize: 10,
    color: '#166534',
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
    marginBottom: 4,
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
  inputRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  inputBox: {
    flex: 1,
    height: 44,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.sm,
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  inputError: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  allBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  allBtnText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primary,
  },
  balancePreview: {
    backgroundColor: '#f8fafc',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  balanceError: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  balanceVal: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: '#15803d',
  },
  errorText: {
    fontSize: 11,
    color: '#dc2626',
    marginTop: 4,
  },
  destTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SPACING.md,
  },
  destTypePill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  destTypePillActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  destTypePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.text,
  },
  destTypePillTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  formGroup: {
    marginBottom: SPACING.sm,
  },
  textInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.sm,
    height: 44,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  expectedRevenueText: {
    fontSize: 11,
    color: '#15803d',
    fontWeight: '700',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: BORDER_RADIUS.md,
    gap: 8,
  },
  submitBtnDisabled: {
    backgroundColor: '#94a3b8',
  },
  submitBtnText: {
    color: '#fff',
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
});

export default ProduceDispatchScreen;
