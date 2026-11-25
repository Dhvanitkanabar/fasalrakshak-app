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
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { schemeService } from '../../services/api';
import { GOVERNMENT_SCHEMES } from '../../data/governmentSchemes';

export const GovernmentSchemesScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [schemes, setSchemes] = useState(GOVERNMENT_SCHEMES);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSchemeIds, setSavedSchemeIds] = useState(new Set());
  const [eligibilityMap, setEligibilityMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadSchemesData = useCallback(async () => {
    try {
      const [schemesRes, savedRes, eligRes] = await Promise.allSettled([
        schemeService.getSchemes(activeCategory, searchQuery, language),
        schemeService.getSavedSchemes(),
        schemeService.checkEligibility(),
      ]);

      if (schemesRes.status === 'fulfilled' && schemesRes.value?.schemes) {
        setSchemes(schemesRes.value.schemes);
      } else {
        
        setSchemes(GOVERNMENT_SCHEMES);
      }

      if (savedRes.status === 'fulfilled' && Array.isArray(savedRes.value?.savedSchemes)) {
        const idSet = new Set(savedRes.value.savedSchemes.map((s) => s.schemeId));
        setSavedSchemeIds(idSet);
      }

      if (eligRes.status === 'fulfilled' && Array.isArray(eligRes.value?.evaluations)) {
        const map = {};
        eligRes.value.evaluations.forEach((ev) => {
          map[ev.schemeId] = ev.status;
        });
        setEligibilityMap(map);
      }
    } catch (err) {
      console.warn('Error loading schemes:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [activeCategory, searchQuery, language]);

  useEffect(() => {
    loadSchemesData();
  }, [loadSchemesData]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadSchemesData();
  };

  const handleToggleSave = async (schemeId, e) => {
    e?.stopPropagation();
    const isCurrentlySaved = savedSchemeIds.has(schemeId);
    const newSet = new Set(savedSchemeIds);
    if (isCurrentlySaved) {
      newSet.delete(schemeId);
    } else {
      newSet.add(schemeId);
    }
    setSavedSchemeIds(newSet);

    try {
      await schemeService.toggleSaveScheme(schemeId, !isCurrentlySaved);
    } catch (err) {
      console.warn('Failed to toggle saved scheme:', err);
    }
  };

  const categories = [
    { id: 'all', label: t('tabAllSchemes') },
    { id: 'central', label: t('tabCentralSchemes') },
    { id: 'state_gujarat', label: t('tabGujaratSchemes') },
    { id: 'insurance', label: t('tabInsurance') },
    { id: 'credit', label: t('tabCredit') },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primaryText} />
        </TouchableOpacity>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.headerTitle}>{t('schemesPortalTitle')}</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {t('schemesPortalSubtitle')}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.savedDeskButton}
          onPress={() => navigation.navigate('SavedSchemes')}
          activeOpacity={0.7}
        >
          <Ionicons name="bookmark" size={20} color={COLORS.primary} />
          {savedSchemeIds.size > 0 && (
            <View style={styles.savedBadge}>
              <Text style={styles.savedBadgeText}>{savedSchemeIds.size}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      >
        
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={COLORS.secondaryText} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchSchemesPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color={COLORS.secondaryText} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}
                onPress={() => setActiveCategory(cat.id)}
                activeOpacity={0.75}
              >
                <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextSelected]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <TouchableOpacity
          style={styles.savedBanner}
          onPress={() => navigation.navigate('SavedSchemes')}
          activeOpacity={0.88}
        >
          <View style={styles.savedBannerLeft}>
            <View style={styles.savedIconCircle}>
              <Ionicons name="document-text" size={20} color="#2563EB" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.savedBannerTitle}>{t('savedSchemesTitle')}</Text>
              <Text style={styles.savedBannerSubtitle}>
                {savedSchemeIds.size > 0
                  ? `${savedSchemeIds.size} schemes tracked with document checklist`
                  : 'Track your required documents, reference numbers & application status'}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
        </TouchableOpacity>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>
            {schemes.length} {t('schemesPortalTitle')}
          </Text>
          <View style={styles.officialBadge}>
            <Ionicons name="shield-checkmark" size={12} color="#15803D" />
            <Text style={styles.officialBadgeText}>Official Govt Portals</Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading government schemes...</Text>
          </View>
        ) : schemes.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="information-circle-outline" size={40} color={COLORS.secondaryText} />
            <Text style={styles.emptyTitle}>No matching schemes found</Text>
            <Text style={styles.emptyDesc}>Try adjusting your search query or category filter.</Text>
          </Card>
        ) : (
          schemes.map((scheme) => {
            const isSaved = savedSchemeIds.has(scheme.id);
            const eligStatus = eligibilityMap[scheme.id];

            const localizedName =
              language === 'gu' && scheme.nameGu ? scheme.nameGu : language === 'hi' && scheme.nameHi ? scheme.nameHi : scheme.name;
            const localizedDesc =
              language === 'gu' && scheme.shortDescription?.gu
                ? scheme.shortDescription.gu
                : language === 'hi' && scheme.shortDescription?.hi
                ? scheme.shortDescription.hi
                : scheme.shortDescription?.en || '';

            let eligBg = '#F3F4F6';
            let eligColor = '#4B5563';
            let eligText = 'Preliminary Check';

            if (eligStatus === 'POTENTIALLY_ELIGIBLE') {
              eligBg = '#DCFCE7';
              eligColor = '#15803D';
              eligText = `✓ ${t('statusPotentiallyEligible')}`;
            } else if (eligStatus === 'MORE_INFO_REQUIRED') {
              eligBg = '#FEF3C7';
              eligColor = '#D97706';
              eligText = `? ${t('statusMoreInfoRequired')}`;
            } else if (eligStatus === 'NOT_ELIGIBLE') {
              eligBg = '#FEE2E2';
              eligColor = '#DC2626';
              eligText = `✕ ${t('statusAppearsNotEligible')}`;
            }

            return (
              <TouchableOpacity
                key={scheme.id}
                style={styles.schemeCard}
                onPress={() => navigation.navigate('SchemeDetail', { schemeId: scheme.id })}
                activeOpacity={0.88}
              >
                <View style={styles.schemeTopRow}>
                  <View style={styles.schemeCategoryBadge}>
                    <Text style={styles.schemeCategoryText}>
                      {scheme.category === 'state_gujarat'
                        ? 'Gujarat i-Khedut'
                        : scheme.category === 'insurance'
                        ? 'Insurance'
                        : scheme.category === 'credit'
                        ? 'Credit / Loan'
                        : 'Central Govt'}
                    </Text>
                  </View>

                  <View style={styles.topRightActions}>
                    {eligStatus && (
                      <View style={[styles.eligibilityPill, { backgroundColor: eligBg }]}>
                        <Text style={[styles.eligibilityPillText, { color: eligColor }]}>{eligText}</Text>
                      </View>
                    )}
                    <TouchableOpacity
                      style={styles.bookmarkButton}
                      onPress={(e) => handleToggleSave(scheme.id, e)}
                      activeOpacity={0.7}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Ionicons
                        name={isSaved ? 'bookmark' : 'bookmark-outline'}
                        size={20}
                        color={isSaved ? COLORS.primary : COLORS.secondaryText}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={styles.schemeTitle}>{localizedName}</Text>
                <Text style={styles.schemeDesc} numberOfLines={2}>
                  {localizedDesc}
                </Text>

                <View style={styles.benefitBox}>
                  <Ionicons name="gift-outline" size={16} color={COLORS.primary} />
                  <Text style={styles.benefitText} numberOfLines={1}>
                    {scheme.financialAssistance}
                  </Text>
                </View>

                <View style={styles.schemeBottomRow}>
                  <View style={styles.verifiedRow}>
                    <Ionicons name="checkmark-circle" size={14} color="#15803D" />
                    <Text style={styles.verifiedDateText}>Verified: {scheme.lastVerifiedDate || '2026-03-01'}</Text>
                  </View>
                  <View style={styles.viewDetailRow}>
                    <Text style={styles.viewDetailText}>Details & Documents</Text>
                    <Ionicons name="arrow-forward" size={14} color={COLORS.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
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
  savedDeskButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  savedBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: COLORS.primary,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  savedBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 130, 
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.primaryText,
    padding: 0,
  },
  categoriesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.darkGreen,
    borderColor: COLORS.darkGreen,
  },
  categoryChipText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  categoryChipTextSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  savedBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  savedIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedBannerTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: '#1E40AF',
  },
  savedBannerSubtitle: {
    fontSize: 11,
    color: '#3B82F6',
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  officialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
  },
  officialBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
  },
  schemeCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
  },
  schemeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  schemeCategoryBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.sm,
  },
  schemeCategoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.secondaryText,
    textTransform: 'uppercase',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eligibilityPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
  },
  eligibilityPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  bookmarkButton: {
    padding: 2,
  },
  schemeTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginTop: 4,
    lineHeight: 20,
  },
  schemeDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    lineHeight: 18,
    marginTop: 4,
  },
  benefitBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    gap: 6,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  benefitText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.darkGreen,
    flex: 1,
  },
  schemeBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedDateText: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '600',
  },
  viewDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewDetailText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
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
    marginTop: SPACING.lg,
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
  },
});

export default GovernmentSchemesScreen;
