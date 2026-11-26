import React, { useState } from 'react';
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
import { storageService } from '../../services/api';

export const AddHarvestScreen = ({ navigation }) => {
  const { t, language } = useLanguage();

  const [cropId, setCropId] = useState('cotton');
  const [variety, setVariety] = useState('');
  const [harvestedQuantity, setHarvestedQuantity] = useState('');
  const [unit, setUnit] = useState('quintal');
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentStorageLocation, setCurrentStorageLocation] = useState('Farm Godown');
  const [moisturePercentage, setMoisturePercentage] = useState('');
  const [qualityCondition, setQualityCondition] = useState('FAQ');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const crops = [
    { id: 'cotton', name: 'Cotton', nameGu: 'કપાસ', nameHi: 'कपास' },
    { id: 'groundnut', name: 'Groundnut', nameGu: 'મગફળી', nameHi: 'मूंगफली' },
    { id: 'wheat', name: 'Wheat', nameGu: 'ઘઉં', nameHi: 'गेहूं' },
    { id: 'cumin', name: 'Cumin', nameGu: 'જીરું', nameHi: 'जीरा' },
    { id: 'castor', name: 'Castor', nameGu: 'એરંડા', nameHi: 'अरंडी' },
    { id: 'paddy', name: 'Paddy', nameGu: 'ડાંગર', nameHi: 'धान' },
    { id: 'mustard', name: 'Mustard', nameGu: 'રાયડો', nameHi: 'सरसों' },
    { id: 'sesame', name: 'Sesame', nameGu: 'તલ', nameHi: 'तिल' },
    { id: 'chana', name: 'Gram (Chana)', nameGu: 'ચણા', nameHi: 'चना' },
    { id: 'tuver', name: 'Pigeon Pea (Tuver)', nameGu: 'તુવેર', nameHi: 'तुअर' },
  ];

  const units = [
    { id: 'quintal', label: 'Quintals (100 kg)' },
    { id: 'mann', label: 'Mann (~20 kg)' },
    { id: 'tonne', label: 'Tonnes (1000 kg)' },
    { id: 'kg', label: 'Kilograms (kg)' },
  ];

  const qualities = [
    { id: 'GRADE_A', label: 'Grade A (Premium / Export)' },
    { id: 'GRADE_B', label: 'Grade B (Good Quality)' },
    { id: 'FAQ', label: 'FAQ (Fair Average Quality)' },
    { id: 'DAMAGED', label: 'Damaged / Wet Grain' },
  ];

  const storageLocations = [
    'Farm Godown',
    'Open Farm Shed',
    'Home Storage Room',
    'Metallic Grain Bin',
    'APMC Yard Waiting Shed',
  ];

  const handleSubmit = async () => {
    const qty = parseFloat(harvestedQuantity);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid harvested quantity greater than 0.');
      return;
    }

    if (!harvestDate || isNaN(new Date(harvestDate).getTime())) {
      Alert.alert('Validation Error', 'Please enter a valid harvest date (YYYY-MM-DD).');
      return;
    }

    if (new Date(harvestDate) > new Date()) {
      Alert.alert('Validation Error', 'Harvest date cannot be in the future.');
      return;
    }

    let moistureVal = null;
    if (moisturePercentage.trim()) {
      moistureVal = parseFloat(moisturePercentage);
      if (isNaN(moistureVal) || moistureVal < 0 || moistureVal > 100) {
        Alert.alert('Validation Error', 'Moisture percentage must be between 0% and 100%.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const selectedCropObj = crops.find((c) => c.id === cropId);
      const res = await storageService.createHarvest({
        cropId,
        cropName: selectedCropObj ? selectedCropObj.name : cropId,
        variety,
        harvestedQuantity: qty,
        unit,
        harvestDate,
        currentStorageLocation,
        moisturePercentage: moistureVal,
        qualityCondition,
        notes,
      });

      if (res && res.success) {
        Alert.alert('Success', 'Harvest record registered successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err) {
      Alert.alert('Registration Error', err.message || 'Could not register harvest');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('addHarvestBtn')}</Text>
          <Text style={styles.headerSubtitle}>Record Harvested Crop Yield</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Card style={styles.formCard}>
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

          <Text style={[styles.fieldLabel, { marginTop: SPACING.md }]}>Crop Variety / Hybrid</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g. Shankar-6, GG-20, Lokwan, GC-4"
            value={variety}
            onChangeText={setVariety}
          />

          <View style={styles.qtyRow}>
            <View style={{ flex: 1.2, marginRight: SPACING.sm }}>
              <Text style={styles.fieldLabel}>Harvested Quantity</Text>
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                placeholder="e.g. 50"
                value={harvestedQuantity}
                onChangeText={setHarvestedQuantity}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Unit</Text>
              <View style={styles.unitSelector}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 4 }}>
                  {units.map((u) => (
                    <TouchableOpacity
                      key={u.id}
                      style={[styles.unitBtn, unit === u.id && styles.unitBtnActive]}
                      onPress={() => setUnit(u.id)}
                    >
                      <Text style={[styles.unitBtnText, unit === u.id && styles.unitBtnTextActive]}>
                        {u.id.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
          </View>
          <Text style={styles.helperText}>Quantities are automatically converted to standard Quintals.</Text>
        </Card>

        <Card style={styles.formCard}>
          <Text style={styles.fieldLabel}>Harvest Date (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.textInput}
            placeholder="YYYY-MM-DD"
            value={harvestDate}
            onChangeText={setHarvestDate}
          />

          <Text style={[styles.fieldLabel, { marginTop: SPACING.md }]}>Current Temporary Location</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {storageLocations.map((loc) => {
              const isSelected = currentStorageLocation === loc;
              return (
                <TouchableOpacity
                  key={loc}
                  style={[styles.smallChip, isSelected && styles.smallChipActive]}
                  onPress={() => setCurrentStorageLocation(loc)}
                >
                  <Text style={[styles.smallChipText, isSelected && styles.smallChipTextActive]}>
                    {loc}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={[styles.fieldLabel, { marginTop: SPACING.md }]}>
            {t('moistureContentLabel')} (Optional)
          </Text>
          <TextInput
            style={styles.textInput}
            keyboardType="numeric"
            placeholder="e.g. 8.5 (Leave blank if not measured)"
            value={moisturePercentage}
            onChangeText={setMoisturePercentage}
          />
          <Text style={styles.helperText}>
            Accurate moisture measurements allow the Storage Advisor to prevent aflatoxin and heating hazards.
          </Text>

          <Text style={[styles.fieldLabel, { marginTop: SPACING.md }]}>Produce Quality & Grade</Text>
          <View style={{ gap: 6 }}>
            {qualities.map((q) => {
              const isSelected = qualityCondition === q.id;
              return (
                <TouchableOpacity
                  key={q.id}
                  style={[styles.qualitySelectRow, isSelected && styles.qualitySelectRowActive]}
                  onPress={() => setQualityCondition(q.id)}
                >
                  <Ionicons
                    name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                    size={16}
                    color={isSelected ? COLORS.primary : '#9E9E9E'}
                  />
                  <Text style={[styles.qualitySelectText, isSelected && styles.qualitySelectTextActive]}>
                    {q.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.fieldLabel, { marginTop: SPACING.md }]}>Farmer Notes / Field Observation</Text>
          <TextInput
            style={[styles.textInput, { height: 60, textAlignVertical: 'top' }]}
            multiline
            numberOfLines={3}
            placeholder="e.g. Sown in Kharif, harvested dry, stored in clean jute bags."
            value={notes}
            onChangeText={setNotes}
            maxLength={300}
          />

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.submitBtnText}>Register Harvest Record</Text>
            )}
          </TouchableOpacity>
        </Card>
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
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  chipRow: {
    gap: 6,
    paddingBottom: 4,
  },
  cropChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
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
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  cropChipTextActive: {
    color: '#FFFFFF',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: '#FAFAFA',
  },
  qtyRow: {
    flexDirection: 'row',
    marginTop: SPACING.md,
  },
  unitSelector: {
    height: 42,
    justifyContent: 'center',
  },
  unitBtn: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  unitBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  unitBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  unitBtnTextActive: {
    color: '#FFFFFF',
  },
  helperText: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 4,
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
  qualitySelectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  qualitySelectRowActive: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  qualitySelectText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  qualitySelectTextActive: {
    color: '#15803D',
    fontWeight: '700',
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default AddHarvestScreen;
