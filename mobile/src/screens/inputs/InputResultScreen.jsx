import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useLanguage } from '../../contexts/LanguageContext';

export const InputResultScreen = ({ route, navigation }) => {
  const { verificationData, inputParams, verificationId } = route?.params || {};
  const { t, language } = useLanguage();

  if (!verificationData) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No verification data available.</Text>
          <Button title="Go Back" onPress={() => navigation.goBack()} variant="primary" style={{ marginTop: 12 }} />
        </View>
      </SafeAreaView>
    );
  }

  const status = verificationData.verificationStatus;

  const localizedTitle =
    language === 'gu' && verificationData.statusTitle?.gu
      ? verificationData.statusTitle.gu
      : language === 'hi' && verificationData.statusTitle?.hi
      ? verificationData.statusTitle.hi
      : verificationData.statusTitle?.en || status;

  const localizedExplanation =
    language === 'gu' && verificationData.statusExplanation?.gu
      ? verificationData.statusExplanation.gu
      : language === 'hi' && verificationData.statusExplanation?.hi
      ? verificationData.statusExplanation.hi
      : verificationData.statusExplanation?.en || '';

  const isVerified = status === 'VERIFIED_REFERENCE';
  const isMismatch = status === 'INFORMATION_MISMATCH';
  const isNotFound = status === 'NOT_FOUND';

  const statusColor = isVerified ? '#15803D' : isMismatch ? '#D97706' : isNotFound ? '#DC2626' : '#4B5563';
  const statusBg = isVerified ? '#DCFCE7' : isMismatch ? '#FEF3C7' : isNotFound ? '#FEE2E2' : '#F3F4F6';
  const statusIcon = isVerified
    ? 'checkmark-circle'
    : isMismatch
    ? 'warning'
    : isNotFound
    ? 'close-circle'
    : 'help-circle';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primaryText} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('verificationResultTitle')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={[styles.statusHeroCard, { backgroundColor: statusBg, borderColor: statusColor }]}>
          <View style={styles.statusHeroTop}>
            <Ionicons name={statusIcon} size={32} color={statusColor} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.statusHeroPill, { color: statusColor }]}>
                {status.replace('_', ' ')}
              </Text>
              <Text style={[styles.statusHeroTitle, { color: statusColor }]}>{localizedTitle}</Text>
            </View>
          </View>
          <Text style={styles.statusHeroDesc}>{localizedExplanation}</Text>
        </View>

        <Card style={styles.card}>
          <Text style={styles.cardHeading}>Submitted Product Credentials</Text>
          <View style={styles.snapshotGrid}>
            <View style={styles.snapshotRow}>
              <Text style={styles.snapshotLabel}>Category:</Text>
              <Text style={styles.snapshotVal}>{String(inputParams?.category || 'input').toUpperCase()}</Text>
            </View>
            <View style={styles.snapshotRow}>
              <Text style={styles.snapshotLabel}>Product Name:</Text>
              <Text style={styles.snapshotVal}>{inputParams?.productName || '—'}</Text>
            </View>
            {inputParams?.manufacturer ? (
              <View style={styles.snapshotRow}>
                <Text style={styles.snapshotLabel}>Brand / Manufacturer:</Text>
                <Text style={styles.snapshotVal}>{inputParams.manufacturer}</Text>
              </View>
            ) : null}
            {inputParams?.batchNumber ? (
              <View style={styles.snapshotRow}>
                <Text style={styles.snapshotLabel}>Batch / Lot No:</Text>
                <Text style={styles.snapshotVal}>{inputParams.batchNumber}</Text>
              </View>
            ) : null}
            {inputParams?.registrationNumber ? (
              <View style={styles.snapshotRow}>
                <Text style={styles.snapshotLabel}>Registration / CIR:</Text>
                <Text style={styles.snapshotVal}>{inputParams.registrationNumber}</Text>
              </View>
            ) : null}
          </View>
        </Card>

        {verificationData.matchingFields?.length > 0 && (
          <Card style={styles.card}>
            <View style={styles.headingRow}>
              <Ionicons name="checkmark-done-circle" size={18} color="#15803D" />
              <Text style={[styles.cardHeading, { color: '#15803D', marginBottom: 0 }]}>
                {t('matchingFieldsHeading')}
              </Text>
            </View>
            {verificationData.matchingFields.map((field, fIdx) => (
              <View key={String(fIdx)} style={styles.bulletRow}>
                <Ionicons name="checkmark" size={14} color="#15803D" />
                <Text style={styles.bulletText}>{field}</Text>
              </View>
            ))}
          </Card>
        )}

        {verificationData.discrepancies?.length > 0 && (
          <Card style={[styles.card, { borderColor: '#FCA5A5' }]}>
            <View style={styles.headingRow}>
              <Ionicons name="alert-circle" size={18} color="#DC2626" />
              <Text style={[styles.cardHeading, { color: '#DC2626', marginBottom: 0 }]}>
                {t('discrepanciesHeading')}
              </Text>
            </View>
            {verificationData.discrepancies.map((disc, dIdx) => (
              <View key={String(dIdx)} style={styles.bulletRow}>
                <Ionicons name="close" size={14} color="#DC2626" />
                <Text style={[styles.bulletText, { color: '#991B1B' }]}>{disc}</Text>
              </View>
            ))}
          </Card>
        )}

        {verificationData.sourceReference && (
          <Card style={styles.card}>
            <Text style={styles.cardHeading}>Statutory Regulatory Reference</Text>
            <View style={styles.sourceBox}>
              <Text style={styles.sourceName}>{verificationData.sourceReference.name}</Text>
              <Text style={styles.sourceOrg}>Authority: {verificationData.sourceReference.organization}</Text>
              <Text style={styles.sourceAct}>Act: {verificationData.sourceReference.regulatoryAct}</Text>
              {verificationData.sourceReference.officialPortalUrl && (
                <TouchableOpacity
                  style={styles.sourceLink}
                  onPress={() => Linking.openURL(verificationData.sourceReference.officialPortalUrl)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="open-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.sourceLinkText}>
                    Verify on {verificationData.sourceReference.officialPortalUrl.replace('https://', '').replace('http://', '')}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </Card>
        )}

        <Card style={styles.disclaimerCard}>
          <View style={styles.disclaimerTopRow}>
            <Ionicons name="shield-outline" size={16} color="#B45309" />
            <Text style={styles.disclaimerTitle}>Forensic Assay Disclaimer</Text>
          </View>
          <Text style={styles.disclaimerText}>{t('forensicDisclaimerNotice')}</Text>
        </Card>

        <View style={styles.actionsContainer}>
          <Button
            title={t('suspectCounterfeitBtn')}
            onPress={() =>
              navigation.navigate('InputComplaint', {
                prefill: {
                  category: inputParams?.category,
                  productName: inputParams?.productName,
                  brandOrManufacturer: inputParams?.manufacturer,
                  batchNumber: inputParams?.batchNumber,
                  verificationId,
                },
              })
            }
            variant="outline"
            icon={<Ionicons name="warning-outline" size={18} color={COLORS.primary} />}
            style={{ height: 48, marginBottom: 12 }}
          />

          <Button
            title="Verify Another Input"
            onPress={() => navigation.goBack()}
            variant="primary"
            icon={<Ionicons name="scan-outline" size={18} color={COLORS.white} />}
            style={{ height: 48 }}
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
  headerTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginLeft: 12,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 100,
  },
  statusHeroCard: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1.5,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  statusHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusHeroPill: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  statusHeroTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    marginTop: 2,
  },
  statusHeroDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    lineHeight: 18,
    marginTop: 8,
  },
  card: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardHeading: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  snapshotGrid: {
    gap: 6,
  },
  snapshotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  snapshotLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  snapshotVal: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    fontWeight: '700',
    maxWidth: '60%',
    textAlign: 'right',
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 4,
  },
  bulletText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    flex: 1,
    lineHeight: 16,
  },
  sourceBox: {
    backgroundColor: '#F8FAFC',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sourceName: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  sourceOrg: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  sourceAct: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  sourceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  sourceLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  disclaimerCard: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  disclaimerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  disclaimerTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#B45309',
    textTransform: 'uppercase',
  },
  disclaimerText: {
    fontSize: 10,
    color: '#92400E',
    lineHeight: 16,
  },
  actionsContainer: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.xl,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.secondaryText,
  },
});

export default InputResultScreen;
