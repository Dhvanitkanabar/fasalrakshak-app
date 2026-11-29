import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { marketService } from '../../services/api';

export const MarketDashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [prices, setPrices] = useState([]);
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [selectedCommodity, setSelectedCommodity] = useState('cotton');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const quickCommodities = [
    { id: 'cotton', name: 'Cotton', nameGu: 'કપાસ', nameHi: 'कपास', icon: 'shirt-outline' },
    { id: 'groundnut', name: 'Groundnut', nameGu: 'મગફળી', nameHi: 'मूंगफली', icon: 'nutrition-outline' },
    { id: 'wheat', name: 'Wheat', nameGu: 'ઘઉં', nameHi: 'गेहूं', icon: 'leaf-outline' },
    { id: 'cumin', name: 'Cumin', nameGu: 'જીરું', nameHi: 'जीरा', icon: 'sparkles-outline' },
    { id: 'castor', name: 'Castor', nameGu: 'એરંડા', nameHi: 'अरंडी', icon: 'water-outline' },
  ];

  const loadDashboardData = useCallback(async () => {
    try {
      const [pricesRes, watchRes] = await Promise.allSettled([
        marketService.getPrices({ commodity: selectedCommodity, sortBy: 'price_desc' }),
        marketService.getWatchlist(),
      ]);

      if (pricesRes.status === 'fulfilled' && pricesRes.value?.prices) {
        setPrices(pricesRes.value.prices);
      }

      if (watchRes.status === 'fulfilled' && Array.isArray(watchRes.value?.watchlist)) {
        setWatchlistCount(watchRes.value.watchlist.length);
      }
    } catch (err) {
      console.warn('Dashboard data fetch notice:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedCommodity]);

  useEffect(() => {
    setIsLoading(true);
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadDashboardData();
  };

  const getFreshnessBadge = (status) => {
    switch (status) {
      case 'LATEST_AVAILABLE':
        return { label: t('freshnessLatest'), bg: '#E8F5E9', text: '#2E7D32', icon: 'checkmark-circle-outline' };
      case 'DELAYED':
        return { label: t('freshnessDelayed'), bg: '#FFF8E1', text: '#F57F17', icon: 'time-outline' };
      case 'STALE':
        return { label: t('freshnessStale'), bg: '#FFEBEE', text: '#C62828', icon: 'alert-circle-outline' };
      default:
        return { label: t('freshnessUnavailable'), bg: '#ECEFF1', text: '#546E7A', icon: 'cloud-offline-outline' };
    }
  };

  const topRecord = prices.length > 0 ? prices[0] : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('mandiBhavTitle')}</Text>
          <Text style={styles.headerSubtitle}>{t('mandiBhavSubtitle')}</Text>
        </View>
        <TouchableOpacity
          style={styles.watchlistIconBtn}
          onPress={() => navigation.navigate('MarketWatchlist')}
          accessibilityLabel="View Watchlist"
        >
          <Ionicons name="bookmark-outline" size={22} color={COLORS.primary} />
          {watchlistCount > 0 && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>{watchlistCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        showsVerticalScrollIndicator={false}
      >
        
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.commodityTabsContent}
          style={styles.commodityTabs}
        >
          {quickCommodities.map((item) => {
            const isSelected = selectedCommodity === item.id;
            const displayName = language === 'gu' ? item.nameGu : language === 'hi' ? item.nameHi : item.name;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.commodityChip, isSelected && styles.commodityChipActive]}
                onPress={() => setSelectedCommodity(item.id)}
              >
                <Ionicons
                  name={item.icon}
                  size={16}
                  color={isSelected ? '#FFFFFF' : COLORS.textSecondary}
                  style={styles.chipIcon}
                />
                <Text style={[styles.commodityChipText, isSelected && styles.commodityChipTextActive]}>
                  {displayName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>{t('signingIn') || 'Loading market rates...'}</Text>
          </View>
        ) : topRecord ? (
          <Card style={styles.heroCard}>
            <View style={styles.heroHeader}>
              <View style={styles.heroBadge}>
                <Ionicons name="trending-up" size={16} color="#2E7D32" />
                <Text style={styles.heroBadgeText}>Highest Reported Rate</Text>
              </View>
              {(() => {
                const badge = getFreshnessBadge(topRecord.freshnessStatus);
                return (
                  <View style={[styles.freshnessTag, { backgroundColor: badge.bg }]}>
                    <Ionicons name={badge.icon} size={12} color={badge.text} />
                    <Text style={[styles.freshnessText, { color: badge.text }]}>{badge.label}</Text>
                  </View>
                );
              })()}
            </View>

            <View style={styles.heroBody}>
              <View>
                <Text style={styles.heroCommodity}>
                  {language === 'gu'
                    ? topRecord.commodityNameGu
                    : language === 'hi'
                    ? topRecord.commodityNameHi
                    : topRecord.commodityName}
                </Text>
                <Text style={styles.heroMandi}>
                  {language === 'gu'
                    ? topRecord.mandiNameGu
                    : language === 'hi'
                    ? topRecord.mandiNameHi
                    : topRecord.mandiName}
                </Text>
                {topRecord.variety ? <Text style={styles.heroVariety}>Variety: {topRecord.variety}</Text> : null}
              </View>
              <View style={styles.heroPriceContainer}>
                <Text style={styles.heroPrice}>₹{topRecord.modalPrice.toLocaleString('en-IN')}</Text>
                <Text style={styles.heroPriceUnit}>/ Quintal</Text>
              </View>
            </View>

            <View style={styles.heroFooter}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Min - Max</Text>
                <Text style={styles.statVal}>₹{topRecord.minPrice} - ₹{topRecord.maxPrice}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Arrivals</Text>
                <Text style={styles.statVal}>{topRecord.arrivalQuantity ? `${topRecord.arrivalQuantity} Qtl` : 'N/A'}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Date</Text>
                <Text style={styles.statVal}>{topRecord.marketDate}</Text>
              </View>
            </View>

            <View style={styles.heroActions}>
              <TouchableOpacity
                style={styles.calcActionBtn}
                onPress={() =>
                  navigation.navigate('NetReturnCalculator', {
                    commodity: topRecord.commodity,
                    commodityName: topRecord.commodityName,
                    mandiId: topRecord.mandiId,
                    mandiName: topRecord.mandiName,
                    pricePerQuintal: topRecord.modalPrice,
                  })
                }
              >
                <Ionicons name="calculator-outline" size={18} color="#FFFFFF" />
                <Text style={styles.calcActionText} numberOfLines={1}>{t('netReturnCalcTitle')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.trendsActionBtn}
                onPress={() =>
                  navigation.navigate('PriceTrends', {
                    commodity: topRecord.commodity,
                    mandiId: topRecord.mandiId,
                  })
                }
              >
                <Ionicons name="stats-chart-outline" size={18} color={COLORS.primary} />
                <Text style={styles.trendsActionText} numberOfLines={1}>{t('priceTrendsTitle')}</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ) : (
          <Card style={styles.noDataCard}>
            <Ionicons name="alert-circle-outline" size={36} color={COLORS.textSecondary} />
            <Text style={styles.noDataTitle}>No active prices reported today</Text>
            <Text style={styles.noDataDesc}>APMC markets may be closed on Sundays or holidays.</Text>
          </Card>
        )}

        <Text style={styles.sectionHeading}>Agricultural Market Tools</Text>
        <View style={styles.grid}>
          
          <TouchableOpacity
            style={styles.gridTile}
            onPress={() => navigation.navigate('CropPriceDiscovery', { initialCommodity: selectedCommodity })}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="search-outline" size={24} color="#1565C0" />
            </View>
            <Text style={styles.tileTitle}>{t('livePricesCardTitle')}</Text>
            <Text style={styles.tileDesc}>{t('livePricesCardDesc')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridTile}
            onPress={() => navigation.navigate('NearbyMandiComparison', { commodity: selectedCommodity })}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="git-compare-outline" size={24} color="#2E7D32" />
            </View>
            <Text style={styles.tileTitle}>{t('nearbyComparisonTitle')}</Text>
            <Text style={styles.tileDesc}>{t('nearbyComparisonDesc')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridTile}
            onPress={() => navigation.navigate('NetReturnCalculator', { commodity: selectedCommodity })}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="calculator-outline" size={24} color="#E65100" />
            </View>
            <Text style={styles.tileTitle}>{t('netReturnCalcTitle')}</Text>
            <Text style={styles.tileDesc}>{t('netReturnCalcDesc')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridTile}
            onPress={() =>
              navigation.navigate('PriceTrends', {
                commodity: selectedCommodity,
                mandiId: topRecord ? topRecord.mandiId : 'rajkot_apmc',
              })
            }
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#F3E5F5' }]}>
              <Ionicons name="trending-up-outline" size={24} color="#7B1FA2" />
            </View>
            <Text style={styles.tileTitle}>{t('priceTrendsTitle')}</Text>
            <Text style={styles.tileDesc}>{t('priceTrendsDesc')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listSectionHeader}>
          <Text style={styles.sectionHeading}>Gujarat Mandi Rates</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('CropPriceDiscovery', { initialCommodity: selectedCommodity })}
          >
            <Text style={styles.seeAllText}>View All ({prices.length})</Text>
          </TouchableOpacity>
        </View>

        {prices.slice(0, 5).map((item) => {
          const badge = getFreshnessBadge(item.freshnessStatus);
          return (
            <Card key={`${item.commodity}_${item.mandiId}`} style={styles.mandiRowCard}>
              <View style={styles.rowTop}>
                <View style={styles.rowMandiInfo}>
                  <Text style={styles.rowMandiName}>
                    {language === 'gu'
                      ? item.mandiNameGu
                      : language === 'hi'
                      ? item.mandiNameHi
                      : item.mandiName}
                  </Text>
                  <Text style={styles.rowDistrict}>{item.district.toUpperCase()} District</Text>
                </View>
                <View style={styles.rowPriceWrap}>
                  <Text style={styles.rowPrice}>₹{item.modalPrice.toLocaleString('en-IN')}</Text>
                  <Text style={styles.rowUnit}>/ Qtl</Text>
                </View>
              </View>

              <View style={styles.rowBottom}>
                <View style={[styles.miniBadge, { backgroundColor: badge.bg }]}>
                  <Ionicons name={badge.icon} size={11} color={badge.text} />
                  <Text style={[styles.miniBadgeText, { color: badge.text }]}>{badge.label}</Text>
                </View>
                <Text style={styles.rowDate}>Date: {item.marketDate}</Text>
                <TouchableOpacity
                  style={styles.miniCalcBtn}
                  onPress={() =>
                    navigation.navigate('NetReturnCalculator', {
                      commodity: item.commodity,
                      commodityName: item.commodityName,
                      mandiId: item.mandiId,
                      mandiName: item.mandiName,
                      pricePerQuintal: item.modalPrice,
                    })
                  }
                >
                  <Ionicons name="calculator-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.miniCalcText}>Calculate</Text>
                </TouchableOpacity>
              </View>
            </Card>
          );
        })}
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
  watchlistIconBtn: {
    padding: SPACING.xs,
    position: 'relative',
  },
  badgeContainer: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#E53935',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 130, 
  },
  commodityTabs: {
    marginBottom: SPACING.md,
  },
  commodityTabsContent: {
    paddingRight: SPACING.md,
  },
  commodityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.xs + 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  commodityChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipIcon: {
    marginRight: 6,
  },
  commodityChipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  commodityChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  loaderWrap: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  loaderText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.md,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2E7D32',
    marginLeft: 4,
  },
  freshnessTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  freshnessText: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  heroBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  heroCommodity: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  heroMandi: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  heroVariety: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  heroPriceContainer: {
    alignItems: 'flex-end',
  },
  heroPrice: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1B5E20',
  },
  heroPriceUnit: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  heroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  statVal: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  heroActions: {
    flexDirection: 'column',
    gap: 8,
    marginTop: 6,
  },
  calcActionBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    gap: 8,
  },
  calcActionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13.5,
  },
  trendsActionBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#C8E6C9',
    gap: 8,
  },
  trendsActionText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13.5,
  },
  noDataCard: {
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  noDataTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  noDataDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginBottom: 24,
  },
  gridTile: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    ...SHADOWS.sm,
  },
  tileIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  tileTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  tileDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 15,
  },
  listSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 14,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  mandiRowCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EAEAEA',
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  rowMandiInfo: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  rowMandiName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  rowDistrict: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  rowPriceWrap: {
    alignItems: 'flex-end',
  },
  rowPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1B5E20',
  },
  rowUnit: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 10,
  },
  miniBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  miniBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 3,
  },
  rowDate: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  miniCalcBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  miniCalcText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
});

export default MarketDashboardScreen;
