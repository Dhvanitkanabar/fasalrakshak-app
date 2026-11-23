import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useLanguage } from '../../contexts/LanguageContext';
import { marketService } from '../../services/api';

const SCREEN_WIDTH = Dimensions.get('window').width;

export const PriceTrendsScreen = ({ route, navigation }) => {
  const { t, language } = useLanguage();

  const initialCommodity = route?.params?.commodity || 'cotton';
  const initialMandiId = route?.params?.mandiId || 'rajkot_apmc';

  const [commodity, setCommodity] = useState(initialCommodity);
  const [mandiId, setMandiId] = useState(initialMandiId);
  const [days, setDays] = useState(30);
  const [trendData, setTrendData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const commodities = [
    { id: 'cotton', name: 'Cotton', nameGu: 'કપાસ', nameHi: 'कपास' },
    { id: 'groundnut', name: 'Groundnut', nameGu: 'મગફળી', nameHi: 'मूंगफली' },
    { id: 'wheat', name: 'Wheat', nameGu: 'ઘઉં', nameHi: 'गेहूं' },
    { id: 'cumin', name: 'Cumin', nameGu: 'જીરું', nameHi: 'जीरा' },
    { id: 'castor', name: 'Castor', nameGu: 'એરંડા', nameHi: 'अरंडी' },
  ];

  const mandis = [
    { id: 'rajkot_apmc', name: 'Rajkot APMC' },
    { id: 'gondal_apmc', name: 'Gondal APMC' },
    { id: 'unjha_apmc', name: 'Unjha APMC' },
    { id: 'patan_apmc', name: 'Patan APMC' },
    { id: 'amreli_apmc', name: 'Amreli APMC' },
    { id: 'jamnagar_apmc', name: 'Jamnagar APMC' },
    { id: 'ahmedabad_apmc', name: 'Ahmedabad APMC' },
  ];

  const loadTrends = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await marketService.getTrends(commodity, mandiId, days);
      setTrendData(data);
    } catch (err) {
      console.warn('Trends load error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [commodity, mandiId, days]);

  useEffect(() => {
    loadTrends();
  }, [loadTrends]);

  const stats = trendData?.stats;
  const series = trendData?.series || [];
  const missingDates = trendData?.missingDates || [];

  const getTrendBadge = () => {
    if (!stats) return null;
    if (stats.trendDirection === 'UP') {
      return {
        label: `+₹${stats.priceDelta} (+${stats.percentageChange}%)`,
        color: '#2E7D32',
        bg: '#E8F5E9',
        icon: 'trending-up',
      };
    } else if (stats.trendDirection === 'DOWN') {
      return {
        label: `₹${stats.priceDelta} (${stats.percentageChange}%)`,
        color: '#C62828',
        bg: '#FFEBEE',
        icon: 'trending-down',
      };
    }
    return {
      label: `Stable (${stats.percentageChange}%)`,
      color: '#455A64',
      bg: '#ECEFF1',
      icon: 'remove-outline',
    };
  };

  const trendBadge = getTrendBadge();

  const minVal = stats ? Math.max(0, stats.minPeriodPrice * 0.95) : 0;
  const maxVal = stats ? stats.maxPeriodPrice * 1.05 : 100;
  const range = maxVal - minVal || 1;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('priceTrendsTitle')}</Text>
          <Text style={styles.headerSubtitle}>Historical Auction Price Movement</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topSelectorRow}>
        {commodities.map((item) => {
          const isSelected = commodity === item.id;
          const displayName = language === 'gu' ? item.nameGu : language === 'hi' ? item.nameHi : item.name;
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.selectorChip, isSelected && styles.selectorChipActive]}
              onPress={() => setCommodity(item.id)}
            >
              <Text style={[styles.selectorChipText, isSelected && styles.selectorChipTextActive]}>{displayName}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.controlBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mandiScroll}>
          {mandis.map((m) => {
            const isSelected = mandiId === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                style={[styles.mandiChip, isSelected && styles.mandiChipActive]}
                onPress={() => setMandiId(m.id)}
              >
                <Text style={[styles.mandiChipText, isSelected && styles.mandiChipTextActive]}>{m.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.periodToggle}>
          <TouchableOpacity
            style={[styles.periodBtn, days === 7 && styles.periodBtnActive]}
            onPress={() => setDays(7)}
          >
            <Text style={[styles.periodBtnText, days === 7 && styles.periodBtnTextActive]}>7D</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.periodBtn, days === 30 && styles.periodBtnActive]}
            onPress={() => setDays(30)}
          >
            <Text style={[styles.periodBtnText, days === 30 && styles.periodBtnTextActive]}>30D</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>Compiling historical market series...</Text>
          </View>
        ) : !stats ? (
          <Card style={styles.noDataCard}>
            <Ionicons name="bar-chart-outline" size={40} color={COLORS.textSecondary} />
            <Text style={styles.noDataTitle}>Insufficient Historical Data</Text>
            <Text style={styles.noDataDesc}>
              No verified market auction records found for {commodity} at {mandiId} in the last {days} days.
            </Text>
          </Card>
        ) : (
          <>
            
            <Card style={styles.statCard}>
              <View style={styles.statHeader}>
                <View>
                  <Text style={styles.statCommodity}>
                    {trendData.commodityName} — {trendData.mandiName}
                  </Text>
                  <Text style={styles.statPeriod}>
                    {trendData.startDate} to {trendData.latestDate} ({trendData.recordsCount} Trading Days)
                  </Text>
                </View>
                {trendBadge && (
                  <View style={[styles.trendBadge, { backgroundColor: trendBadge.bg }]}>
                    <Ionicons name={trendBadge.icon} size={14} color={trendBadge.color} />
                    <Text style={[styles.trendBadgeText, { color: trendBadge.color }]}>{trendBadge.label}</Text>
                  </View>
                )}
              </View>

              <View style={styles.priceHeroRow}>
                <View style={styles.heroPriceItem}>
                  <Text style={styles.priceSubLabel}>Latest Modal Rate</Text>
                  <Text style={styles.latestPriceText}>₹{stats.latestPrice.toLocaleString('en-IN')}</Text>
                  <Text style={styles.unitText}>/ Quintal</Text>
                </View>
                <View style={styles.heroPriceItem}>
                  <Text style={styles.priceSubLabel}>Period Average</Text>
                  <Text style={styles.avgPriceText}>₹{stats.averageModalPrice.toLocaleString('en-IN')}</Text>
                  <Text style={styles.unitText}>/ Quintal</Text>
                </View>
              </View>

              <View style={styles.rangeSummaryGrid}>
                <View style={styles.rangeItem}>
                  <Text style={styles.rangeTitle}>Period Low</Text>
                  <Text style={styles.rangeValue}>₹{stats.minPeriodPrice}</Text>
                </View>
                <View style={styles.rangeItem}>
                  <Text style={styles.rangeTitle}>Period High</Text>
                  <Text style={styles.rangeValue}>₹{stats.maxPeriodPrice}</Text>
                </View>
                <View style={styles.rangeItem}>
                  <Text style={styles.rangeTitle}>Start Price</Text>
                  <Text style={styles.rangeValue}>₹{stats.startPrice}</Text>
                </View>
              </View>
            </Card>

            <Card style={styles.chartCard}>
              <Text style={styles.chartTitle}>Daily Auction Price Levels (₹/Quintal)</Text>
              <View style={styles.chartContainer}>
                {series.map((point, idx) => {
                  const normalizedHeight = Math.max(16, ((point.modalPrice - minVal) / range) * 120);
                  const isLatest = idx === series.length - 1;
                  return (
                    <View key={point.marketDate} style={styles.barColumn}>
                      <Text style={styles.barPriceText}>
                        {isLatest || idx === 0 || idx === Math.floor(series.length / 2)
                          ? `₹${Math.round(point.modalPrice / 100) * 100}`
                          : ''}
                      </Text>
                      <View
                        style={[
                          styles.barFill,
                          { height: normalizedHeight },
                          isLatest && styles.barFillLatest,
                        ]}
                      />
                      <Text style={styles.barDateLabel}>
                        {point.marketDate.slice(8)} 
                      </Text>
                    </View>
                  );
                })}
              </View>
              <Text style={styles.chartLegend}>Showing reported dates (X-axis: Day of Month)</Text>
            </Card>

            <Card style={styles.missingCard}>
              <View style={styles.missingHeader}>
                <Ionicons name="calendar-outline" size={18} color="#E65100" />
                <Text style={styles.missingTitle}>
                  Non-Trading Days & Market Closures ({missingDates.length} Days)
                </Text>
              </View>
              <Text style={styles.missingNotice}>
                To preserve strict scientific integrity, missing auction days are never filled with synthetic
                interpolations or fabricated data.
              </Text>
              <View style={styles.missingList}>
                {missingDates.slice(0, 4).map((mDate) => (
                  <View key={mDate.date} style={styles.missingRow}>
                    <Text style={styles.missingDateText}>{mDate.date} ({mDate.dayOfWeek})</Text>
                    <Text style={styles.missingReason}>{mDate.reason}</Text>
                  </View>
                ))}
                {missingDates.length > 4 && (
                  <Text style={styles.moreMissingText}>+ {missingDates.length - 4} other non-trading days</Text>
                )}
              </View>
            </Card>

            <View style={styles.disclaimerBox}>
              <Ionicons name="information-circle-outline" size={16} color="#546E7A" style={{ marginTop: 2 }} />
              <Text style={styles.disclaimerText}>{t('noForecastDisclaimer')}</Text>
            </View>
          </>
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
  topSelectorRow: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  selectorChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  selectorChipActive: {
    backgroundColor: COLORS.primary,
  },
  selectorChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  selectorChipTextActive: {
    color: '#FFFFFF',
  },
  controlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#EAEAEA',
  },
  mandiScroll: {
    paddingRight: SPACING.sm,
  },
  mandiChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 6,
  },
  mandiChipActive: {
    backgroundColor: '#E8F5E9',
    borderColor: COLORS.primary,
  },
  mandiChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  mandiChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  periodToggle: {
    flexDirection: 'row',
    backgroundColor: '#EEEEEE',
    borderRadius: 6,
    padding: 2,
  },
  periodBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  periodBtnActive: {
    backgroundColor: '#FFFFFF',
    ...SHADOWS.sm,
  },
  periodBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  periodBtnTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2,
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
  noDataCard: {
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  noDataTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  noDataDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  statCommodity: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statPeriod: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  trendBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  priceHeroRow: {
    flexDirection: 'row',
    backgroundColor: '#F9FBF9',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  heroPriceItem: {
    flex: 1,
    alignItems: 'center',
  },
  priceSubLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  latestPriceText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1B5E20',
    marginTop: 2,
  },
  avgPriceText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#37474F',
    marginTop: 2,
  },
  unitText: {
    fontSize: 9,
    color: COLORS.textSecondary,
  },
  rangeSummaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 8,
  },
  rangeItem: {
    alignItems: 'center',
  },
  rangeTitle: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  rangeValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  chartTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 150,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    gap: 4,
    justifyContent: 'space-between',
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barPriceText: {
    fontSize: 8,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  barFill: {
    width: '70%',
    backgroundColor: '#81C784',
    borderRadius: 3,
    minHeight: 12,
  },
  barFillLatest: {
    backgroundColor: '#2E7D32',
  },
  barDateLabel: {
    fontSize: 9,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  chartLegend: {
    fontSize: 10,
    color: '#9E9E9E',
    textAlign: 'center',
    marginTop: 6,
  },
  missingCard: {
    backgroundColor: '#FFF8E1',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  missingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  missingTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E65100',
  },
  missingNotice: {
    fontSize: 11,
    color: '#795548',
    marginBottom: 8,
    lineHeight: 15,
  },
  missingList: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.xs + 2,
  },
  missingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  missingDateText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  missingReason: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  moreMissingText: {
    fontSize: 10,
    color: '#8D6E63',
    textAlign: 'center',
    marginTop: 4,
  },
  disclaimerBox: {
    flexDirection: 'row',
    backgroundColor: '#ECEFF1',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    gap: 8,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 10,
    color: '#455A64',
    lineHeight: 14,
  },
});

export default PriceTrendsScreen;
