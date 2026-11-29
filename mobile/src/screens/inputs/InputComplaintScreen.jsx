import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useLanguage } from '../../contexts/LanguageContext';
import { inputService } from '../../services/api';

export const InputComplaintScreen = ({ route, navigation }) => {
  const { prefill } = route?.params || {};
  const { t, language } = useLanguage();

  const [category, setCategory] = useState(prefill?.category || 'pesticide');
  const [productName, setProductName] = useState(prefill?.productName || '');
  const [brandOrManufacturer, setBrandOrManufacturer] = useState(prefill?.brandOrManufacturer || '');
  const [batchNumber, setBatchNumber] = useState(prefill?.batchNumber || '');
  const [sellerName, setSellerName] = useState('');
  const [sellerAddressOrVillage, setSellerAddressOrVillage] = useState('');
  const [billNumber, setBillNumber] = useState('');
  const [issueType, setIssueType] = useState('suspected_counterfeit');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const issueTypes = [
    { id: 'suspected_counterfeit', label: t('issueSuspectedCounterfeit') },
    { id: 'poor_germination', label: t('issuePoorGermination') },
    { id: 'adulterated_fertilizer', label: t('issueAdulteratedFertilizer') },
    { id: 'ineffective_pesticide', label: t('issueIneffectivePesticide') },
    { id: 'overcharging_mrp', label: t('issueOvercharging') },
    { id: 'expired_product', label: t('issueExpiredProduct') },
    { id: 'no_receipt_given', label: t('issueNoReceipt') },
    { id: 'other', label: t('issueOther') },
  ];

  const handleSubmitComplaint = async () => {
    if (!productName.trim()) {
      Alert.alert('Required Field', 'Please enter the product name.');
      return;
    }
    if (description.trim().length < 10) {
      Alert.alert('Description Too Short', 'Please provide a detailed description of the issue (at least 10 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await inputService.recordComplaint({
        category,
        productName: productName.trim(),
        brandOrManufacturer: brandOrManufacturer.trim(),
        batchNumber: batchNumber.trim(),
        sellerName: sellerName.trim(),
        sellerAddressOrVillage: sellerAddressOrVillage.trim(),
        billNumber: billNumber.trim(),
        issueType,
        description: description.trim(),
        verificationId: prefill?.verificationId || null,
      });

      if (res?.success) {
        Alert.alert(
          t('complaintSavedSuccess'),
          language === 'gu'
            ? 'ફરિયાદ તમારી કિસાન ડાયરીમાં નોંધાઈ ગઈ છે. કાનૂની પગલાં માટે તમારા બિલ સાથે જિલ્લા ખેતીવાડી અધિકારી (DAO) નો સંપર્ક કરો.'
            : language === 'hi'
            ? 'शिकायत आपकी किसान डायरी में दर्ज हो गई है। कानूनी कार्रवाई के लिए बिल के साथ जिला कृषि अधिकारी (DAO) से संपर्क करें।'
            : 'Complaint logged in your farm diary. For formal statutory action, present your bill and sealed sample to the District Agriculture Officer (DAO).',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to record complaint.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primaryText} />
        </TouchableOpacity>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.headerTitle}>{t('complaintReportTitle')}</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {t('complaintReportSubtitle')}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.guidanceBanner}>
          <Ionicons name="information-circle" size={20} color="#B45309" />
          <Text style={styles.guidanceBannerText}>
            {t('daoGrievanceDesc')}
          </Text>
        </View>

        <Card style={styles.formCard}>
          <Text style={styles.formSectionTitle}>Product & Defect Information</Text>

          <Text style={styles.fieldLabel}>Product Category *</Text>
          <View style={styles.catChipsRow}>
            {['seed', 'fertilizer', 'pesticide'].map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.catChip, category === c && styles.catChipSelected]}
                onPress={() => setCategory(c)}
              >
                <Text style={[styles.catChipText, category === c && styles.catChipTextSelected]}>
                  {c === 'seed' ? t('catSeeds') : c === 'fertilizer' ? t('catFertilizers') : t('catPesticides')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>{t('productNameLabel')} *</Text>
          <TextInput
            style={styles.textInput}
            placeholder={t('productNamePlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={productName}
            onChangeText={setProductName}
          />

          <Text style={styles.fieldLabel}>{t('manufacturerLabel')}</Text>
          <TextInput
            style={styles.textInput}
            placeholder={t('manufacturerPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={brandOrManufacturer}
            onChangeText={setBrandOrManufacturer}
          />

          <Text style={styles.fieldLabel}>{t('batchNumberLabel')}</Text>
          <TextInput
            style={styles.textInput}
            placeholder={t('batchLotPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={batchNumber}
            onChangeText={setBatchNumber}
          />

          <Text style={styles.fieldLabel}>{t('issueTypeLabel')} *</Text>
          <View style={styles.issueGrid}>
            {issueTypes.map((it) => {
              const isSel = issueType === it.id;
              return (
                <TouchableOpacity
                  key={it.id}
                  style={[styles.issueChip, isSel && styles.issueChipSelected]}
                  onPress={() => setIssueType(it.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isSel ? 'radio-button-on' : 'radio-button-off'}
                    size={14}
                    color={isSel ? COLORS.white : COLORS.secondaryText}
                  />
                  <Text style={[styles.issueChipText, isSel && styles.issueChipTextSelected]}>{it.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.formSectionTitle, { marginTop: SPACING.md }]}>Dealer & Bill Information</Text>

          <Text style={styles.fieldLabel}>{t('sellerNameLabel')}</Text>
          <TextInput
            style={styles.textInput}
            placeholder={t('sellerNamePlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={sellerName}
            onChangeText={setSellerName}
          />

          <Text style={styles.fieldLabel}>{t('sellerAddressLabel')}</Text>
          <TextInput
            style={styles.textInput}
            placeholder={t('sellerAddressPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={sellerAddressOrVillage}
            onChangeText={setSellerAddressOrVillage}
          />

          <Text style={styles.fieldLabel}>{t('billNumberLabel')}</Text>
          <TextInput
            style={styles.textInput}
            placeholder={t('billNumberPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={billNumber}
            onChangeText={setBillNumber}
          />

          <Text style={styles.fieldLabel}>{t('issueDescriptionLabel')} *</Text>
          <TextInput
            style={[styles.textInput, { height: 90, textAlignVertical: 'top' }]}
            placeholder={t('issueDescriptionPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <Button
            title={t('recordComplaintBtn')}
            onPress={handleSubmitComplaint}
            variant="primary"
            loading={isSubmitting}
            icon={<Ionicons name="save-outline" size={18} color={COLORS.white} />}
            style={{ height: 48, marginTop: SPACING.lg }}
          />
        </Card>

        <Card style={styles.escalationCard}>
          <Text style={styles.escalationTitle}>{t('daoGrievanceTitle')}</Text>

          <View style={styles.authorityRow}>
            <Ionicons name="business" size={18} color={COLORS.primary} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.authorityName}>District Agriculture Officer (DAO)</Text>
              <Text style={styles.authorityDesc}>
                Contact your District Panchayat Agriculture Branch. The DAO is the designated Seed Inspector, Fertilizer Inspector, and Insecticide Inspector empowered to seize counterfeit stocks.
              </Text>
            </View>
          </View>

          <View style={styles.authorityRow}>
            <Ionicons name="call" size={18} color="#2563EB" />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.authorityName}>National Consumer Helpline (Toll Free)</Text>
              <Text style={styles.authorityDesc}>Dial 1915 or file on consumerhelpline.gov.in for defective goods or overcharging above MRP.</Text>
            </View>
            <TouchableOpacity style={styles.callPill} onPress={() => Linking.openURL('tel:1915')}>
              <Text style={styles.callPillText}>Dial 1915</Text>
            </TouchableOpacity>
          </View>
        </Card>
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
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 100,
  },
  guidanceBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFBEB',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    gap: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: SPACING.md,
  },
  guidanceBannerText: {
    flex: 1,
    fontSize: 11,
    color: '#92400E',
    lineHeight: 16,
  },
  formCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  formSectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginTop: 10,
    marginBottom: 4,
  },
  catChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  catChip: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catChipSelected: {
    backgroundColor: COLORS.darkGreen,
    borderColor: COLORS.darkGreen,
  },
  catChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  catChipTextSelected: {
    color: COLORS.white,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    backgroundColor: COLORS.white,
  },
  issueGrid: {
    gap: 6,
    marginTop: 4,
  },
  issueChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  issueChipSelected: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  issueChipText: {
    fontSize: 11,
    color: COLORS.primaryText,
    fontWeight: '600',
  },
  issueChipTextSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  escalationCard: {
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    backgroundColor: '#F8FAFC',
  },
  escalationTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  authorityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  authorityName: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  authorityDesc: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
    lineHeight: 16,
  },
  callPill: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'center',
    marginLeft: 6,
  },
  callPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
  },
});

export default InputComplaintScreen;
