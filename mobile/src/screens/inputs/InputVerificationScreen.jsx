import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useLanguage } from '../../contexts/LanguageContext';
import { inputService } from '../../services/api';

export const InputVerificationScreen = ({ navigation }) => {
  const { t, language } = useLanguage();
  const insets = useSafeAreaInsets();
  const topSafeArea = Math.max(insets.top, Platform.OS === 'ios' ? 52 : (StatusBar.currentHeight || 24));

  const [category, setCategory] = useState('seed'); 
  const [productName, setProductName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [barcode, setBarcode] = useState('');

  const [isVerifying, setIsVerifying] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  const handleApplyPreset = (preset) => {
    setCategory(preset.category);
    setProductName(preset.productName);
    setManufacturer(preset.manufacturer);
    setBatchNumber(preset.batchNumber);
    setRegistrationNumber(preset.registrationNumber);
    setBarcode(preset.barcode || '');
  };

  const handleVerify = async () => {
    if (!productName.trim() && !registrationNumber.trim() && !batchNumber.trim() && !barcode.trim()) {
      Alert.alert(
        'Required Information',
        'Please enter at least a Product Name, Registration Number, or Batch Number to verify.'
      );
      return;
    }

    setIsVerifying(true);
    try {
      const res = await inputService.verifyInput({
        category,
        productName: productName.trim(),
        manufacturer: manufacturer.trim(),
        batchNumber: batchNumber.trim(),
        registrationNumber: registrationNumber.trim(),
        barcode: barcode.trim(),
      });

      if (res?.result) {
        navigation.navigate('InputResult', {
          verificationData: res.result,
          inputParams: {
            category,
            productName: productName.trim(),
            manufacturer: manufacturer.trim(),
            batchNumber: batchNumber.trim(),
            registrationNumber: registrationNumber.trim(),
            barcode: barcode.trim(),
          },
          verificationId: res.verificationId,
        });
      }
    } catch (err) {
      Alert.alert('Verification Failed', err.message || 'Unable to connect to verification registry.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleOpenScanner = async () => {
    if (!permission?.granted) {
      const permRes = await requestPermission();
      if (!permRes.granted) {
        Alert.alert('Camera Permission', 'Camera permission is required to scan product barcodes and QR codes.');
        return;
      }
    }
    setScannerVisible(true);
  };

  const handleBarcodeScanned = ({ data }) => {
    setScannerVisible(false);
    if (data) {
      setBarcode(data);
      Alert.alert('Scanned Code', `Barcode detected: ${data}`);
    }
  };

  const presets = [
    {
      label: 'Certified G.Cot.Hy-8 Cotton Seed',
      category: 'seed',
      productName: 'G.Cot.Hy-8',
      manufacturer: 'Gujarat State Seed Corporation (Gurjari)',
      batchNumber: 'GSSCA-COT-2025-01',
      registrationNumber: 'S.O. 438(E)',
    },
    {
      label: 'IFFCO Neem Coated Urea (FCO)',
      category: 'fertilizer',
      productName: 'Neem Coated Urea',
      manufacturer: 'IFFCO',
      batchNumber: 'B.No. 402/2026',
      registrationNumber: 'FCO/GJ/MFG/IFFCO-01',
    },
    {
      label: 'CIBRC Mancozeb 75 WP Fungicide',
      category: 'pesticide',
      productName: 'Mancozeb 75% WP',
      manufacturer: 'Indofil Industries Limited',
      batchNumber: 'IND-M45-884',
      registrationNumber: 'CIR-12845/2018/Mancozeb(WP)-340',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primaryText} />
        </TouchableOpacity>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.headerTitle}>{t('inputVerificationTitle')}</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {t('inputVerificationSubtitle')}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.complaintIconBtn}
          onPress={() => navigation.navigate('InputComplaint')}
          activeOpacity={0.7}
        >
          <Ionicons name="alert-circle" size={20} color="#DC2626" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.categoryTabs}>
          <TouchableOpacity
            style={[styles.catTab, category === 'seed' && styles.catTabActive]}
            onPress={() => setCategory('seed')}
            activeOpacity={0.8}
          >
            <Ionicons name="leaf" size={16} color={category === 'seed' ? COLORS.white : COLORS.primary} />
            <Text style={[styles.catTabText, category === 'seed' && styles.catTabTextActive]}>{t('catSeeds')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.catTab, category === 'fertilizer' && styles.catTabActive]}
            onPress={() => setCategory('fertilizer')}
            activeOpacity={0.8}
          >
            <Ionicons name="nutrition" size={16} color={category === 'fertilizer' ? COLORS.white : '#0284C7'} />
            <Text style={[styles.catTabText, category === 'fertilizer' && styles.catTabTextActive]}>{t('catFertilizers')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.catTab, category === 'pesticide' && styles.catTabActive]}
            onPress={() => setCategory('pesticide')}
            activeOpacity={0.8}
          >
            <Ionicons name="shield" size={16} color={category === 'pesticide' ? COLORS.white : '#7C3AED'} />
            <Text style={[styles.catTabText, category === 'pesticide' && styles.catTabTextActive]}>{t('catPesticides')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.presetsBox}>
          <Text style={styles.presetsLabel}>Quick Verification Presets (Tap to Test):</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetsRow}>
            {presets.map((p, idx) => (
              <TouchableOpacity
                key={String(idx)}
                style={styles.presetChip}
                onPress={() => handleApplyPreset(p)}
                activeOpacity={0.75}
              >
                <Text style={styles.presetChipText}>{p.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <Card style={styles.formCard}>
          <Text style={styles.formSectionTitle}>
            {category === 'seed' ? 'Certified Seed Details' : category === 'fertilizer' ? 'FCO Fertilizer Details' : 'CIBRC Pesticide Details'}
          </Text>

          <Text style={styles.fieldLabel}>{t('productNameLabel')} *</Text>
          <TextInput
            style={styles.inputField}
            placeholder={t('productNamePlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={productName}
            onChangeText={setProductName}
          />

          <Text style={styles.fieldLabel}>{t('manufacturerLabel')}</Text>
          <TextInput
            style={styles.inputField}
            placeholder={t('manufacturerPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={manufacturer}
            onChangeText={setManufacturer}
          />

          <Text style={styles.fieldLabel}>{t('batchNumberLabel')}</Text>
          <TextInput
            style={styles.inputField}
            placeholder={t('batchLotPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={batchNumber}
            onChangeText={setBatchNumber}
          />

          <Text style={styles.fieldLabel}>{t('registrationNumberLabel')}</Text>
          <TextInput
            style={styles.inputField}
            placeholder={t('registrationNumberPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={registrationNumber}
            onChangeText={setRegistrationNumber}
          />

          <Text style={styles.fieldLabel}>{t('barcodeLabel')}</Text>
          <View style={styles.barcodeInputRow}>
            <TextInput
              style={[styles.inputField, { flex: 1, marginTop: 0 }]}
              placeholder={t('barcodePlaceholder')}
              placeholderTextColor={COLORS.secondaryText}
              value={barcode}
              onChangeText={setBarcode}
            />
            <TouchableOpacity style={styles.scanIconButton} onPress={handleOpenScanner} activeOpacity={0.75}>
              <Ionicons name="qr-code-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <Button
            title={t('verifyInputNowBtn')}
            onPress={handleVerify}
            variant="primary"
            loading={isVerifying}
            icon={<Ionicons name="shield-checkmark" size={18} color={COLORS.white} />}
            style={{ height: 48, marginTop: SPACING.lg }}
          />
        </Card>

        <Card style={styles.governanceCard}>
          <View style={styles.govTopRow}>
            <Ionicons name="shield-outline" size={18} color="#15803D" />
            <Text style={styles.govTitle}>Statutory Indian Standards</Text>
          </View>
          <Text style={styles.govDesc}>
            {category === 'seed'
              ? 'Seeds are verified against GSSCA notifications under the Seeds Act, 1966. Certified blue tags ensure verified germination and genetic purity.'
              : category === 'fertilizer'
              ? 'Fertilizers are verified against Schedule I specifications of the Fertiliser (Control) Order, 1985. Packaging must state registered manufacturer and FCO license.'
              : 'Pesticides are cross-referenced with Central Insecticides Board & Registration Committee (CIBRC) registration numbers (CIR). Unregistered formulations are illegal.'}
          </Text>
        </Card>

        <TouchableOpacity
          style={styles.complaintShortcutCard}
          onPress={() => navigation.navigate('InputComplaint')}
          activeOpacity={0.88}
        >
          <View style={styles.complaintIconCircle}>
            <Ionicons name="warning" size={20} color="#DC2626" />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.complaintShortcutTitle}>{t('suspectCounterfeitBtn')}</Text>
            <Text style={styles.complaintShortcutDesc}>
              Log defective germination, adulterated fertilizer, or dealer overcharging in your diary.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={scannerVisible} animationType="slide" onRequestClose={() => setScannerVisible(false)}>
        <View style={[styles.scannerModalSafeArea, { paddingTop: topSafeArea }]}>
          <View style={styles.scannerModalHeader}>
            <TouchableOpacity onPress={() => setScannerVisible(false)} style={styles.modalCloseBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Ionicons name="close" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{t('scanBarcodeBtn')}</Text>
            <View style={{ width: 36 }} />
          </View>

          <View style={styles.cameraContainer}>
            <CameraView
              style={StyleSheet.absoluteFillObject}
              barcodeScannerSettings={{
                barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e'],
              }}
              onBarcodeScanned={handleBarcodeScanned}
            />
            
            <View style={styles.viewfinderBox}>
              <View style={[styles.cornerLine, styles.cornerTL]} />
              <View style={[styles.cornerLine, styles.cornerTR]} />
              <View style={[styles.cornerLine, styles.cornerBL]} />
              <View style={[styles.cornerLine, styles.cornerBR]} />
            </View>
            <Text style={styles.scannerInstructionText}>Align barcode or QR code on seed packet or bottle within frame</Text>
          </View>
        </View>
      </Modal>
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
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleGroup: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  complaintIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 100,
  },
  categoryTabs: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: BORDER_RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.md,
    gap: 4,
  },
  catTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  catTabActive: {
    backgroundColor: COLORS.darkGreen,
  },
  catTabText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  catTabTextActive: {
    color: COLORS.white,
  },
  presetsBox: {
    marginBottom: SPACING.md,
  },
  presetsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondaryText,
    marginBottom: 6,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetChip: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  presetChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.darkGreen,
  },
  formCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  formSectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginBottom: SPACING.sm,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginTop: 10,
    marginBottom: 4,
  },
  inputField: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    backgroundColor: COLORS.white,
  },
  barcodeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scanIconButton: {
    width: 42,
    height: 42,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  governanceCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
    backgroundColor: '#F0FDF4',
    borderColor: '#DCFCE7',
  },
  govTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  govTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  govDesc: {
    fontSize: 11,
    color: COLORS.primaryText,
    lineHeight: 18,
  },
  complaintShortcutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    marginBottom: SPACING.xl,
  },
  complaintIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  complaintShortcutTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: '#DC2626',
  },
  complaintShortcutDesc: {
    fontSize: 10,
    color: '#991B1B',
    marginTop: 2,
    lineHeight: 14,
  },
  scannerModalSafeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scannerModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    backgroundColor: 'rgba(0,0,0,0.85)',
    zIndex: 10,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    marginLeft: 12,
  },
  cameraContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewfinderBox: {
    width: 240,
    height: 240,
    position: 'relative',
  },
  cornerLine: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#22C55E',
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  scannerInstructionText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.xs,
    textAlign: 'center',
    marginTop: 24,
    paddingHorizontal: 32,
  },
});

export default InputVerificationScreen;
