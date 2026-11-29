import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { schemeService } from '../../services/api';
import { getSchemeById } from '../../data/governmentSchemes';

export const SchemeDetailScreen = ({ route, navigation }) => {
  const { schemeId } = route?.params || {};
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [scheme, setScheme] = useState(getSchemeById(schemeId));
  const [isSaved, setIsSaved] = useState(false);
  const [eligibilityResult, setEligibilityResult] = useState(null);
  const [additionalInputs, setAdditionalInputs] = useState({});
  const [isCheckingElig, setIsCheckingElig] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await schemeService.getSchemeDetails(schemeId);
        if (res?.scheme) {
          setScheme(res.scheme);
        }
        if (res?.userTracking) {
          setIsSaved(res.userTracking.isSaved);
        }

        const elig = await schemeService.checkEligibility(schemeId, additionalInputs);
        if (elig?.evaluation) {
          setEligibilityResult(elig.evaluation);
        }
      } catch (err) {
        console.warn('Error fetching scheme details:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetails();
  }, [schemeId]);

  const handleToggleSave = async () => {
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    try {
      await schemeService.toggleSaveScheme(schemeId, nextSaved);
      Alert.alert(
        nextSaved ? t('saveSchemeBtn') : 'Removed',
        nextSaved
          ? 'Scheme saved to your farmer desk. You can now track required documents and application status.'
          : 'Scheme removed from saved list.'
      );
    } catch (err) {
      console.warn('Failed to toggle save:', err);
    }
  };

  const handleRecheckEligibility = async (updatedInputs) => {
    setIsCheckingElig(true);
    try {
      const elig = await schemeService.checkEligibility(schemeId, updatedInputs);
      if (elig?.evaluation) {
        setEligibilityResult(elig.evaluation);
      }
    } catch (err) {
      console.warn('Eligibility recheck failed:', err);
    } finally {
      setIsCheckingElig(false);
    }
  };

  const handleOpenPortal = () => {
    if (scheme?.officialPortalUrl) {
      Linking.openURL(scheme.officialPortalUrl).catch(() => {
        Alert.alert('Error', 'Unable to open external official portal.');
      });
    }
  };

  const handleCallHelpline = () => {
    const phone = scheme?.officialContact?.helplinePhone?.split('/')[0]?.trim();
    if (phone) {
      Linking.openURL(`tel:${phone}`).catch(() => {
        Alert.alert('Helpline', `Helpline number: ${phone}`);
      });
    }
  };

  if (!scheme) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundText}>Scheme not found.</Text>
          <Button title="Go Back" onPress={() => navigation.goBack()} variant="primary" style={{ marginTop: 12 }} />
        </View>
      </SafeAreaView>
    );
  }

  const localizedName =
    language === 'gu' && scheme.nameGu ? scheme.nameGu : language === 'hi' && scheme.nameHi ? scheme.nameHi : scheme.name;
  const localizedDept =
    language === 'gu' && scheme.department?.gu
      ? scheme.department.gu
      : language === 'hi' && scheme.department?.hi
      ? scheme.department.hi
      : scheme.department?.en || '';
  const localizedBenefits =
    language === 'gu' && scheme.benefits?.gu
      ? scheme.benefits.gu
      : language === 'hi' && scheme.benefits?.hi
      ? scheme.benefits.hi
      : scheme.benefits?.en || '';
  const localizedProcess =
    language === 'gu' && scheme.applicationProcess?.gu
      ? scheme.applicationProcess.gu
      : language === 'hi' && scheme.applicationProcess?.hi
      ? scheme.applicationProcess.hi
      : scheme.applicationProcess?.en || '';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primaryText} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {localizedName}
        </Text>
        <TouchableOpacity style={styles.saveIconButton} onPress={handleToggleSave} activeOpacity={0.7}>
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={22}
            color={isSaved ? COLORS.primary : COLORS.secondaryText}
          />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.heroCard}>
          <View style={styles.categoryTagRow}>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryPillText}>
                {scheme.category === 'state_gujarat'
                  ? 'Gujarat i-Khedut'
                  : scheme.category === 'insurance'
                  ? 'Crop Insurance'
                  : scheme.category === 'credit'
                  ? 'Kisan Credit'
                  : 'Central Govt'}
              </Text>
            </View>
            <View style={styles.verifiedPill}>
              <Ionicons name="shield-checkmark" size={12} color="#15803D" />
              <Text style={styles.verifiedPillText}>Gazette Verified</Text>
            </View>
          </View>

          <Text style={styles.schemeTitle}>{localizedName}</Text>
          <Text style={styles.departmentText}>{localizedDept}</Text>

          <View style={styles.benefitHighlightBox}>
            <Ionicons name="cash" size={20} color="#15803D" />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.benefitHighlightLabel}>Financial Assistance</Text>
              <Text style={styles.benefitHighlightVal}>{scheme.financialAssistance}</Text>
            </View>
          </View>

          <View style={styles.actionButtonsRow}>
            <TouchableOpacity style={styles.portalActionBtn} onPress={handleOpenPortal} activeOpacity={0.85}>
              <Ionicons name="globe-outline" size={16} color={COLORS.white} />
              <Text style={styles.portalActionText}>{t('openOfficialPortalBtn')}</Text>
              <Ionicons name="open-outline" size={14} color={COLORS.white} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveActionBtn} onPress={handleToggleSave} activeOpacity={0.85}>
              <Ionicons
                name={isSaved ? 'checkmark-circle' : 'bookmark-outline'}
                size={16}
                color={isSaved ? '#15803D' : COLORS.primaryText}
              />
              <Text style={[styles.saveActionText, isSaved && { color: '#15803D', fontWeight: '700' }]}>
                {isSaved ? t('savedSchemeBtn') : t('saveSchemeBtn')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Card style={styles.eligibilityCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="calculator-outline" size={20} color={COLORS.primary} />
            <Text style={styles.cardSectionTitle}>{t('checkEligibilityTitle')}</Text>
          </View>

          <Text style={styles.eligibilityNotice}>{t('eligibilityGuideNotice')}</Text>

          {eligibilityResult && (
            <View style={styles.eligResultContainer}>
              <View
                style={[
                  styles.eligStatusBanner,
                  eligibilityResult.status === 'POTENTIALLY_ELIGIBLE'
                    ? styles.statusBannerGreen
                    : eligibilityResult.status === 'MORE_INFO_REQUIRED'
                    ? styles.statusBannerAmber
                    : styles.statusBannerRed,
                ]}
              >
                <Ionicons
                  name={
                    eligibilityResult.status === 'POTENTIALLY_ELIGIBLE'
                      ? 'checkmark-circle'
                      : eligibilityResult.status === 'MORE_INFO_REQUIRED'
                      ? 'help-circle'
                      : 'close-circle'
                  }
                  size={20}
                  color={
                    eligibilityResult.status === 'POTENTIALLY_ELIGIBLE'
                      ? '#15803D'
                      : eligibilityResult.status === 'MORE_INFO_REQUIRED'
                      ? '#D97706'
                      : '#DC2626'
                  }
                />
                <Text
                  style={[
                    styles.eligStatusTitle,
                    {
                      color:
                        eligibilityResult.status === 'POTENTIALLY_ELIGIBLE'
                          ? '#15803D'
                          : eligibilityResult.status === 'MORE_INFO_REQUIRED'
                          ? '#D97706'
                          : '#DC2626',
                    },
                  ]}
                >
                  {eligibilityResult.status === 'POTENTIALLY_ELIGIBLE'
                    ? t('statusPotentiallyEligible')
                    : eligibilityResult.status === 'MORE_INFO_REQUIRED'
                    ? t('statusMoreInfoRequired')
                    : t('statusAppearsNotEligible')}
                </Text>
              </View>

              <Text style={styles.eligExplanation}>
                {language === 'gu' && eligibilityResult.summaryExplanation?.gu
                  ? eligibilityResult.summaryExplanation.gu
                  : language === 'hi' && eligibilityResult.summaryExplanation?.hi
                  ? eligibilityResult.summaryExplanation.hi
                  : eligibilityResult.summaryExplanation?.en || ''}
              </Text>

              {eligibilityResult.matchedConditions?.length > 0 && (
                <View style={styles.matchedConditionsBox}>
                  <Text style={styles.matchedConditionsTitle}>Satisfied Profile Criteria:</Text>
                  {eligibilityResult.matchedConditions.map((mc, mIdx) => (
                    <View key={String(mIdx)} style={styles.conditionRow}>
                      <Ionicons name="checkmark-done" size={14} color="#15803D" />
                      <Text style={styles.conditionText}>{mc.label}</Text>
                    </View>
                  ))}
                </View>
              )}

              {eligibilityResult.missingInformation?.length > 0 && (
                <View style={styles.missingQuestionsBox}>
                  <Text style={styles.missingQuestionsTitle}>Answer to complete preliminary assessment:</Text>
                  {eligibilityResult.missingInformation.map((q, qIdx) => (
                    <View key={String(qIdx)} style={styles.questionBlock}>
                      <Text style={styles.questionText}>• {q.question}</Text>
                      {q.key === 'paysIncomeTax' && (
                        <View style={styles.radioOptionsRow}>
                          <TouchableOpacity
                            style={[styles.radioChip, additionalInputs.paysIncomeTax === false && styles.radioChipSelected]}
                            onPress={() => {
                              const updated = { ...additionalInputs, paysIncomeTax: false };
                              setAdditionalInputs(updated);
                              handleRecheckEligibility(updated);
                            }}
                          >
                            <Text style={[styles.radioChipText, additionalInputs.paysIncomeTax === false && styles.radioChipTextSelected]}>
                              No (Non-Taxpayer)
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.radioChip, additionalInputs.paysIncomeTax === true && styles.radioChipSelected]}
                            onPress={() => {
                              const updated = { ...additionalInputs, paysIncomeTax: true };
                              setAdditionalInputs(updated);
                              handleRecheckEligibility(updated);
                            }}
                          >
                            <Text style={[styles.radioChipText, additionalInputs.paysIncomeTax === true && styles.radioChipTextSelected]}>
                              Yes (Taxpayer)
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}

                      {q.key === 'availedTractorSubsidyPast10Years' && (
                        <View style={styles.radioOptionsRow}>
                          <TouchableOpacity
                            style={[styles.radioChip, additionalInputs.availedTractorSubsidyPast10Years === false && styles.radioChipSelected]}
                            onPress={() => {
                              const updated = { ...additionalInputs, availedTractorSubsidyPast10Years: false };
                              setAdditionalInputs(updated);
                              handleRecheckEligibility(updated);
                            }}
                          >
                            <Text style={[styles.radioChipText, additionalInputs.availedTractorSubsidyPast10Years === false && styles.radioChipTextSelected]}>
                              No (Eligible)
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.radioChip, additionalInputs.availedTractorSubsidyPast10Years === true && styles.radioChipSelected]}
                            onPress={() => {
                              const updated = { ...additionalInputs, availedTractorSubsidyPast10Years: true };
                              setAdditionalInputs(updated);
                              handleRecheckEligibility(updated);
                            }}
                          >
                            <Text style={[styles.radioChipText, additionalInputs.availedTractorSubsidyPast10Years === true && styles.radioChipTextSelected]}>
                              Yes (Availed)
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}

                      {q.key === 'hasDesiCowWithTag' && (
                        <View style={styles.radioOptionsRow}>
                          <TouchableOpacity
                            style={[styles.radioChip, additionalInputs.hasDesiCowWithTag === true && styles.radioChipSelected]}
                            onPress={() => {
                              const updated = { ...additionalInputs, hasDesiCowWithTag: true };
                              setAdditionalInputs(updated);
                              handleRecheckEligibility(updated);
                            }}
                          >
                            <Text style={[styles.radioChipText, additionalInputs.hasDesiCowWithTag === true && styles.radioChipTextSelected]}>
                              Yes (Owns Desi Cow with Tag)
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.radioChip, additionalInputs.hasDesiCowWithTag === false && styles.radioChipSelected]}
                            onPress={() => {
                              const updated = { ...additionalInputs, hasDesiCowWithTag: false };
                              setAdditionalInputs(updated);
                              handleRecheckEligibility(updated);
                            }}
                          >
                            <Text style={[styles.radioChipText, additionalInputs.hasDesiCowWithTag === false && styles.radioChipTextSelected]}>
                              No
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}

                      {q.key === 'hasGridElectricityOnBore' && (
                        <View style={styles.radioOptionsRow}>
                          <TouchableOpacity
                            style={[styles.radioChip, additionalInputs.hasGridElectricityOnBore === false && styles.radioChipSelected]}
                            onPress={() => {
                              const updated = { ...additionalInputs, hasGridElectricityOnBore: false };
                              setAdditionalInputs(updated);
                              handleRecheckEligibility(updated);
                            }}
                          >
                            <Text style={[styles.radioChipText, additionalInputs.hasGridElectricityOnBore === false && styles.radioChipTextSelected]}>
                              No (Unelectrified Bore)
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.radioChip, additionalInputs.hasGridElectricityOnBore === true && styles.radioChipSelected]}
                            onPress={() => {
                              const updated = { ...additionalInputs, hasGridElectricityOnBore: true };
                              setAdditionalInputs(updated);
                              handleRecheckEligibility(updated);
                            }}
                          >
                            <Text style={[styles.radioChipText, additionalInputs.hasGridElectricityOnBore === true && styles.radioChipTextSelected]}>
                              Yes (Grid Electrified)
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </Card>

        <Card style={styles.contentCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="gift-outline" size={20} color={COLORS.primary} />
            <Text style={styles.cardSectionTitle}>{t('schemeBenefitsHeading')}</Text>
          </View>
          <Text style={styles.bodyText}>{localizedBenefits}</Text>
        </Card>

        <Card style={styles.contentCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="documents-outline" size={20} color={COLORS.primary} />
            <Text style={styles.cardSectionTitle}>{t('requiredDocsHeading')}</Text>
          </View>
          <Text style={styles.sectionIntro}>Gather these original documents and photocopies before visiting CSC or portal:</Text>

          {scheme.requiredDocuments?.map((doc, dIdx) => {
            const localizedDoc =
              language === 'gu' && doc.nameGu ? doc.nameGu : language === 'hi' && doc.nameHi ? doc.nameHi : doc.name;
            return (
              <View key={doc.id || String(dIdx)} style={styles.docItemRow}>
                <Ionicons name="checkbox-outline" size={18} color={COLORS.primary} style={{ marginTop: 2 }} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.docNameText}>{localizedDoc}</Text>
                  {doc.isMandatory && <Text style={styles.mandatoryBadge}>Mandatory</Text>}
                </View>
              </View>
            );
          })}
        </Card>

        <Card style={styles.contentCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="list-outline" size={20} color={COLORS.primary} />
            <Text style={styles.cardSectionTitle}>{t('applicationProcessHeading')}</Text>
          </View>
          <Text style={styles.processBodyText}>{localizedProcess}</Text>
        </Card>

        <Card style={styles.contentCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="call-outline" size={20} color={COLORS.primary} />
            <Text style={styles.cardSectionTitle}>Official Contact & Grievance Information</Text>
          </View>

          <View style={styles.contactItemRow}>
            <Ionicons name="call" size={16} color="#15803D" />
            <Text style={styles.contactText}>Helpline: {scheme.officialContact?.helplinePhone || '1800-180-1551'}</Text>
            <TouchableOpacity style={styles.callMiniBtn} onPress={handleCallHelpline} activeOpacity={0.7}>
              <Text style={styles.callMiniBtnText}>Call Now</Text>
            </TouchableOpacity>
          </View>

          {scheme.officialContact?.email && (
            <View style={styles.contactItemRow}>
              <Ionicons name="mail" size={16} color={COLORS.secondaryText} />
              <Text style={styles.contactText}>Official Email: {scheme.officialContact.email}</Text>
            </View>
          )}

          {scheme.officialContact?.nodalOffice && (
            <View style={styles.contactItemRow}>
              <Ionicons name="business" size={16} color={COLORS.secondaryText} />
              <Text style={styles.contactText}>Local Nodal Office: {scheme.officialContact.nodalOffice}</Text>
            </View>
          )}
        </Card>

        <View style={styles.bottomCtaContainer}>
          <Button
            title={t('openOfficialPortalBtn')}
            onPress={handleOpenPortal}
            variant="primary"
            icon={<Ionicons name="open-outline" size={18} color={COLORS.white} />}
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
    flex: 1,
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginLeft: 10,
    marginRight: 6,
  },
  saveIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 100,
  },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  categoryTagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  categoryPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.sm,
  },
  categoryPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.secondaryText,
    textTransform: 'uppercase',
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
  },
  verifiedPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
  },
  schemeTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginTop: 6,
    lineHeight: 22,
  },
  departmentText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 4,
    lineHeight: 18,
  },
  benefitHighlightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  benefitHighlightLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
    textTransform: 'uppercase',
  },
  benefitHighlightVal: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.darkGreen,
    marginTop: 2,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  portalActionBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: 10,
    gap: 6,
  },
  portalActionText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  saveActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  saveActionText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    fontWeight: '600',
  },
  eligibilityCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.xs,
  },
  cardSectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  eligibilityNotice: {
    fontSize: 11,
    color: COLORS.secondaryText,
    lineHeight: 16,
    fontStyle: 'italic',
    marginBottom: 10,
  },
  eligResultContainer: {
    marginTop: 4,
  },
  eligStatusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: 8,
  },
  statusBannerGreen: {
    backgroundColor: '#DCFCE7',
  },
  statusBannerAmber: {
    backgroundColor: '#FEF3C7',
  },
  statusBannerRed: {
    backgroundColor: '#FEE2E2',
  },
  eligStatusTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
  },
  eligExplanation: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    lineHeight: 18,
    marginBottom: 8,
  },
  matchedConditionsBox: {
    backgroundColor: '#F0FDF4',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  matchedConditionsTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
    marginBottom: 4,
  },
  conditionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  conditionText: {
    fontSize: 11,
    color: COLORS.primaryText,
  },
  missingQuestionsBox: {
    backgroundColor: '#FFFBEB',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  missingQuestionsTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
    marginBottom: 6,
  },
  questionBlock: {
    marginBottom: 8,
  },
  questionText: {
    fontSize: 11,
    color: COLORS.primaryText,
    lineHeight: 16,
    fontWeight: '600',
  },
  radioOptionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  radioChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  radioChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  radioChipText: {
    fontSize: 11,
    color: COLORS.primaryText,
    fontWeight: '600',
  },
  radioChipTextSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  contentCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  bodyText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    lineHeight: 20,
    marginTop: 4,
  },
  sectionIntro: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginBottom: 8,
  },
  docItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  docNameText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    lineHeight: 18,
    fontWeight: '600',
  },
  mandatoryBadge: {
    fontSize: 9,
    color: '#DC2626',
    fontWeight: '700',
    marginTop: 1,
  },
  processBodyText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    lineHeight: 22,
    marginTop: 4,
  },
  contactItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  contactText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    flex: 1,
  },
  callMiniBtn: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  callMiniBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
  },
  bottomCtaContainer: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  notFoundText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.secondaryText,
  },
});

export default SchemeDetailScreen;
