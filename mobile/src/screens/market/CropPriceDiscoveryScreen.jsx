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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useLanguage } from '../../contexts/LanguageContext';
import { marketService } from '../../services/api';

export const CropPriceDiscoveryScreen = ({ route, navigation }) => {
  const { t, language } = useLanguage();
  const initialCommodity = route?.params?.initialCommodity || 'cotton';

  const [selectedCommodity, setSelectedCommodity] = useState(initialCommodity);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [sortBy, setSortBy] = useState('price_desc');
  const [prices, setPrices] = useState([]);
  const [commodities, setCommodities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const gujaratDistricts = [
    { id: 'all', name: 'All Districts' },
    { id: 'rajkot', name: 'Rajkot' },
    { id: 'amreli', name: 'Amreli' },
    { id: 'mehsana', name: 'Mehsana' },
    { id: 'patan', name: 'Patan' },
    { id: 'vav_tharad', name: 'Vav-Tharad' },
    { id: 'jamnagar', name: 'Jamnagar' },
    { id: 'junagadh', name: 'Junagadh' },
    { id: 'ahmedabad', name: 'Ahmedabad' },
  ];

  const loadData = useCallback(async () => {
    try {
      const [commRes, pricesRes] = await Promise.allSettled([
        marketService.getCommodities(),
        marketService.getPrices({
          commodity: selectedCommodity,
          district: selectedDistrict !== 'all' ? selectedDistrict : undefined,
          sortBy,
        }),
      ]);

      if (commRes.status === 'fulfilled' && commRes.value?.commodities) {
        setCommodities(commRes.value.commodities);
      }

      if (pricesRes.status === 'fulfilled' && pricesRes.value?.prices) {
        setPrices(pricesRes.value.prices);
      }
    } catch (err) {
      console.warn('Error fetching prices:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedCommodity, selectedDistrict, sortBy]);

  useEffect(() => {
    setIsLoading(true);
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadData();
  };

  const filteredPrices = prices.filter((item) => {
    if (!searchQuery) return true;
    const term = searchQuery.toLowerCase();
    return (
      item.mandiName.toLowerCase().includes(term) ||
      (item.variety && item.variety.toLowerCase().includes(term)) ||
      item.district.toLowerCase().includes(term)
    );
  });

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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('livePricesCardTitle')}</Text>
          <Text style={styles.headerSubtitle}>Official Gujarat APMC Auction Rates</Text>
        </View>
        <TouchableOpacity
          style={styles.compareBtn}
          onPress={() => navigation.navigate('NearbyMandiComparison', { commodity: selectedCommodity })}
        >
          <Ionicons name="git-compare-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color={COLORS.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by mandi name, yard, or variety..."
          placeholderTextColor="#9E9E9E"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
            <Ionicons name="close-circle" size={18} color="#9E9E9E" />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {commodities.map((c) => {
            const isSelected = selectedCommodity === c.id;
            const displayName = language === 'gu' ? c.nameGu : language === 'hi' ? c.nameHi : c.name;
            return (
              <TouchableOpacity
                key={c.id}
                style={[styles.filterChip, isSelected && styles.filterChipActive]}
                onPress={() => setSelectedCommodity(c.id)}
              >
                <Text style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}>{displayName}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.districtSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.districtRow}>
          {gujaratDistricts.map((d) => {
            const isSelected = selectedDistrict === d.id;
            return (
              <TouchableOpacity
                key={d.id}
                style={[styles.districtChip, isSelected && styles.districtChipActive]}
                onPress={() => setSelectedDistrict(d.id)}
              >
                <Text style={[styles.districtChipText, isSelected && styles.districtChipTextActive]}>{d.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      >
        <View style={styles.resultsMeta}>
          <Text style={styles.resultsCount}>{filteredPrices.length} Mandis Reporting</Text>
          <View style={styles.sortToggle}>
            <TouchableOpacity
              style={[styles.sortBtn, sortBy === 'price_desc' && styles.sortBtnActive]}
              onPress={() => setSortBy('price_desc')}
            >
              <Text style={[styles.sortBtnText, sortBy === 'price_desc' && styles.sortBtnTextActive]}>
                Highest Price
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortBtn, sortBy === 'price_asc' && styles.sortBtnActive]}
              onPress={() => setSortBy('price_asc')}
            >
              <Text style={[styles.sortBtnText, sortBy === 'price_asc' && styles.sortBtnTextActive]}>Lowest</Text>
            </TouchableOpacity>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>Fetching real-time market data...</Text>
          </View>
        ) : filteredPrices.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="storefront-outline" size={40} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>No Market Records Found</Text>
            <Text style={styles.emptyDesc}>No auctions reported matching your filters.</Text>
          </Card>
        ) : (
          filteredPrices.map((item) => {
            const badge = getFreshnessBadge(item.freshnessStatus);
            return (
              <Card key={`${item.commodity}_${item.mandiId}`} style={styles.priceCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.mandiNameWrap}>
                    <Text style={styles.mandiName}>
                      {language === 'gu'
                        ? item.mandiNameGu
                        : language === 'hi'
                        ? item.mandiNameHi
                        : item.mandiName}
                    </Text>
                    <Text style={styles.mandiDistrict}>{item.district.toUpperCase()} • {item.variety || 'Standard FAQ'}</Text>
                  </View>
                  <View style={[styles.freshBadge, { backgroundColor: badge.bg }]}>
                    <Ionicons name={badge.icon} size={11} color={badge.text} />
                    <Text style={[styles.freshText, { color: badge.text }]}>{badge.label}</Text>
                  </View>
                </View>

                <View style={styles.cardPricing}>
                  <View style={styles.modalBox}>
                    <Text style={styles.modalLabel}>Modal Auction Rate</Text>
                    <Text style={styles.modalValue}>₹{item.modalPrice.toLocaleString('en-IN')}</Text>
                    <Text style={styles.modalUnit}>per Quintal (100 kg)</Text>
                  </View>
                  <View style={styles.rangeBox}>
                    <View style={styles.rangeRow}>
                      <Text style={styles.rangeLabel}>Min Rate:</Text>
                      <Text style={styles.rangeVal}>₹{item.minPrice}</Text>
                    </View>
                    <View style={styles.rangeRow}>
                      <Text style={styles.rangeLabel}>Max Rate:</Text>
                      <Text style={styles.rangeVal}>₹{item.maxPrice}</Text>
                    </View>
                    <View style={styles.rangeRow}>
                      <Text style={styles.rangeLabel}>Arrivals:</Text>
                      <Text style={styles.rangeVal}>{item.arrivalQuantity ? `${item.arrivalQuantity} Qtl` : 'N/A'}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.sourceText}>Source: {item.source} ({item.marketDate})</Text>
                  <View style={styles.cardBtnRow}>
                    <TouchableOpacity
                      style={styles.calcBtn}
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
                      <Ionicons name="calculator-outline" size={15} color="#FFFFFF" />
                      <Text style={styles.calcBtnText}>Net Return</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.trendBtn}
                      onPress={() =>
                        navigation.navigate('PriceTrends', {
                          commodity: item.commodity,
                          mandiId: item.mandiId,
                        })
                      }
                    >
                      <Ionicons name="stats-chart-outline" size={15} color={COLORS.primary} />
                      <Text style={styles.trendBtnText}>Trends</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            );
          })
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
  compareBtn: {
    padding: SPACING.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    height: 42,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  clearBtn: {
    padding: 4,
  },
  filterSection: {
    marginTop: SPACING.xs + 4,
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  chipRow: {
    paddingHorizontal: SPACING.md,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  districtSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  districtRow: {
    paddingHorizontal: SPACING.md,
  },
  districtChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 6,
  },
  districtChipActive: {
    backgroundColor: '#E8F5E9',
    borderColor: COLORS.primary,
  },
  districtChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  districtChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },
  resultsMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  resultsCount: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  sortToggle: {
    flexDirection: 'row',
    backgroundColor: '#EEEEEE',
    borderRadius: 6,
    padding: 2,
  },
  sortBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  sortBtnActive: {
    backgroundColor: '#FFFFFF',
    ...SHADOWS.sm,
  },
  sortBtnText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  sortBtnTextActive: {
    color: COLORS.textPrimary,
  },
  loaderWrap: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  loaderText: {
    marginTop: SPACING.sm,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  emptyDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  priceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    ...SHADOWS.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  mandiNameWrap: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  mandiName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  mandiDistrict: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  freshBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  freshText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 3,
  },
  cardPricing: {
    flexDirection: 'row',
    backgroundColor: '#F9FBF9',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: '#E8F5E9',
    marginBottom: SPACING.sm,
  },
  modalBox: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0',
    paddingRight: SPACING.sm,
  },
  modalLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  modalValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1B5E20',
    marginTop: 2,
  },
  modalUnit: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  rangeBox: {
    flex: 1,
    paddingLeft: SPACING.sm,
    justifyContent: 'center',
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  rangeLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  rangeVal: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  sourceText: {
    fontSize: 9,
    color: '#9E9E9E',
    flex: 1,
  },
  cardBtnRow: {
    flexDirection: 'row',
    gap: 6,
  },
  calcBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
    gap: 4,
  },
  calcBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  trendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
    gap: 4,
  },
  trendBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
});

export default CropPriceDiscoveryScreen;
