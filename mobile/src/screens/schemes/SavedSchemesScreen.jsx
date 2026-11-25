import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { schemeService } from '../../services/api';

export const SavedSchemesScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [savedSchemes, setSavedSchemes] = useState([]);
  const [selectedSchemeId, setSelectedSchemeId] = useState(null);
  const [activeTracking, setActiveTracking] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  const loadSavedSchemes = useCallback(async () => {
    try {
      const res = await schemeService.getSavedSchemes();
      if (res?.savedSchemes && Array.isArray(res.savedSchemes)) {
        setSavedSchemes(res.savedSchemes);
        if (res.savedSchemes.length > 0 && !selectedSchemeId) {
          const first = res.savedSchemes[0];
          setSelectedSchemeId(first.schemeId);
          setActiveTracking({
            schemeId: first.schemeId,
            applicationStatus: first.applicationStatus || 'not_started',
            portalReferenceNumber: first.portalReferenceNumber || '',
            farmerNotes: first.farmerNotes || '',
            checklist: first.checklist || [],
          });
        }
      }
    } catch (err) {
      console.warn('Error loading saved schemes:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedSchemeId]);

  useEffect(() => {
    loadSavedSchemes();
  }, [loadSavedSchemes]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadSavedSchemes();
  };

  const handleSelectScheme = (appRecord) => {
    setSelectedSchemeId(appRecord.schemeId);
    setActiveTracking({
      schemeId: appRecord.schemeId,
      applicationStatus: appRecord.applicationStatus || 'not_started',
      portalReferenceNumber: appRecord.portalReferenceNumber || '',
      farmerNotes: appRecord.farmerNotes || '',
      checklist: appRecord.checklist || [],
    });
  };

  const handleToggleDocCheck = (docIndex) => {
    const updatedChecklist = [...(activeTracking.checklist || [])];
    if (updatedChecklist[docIndex]) {
      updatedChecklist[docIndex].isCompleted = !updatedChecklist[docIndex].isCompleted;
      setActiveTracking({ ...activeTracking, checklist: updatedChecklist });
    }
  };

  const handleStatusChange = (newStatus) => {
    setActiveTracking({ ...activeTracking, applicationStatus: newStatus });
  };

  const handleSaveTrackingNotes = async () => {
    if (!activeTracking.schemeId) return;
    setIsSavingNotes(true);
    try {
      await schemeService.updateApplicationNotes({
        schemeId: activeTracking.schemeId,
        applicationStatus: activeTracking.applicationStatus,
        portalReferenceNumber: activeTracking.portalReferenceNumber,
        farmerNotes: activeTracking.farmerNotes,
        checklist: activeTracking.checklist,
      });
      Alert.alert(t('saveNotesBtn'), t('notesSavedSuccess'));
      loadSavedSchemes();
    } catch (err) {
      Alert.alert('Error', 'Failed to save application notes. Please try again.');
    } finally {
      setIsSavingNotes(false);
    }
  };

  const handleUnsaveScheme = async (schemeId) => {
    try {
      await schemeService.toggleSaveScheme(schemeId, false);
      const remaining = savedSchemes.filter((s) => s.schemeId !== schemeId);
      setSavedSchemes(remaining);
      if (remaining.length > 0) {
        handleSelectScheme(remaining[0]);
      } else {
        setSelectedSchemeId(null);
        setActiveTracking({});
      }
    } catch (err) {
      console.warn('Failed to unsave:', err);
    }
  };

  const statusOptions = [
    { id: 'not_started', label: t('statusNotStarted'), icon: 'ellipse-outline', color: '#6B7280' },
    { id: 'documents_ready', label: t('statusDocsReady'), icon: 'documents-outline', color: '#2563EB' },
    { id: 'applied_on_portal', label: t('statusAppliedPortal'), icon: 'send-outline', color: '#D97706' },
    { id: 'under_verification', label: t('statusUnderVerification'), icon: 'time-outline', color: '#7C3AED' },
    { id: 'approved', label: t('statusApproved'), icon: 'checkmark-circle-outline', color: '#15803D' },
    { id: 'rejected', label: t('statusRejected'), icon: 'close-circle-outline', color: '#DC2626' },
  ];

  const totalDocs = activeTracking.checklist?.length || 0;
  const completedDocs = activeTracking.checklist?.filter((d) => d.isCompleted)?.length || 0;
  const progressPercent = totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0;

  const currentSavedRecord = savedSchemes.find((s) => s.schemeId === selectedSchemeId);
  const metadata = currentSavedRecord?.schemeMetadata;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={COLORS.primaryText} />
        </TouchableOpacity>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.headerTitle}>{t('savedSchemesTitle')}</Text>
          <Text style={styles.headerSubtitle}>
            {savedSchemes.length} schemes tracked in your farm desk
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading saved schemes...</Text>
          </View>
        ) : savedSchemes.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="bookmark-outline" size={48} color={COLORS.secondaryText} />
            <Text style={styles.emptyTitle}>No saved schemes</Text>
            <Text style={styles.emptyDesc}>{t('noSavedSchemes')}</Text>
            <Button
              title="Explore Government Schemes"
              onPress={() => navigation.goBack()}
              variant="primary"
              style={{ marginTop: 16 }}
            />
          </Card>
        ) : (
          <View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.schemeTabsRow}>
              {savedSchemes.map((item) => {
                const isSelected = item.schemeId === selectedSchemeId;
                const schemeName =
                  language === 'gu' && item.schemeMetadata?.nameGu
                    ? item.schemeMetadata.nameGu
                    : language === 'hi' && item.schemeMetadata?.nameHi
                      ? item.schemeMetadata.nameHi
                      : item.schemeName;

                return (
                  <TouchableOpacity
                    key={item.schemeId}
                    style={[styles.schemeTabChip, isSelected && styles.schemeTabChipSelected]}
                    onPress={() => handleSelectScheme(item)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name="bookmark"
                      size={14}
                      color={isSelected ? COLORS.white : COLORS.primary}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={[styles.schemeTabText, isSelected && styles.schemeTabTextSelected]}
                      numberOfLines={1}
                    >
                      {schemeName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {metadata && (
              <Card style={styles.schemeSummaryCard}>
                <View style={styles.schemeSummaryTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.summaryCategory}>{metadata.category?.toUpperCase()}</Text>
                    <Text style={styles.summaryTitle}>
                      {language === 'gu' && metadata.nameGu
                        ? metadata.nameGu
                        : language === 'hi' && metadata.nameHi
                          ? metadata.nameHi
                          : metadata.name}
                    </Text>
                    <Text style={styles.summaryBenefit}>{metadata.financialAssistance}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.unsaveButton}
                    onPress={() => handleUnsaveScheme(selectedSchemeId)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="trash-outline" size={18} color="#DC2626" />
                  </TouchableOpacity>
                </View>

                {metadata.officialPortalUrl && (
                  <TouchableOpacity
                    style={styles.openPortalLink}
                    onPress={() => Linking.openURL(metadata.officialPortalUrl)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="open-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.openPortalLinkText}>Open Official Portal ({metadata.officialPortalUrl.replace('https://', '')})</Text>
                  </TouchableOpacity>
                )}
              </Card>
            )}

            <Card style={styles.toolCard}>
              <Text style={styles.cardHeaderTitle}>{t('applicationStatusLabel')}</Text>
              <Text style={styles.cardSubText}>Update your personal progress on this scheme:</Text>

              <View style={styles.statusGrid}>
                {statusOptions.map((opt) => {
                  const isCur = activeTracking.applicationStatus === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[styles.statusOptionChip, isCur && { backgroundColor: opt.color, borderColor: opt.color }]}
                      onPress={() => handleStatusChange(opt.id)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={opt.icon}
                        size={14}
                        color={isCur ? COLORS.white : opt.color}
                        style={{ marginRight: 4 }}
                      />
                      <Text style={[styles.statusOptionText, isCur && { color: COLORS.white, fontWeight: '700' }]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Card>

            <Card style={styles.toolCard}>
              <View style={styles.checklistHeaderRow}>
                <View>
                  <Text style={styles.cardHeaderTitle}>{t('requiredDocsHeading')}</Text>
                  <Text style={styles.cardSubText}>
                    {completedDocs} of {totalDocs} documents ready
                  </Text>
                </View>
                <View style={styles.progressPercentPill}>
                  <Text style={styles.progressPercentText}>{progressPercent}% Ready</Text>
                </View>
              </View>

              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
              </View>

              {activeTracking.checklist?.map((doc, docIdx) => {
                const docLabel =
                  language === 'gu' && doc.docNameGu ? doc.docNameGu : language === 'hi' && doc.docNameHi ? doc.docNameHi : doc.docName;

                return (
                  <TouchableOpacity
                    key={doc.docId || String(docIdx)}
                    style={styles.checkItemRow}
                    onPress={() => handleToggleDocCheck(docIdx)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={doc.isCompleted ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={doc.isCompleted ? COLORS.primary : COLORS.secondaryText}
                    />
                    <Text
                      style={[styles.checkItemText, doc.isCompleted && styles.checkItemTextCompleted]}
                    >
                      {docLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </Card>

            <Card style={styles.toolCard}>
              <Text style={styles.cardHeaderTitle}>{t('portalRefNumberLabel')}</Text>
              <TextInput
                style={styles.textInputBox}
                placeholder={t('portalRefPlaceholder')}
                placeholderTextColor={COLORS.secondaryText}
                value={activeTracking.portalReferenceNumber}
                onChangeText={(val) => setActiveTracking({ ...activeTracking, portalReferenceNumber: val })}
              />

              <Text style={[styles.cardHeaderTitle, { marginTop: 12 }]}>{t('farmerNotesLabel')}</Text>
              <TextInput
                style={[styles.textInputBox, { height: 80, textAlignVertical: 'top' }]}
                placeholder={t('farmerNotesPlaceholder')}
                placeholderTextColor={COLORS.secondaryText}
                value={activeTracking.farmerNotes}
                onChangeText={(val) => setActiveTracking({ ...activeTracking, farmerNotes: val })}
                multiline
              />

              <Button
                title={t('saveNotesBtn')}
                onPress={handleSaveTrackingNotes}
                variant="primary"
                loading={isSavingNotes}
                icon={<Ionicons name="save-outline" size={18} color={COLORS.white} />}
                style={{ height: 46, marginTop: 14 }}
              />
            </Card>
          </View>
        )}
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
    fontSize: FONT_SIZES.md,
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
  schemeTabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  schemeTabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    maxWidth: 220,
  },
  schemeTabChipSelected: {
    backgroundColor: COLORS.darkGreen,
    borderColor: COLORS.darkGreen,
  },
  schemeTabText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  schemeTabTextSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  schemeSummaryCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
    backgroundColor: '#ECFDF5',
    borderColor: '#D1FAE5',
  },
  schemeSummaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  summaryCategory: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
    letterSpacing: 0.5,
  },
  summaryTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginTop: 2,
  },
  summaryBenefit: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.darkGreen,
    marginTop: 4,
  },
  unsaveButton: {
    padding: 6,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: '#FEE2E2',
  },
  openPortalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#D1FAE5',
  },
  openPortalLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  toolCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardHeaderTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  cardSubText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
    marginBottom: 8,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  statusOptionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusOptionText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  checklistHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressPercentPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
  },
  progressPercentText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 12,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  checkItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  checkItemText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    marginLeft: 10,
    flex: 1,
    lineHeight: 18,
  },
  checkItemTextCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.secondaryText,
  },
  textInputBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    backgroundColor: COLORS.white,
    marginTop: 4,
  },
  loadingContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 8,
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginTop: 8,
  },
  emptyDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
});

export default SavedSchemesScreen;
