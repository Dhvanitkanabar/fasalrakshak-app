import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useLanguage } from '../../contexts/LanguageContext';
import { marketService } from '../../services/api';

export const MandiComparisonResultsScreen = ({ route, navigation }) => {
  const { t, language } = useLanguage();

  const commodity = route?.params?.commodity || 'cotton';
  const initialOptions = route?.params?.mandiOptions || [];
  const [quantityQuintals, setQuantityQuintals] = useState('25');
  const [comparisonResult, setComparisonResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const runComparison = useCallback(async () => {
    if (initialOptions.length === 0) return;
    setIsLoading(true);
    try {
      const res = await marketService.compareMandis({
        commodity,
        quantityQuintals: parseFloat(quantityQuintals) || 25,
        mandiOptions: initialOptions,
      });

      if (res && res.success) {
        setComparisonResult(res);
      }
    } catch (err) {
      console.warn('Comparison evaluation error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [commodity, initialOptions, quantityQuintals]);

  useEffect(() => {
    runComparison();
  }, [runComparison]);

  const bestOption = comparisonResult?.recommendedOption;
  const rankedOptions = comparisonResult?.rankedOptions || [];
  const warningNotices = comparisonResult?.warningNotices || [];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('bestMandiRecommendation')}</Text>
          <Text style={styles.headerSubtitle}>Multi-Mandi Net Return Analysis</Text>
        </View>
      </View>

      <View style={styles.lotSizeBar}>
        <Text style={styles.lotSizeLabel}>Evaluating Lot Size:</Text>
        <View style={styles.lotInputWrap}>
          <TextInput
            style={styles.lotInput}
            keyboardType="numeric"
            value={quantityQuintals}
            onChangeText={setQuantityQuintals}
          />
          <Text style={styles.lotUnit}>Quintals</Text>
        </View>
        <TouchableOpacity style={styles.recalcBtn} onPress={runComparison}>
          <Text style={styles.recalcBtnText}>Update</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>Evaluating transport costs and net realization...</Text>
          </View>
        ) : !comparisonResult ? (
          <Card style={styles.noDataCard}>
            <Ionicons name="alert-circle-outline" size={36} color={COLORS.textSecondary} />
            <Text style={styles.noDataTitle}>No Comparison Data Available</Text>
            <Text style={styles.noDataDesc}>Please select at least 2 mandis from Nearby Mandi Comparison.</Text>
          </Card>
        ) : (
          <>
            
            <Card style={styles.heroRecommendationCard}>
              <View style={styles.heroRecHeader}>
                <View style={styles.winnerBadge}>
                  <Ionicons name="trophy" size={16} color="#F57F17" />
                  <Text style={styles.winnerBadgeText}>Top Net Realization Option</Text>
                </View>
                <Text style={styles.winnerRank}>#1 Ranked Mandi</Text>
              </View>

              <Text style={styles.winnerMandiName}>{bestOption?.mandiName}</Text>
              <Text style={styles.winnerNetReturn}>₹{bestOption?.estimatedNetReturn.toLocaleString('en-IN')}</Text>
              <Text style={styles.winnerNetReturnSub}>
                Estimated Net In-Hand (₹{bestOption?.netReturnPerQuintal}/q)
              </Text>

              <View style={styles.rationaleBox}>
                <Ionicons name="bulb-outline" size={18} color="#1565C0" style={{ marginTop: 2 }} />
                <Text style={styles.rationaleText}>{comparisonResult.decisionRationale}</Text>
              </View>
            </Card>

            {warningNotices.length > 0 && (
              <View style={styles.warningsContainer}>
                {warningNotices.map((warn, i) => (
                  <View key={i} style={styles.warningItem}>
                    <Ionicons name="time-outline" size={16} color="#E65100" style={{ marginTop: 2 }} />
                    <Text style={styles.warningText}>{warn}</Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={styles.sectionHeading}>Detailed Mandi Comparison Breakdown</Text>
            {rankedOptions.map((opt, index) => {
              const isWinner = index === 0;
              const diffFromBest =
                index > 0
                  ? Math.round((bestOption.estimatedNetReturn - opt.estimatedNetReturn) * 100) / 100
                  : 0;

              return (
                <Card key={opt.mandiId} style={[styles.mandiRankCard, isWinner && styles.mandiRankCardWinner]}>
                  <View style={styles.rankHeaderRow}>
                    <View style={styles.rankPillWrap}>
                      <View style={[styles.rankNumberCircle, isWinner && styles.rankNumberCircleWinner]}>
                        <Text style={[styles.rankNumberText, isWinner && styles.rankNumberTextWinner]}>
                          #{index + 1}
                        </Text>
                      </View>
                      <View>
                        <Text style={styles.rankedMandiName}>{opt.mandiName}</Text>
                        <Text style={styles.rankedDistance}>
                          {opt.distanceKm !== null ? `${opt.distanceKm} km away` : 'Distance unknown'}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.rankedPriceWrap}>
                      <Text style={styles.rankedPrice}>₹{opt.pricePerQuintal}</Text>
                      <Text style={styles.rankedPriceUnit}>/ Qtl</Text>
                    </View>
                  </View>

                  <View style={styles.costTable}>
                    <View style={styles.costRow}>
                      <Text style={styles.costLabel}>Gross Sale Value</Text>
                      <Text style={styles.costValGreen}>₹{opt.grossSaleValue.toLocaleString('en-IN')}</Text>
                    </View>
                    <View style={styles.costRow}>
                      <Text style={styles.costLabel}>
                        Transport Expenses {opt.isTransportEstimatedFromDistance ? '(Est. ₹35/km)' : ''}
                      </Text>
                      <Text style={styles.costValRed}>- ₹{opt.expensesBreakdown.transportCost.amount}</Text>
                    </View>
                    <View style={styles.costRow}>
                      <Text style={styles.costLabel}>Handling, Cess & Other</Text>
                      <Text style={styles.costValRed}>
                        - ₹
                        {opt.totalExpenses - opt.expensesBreakdown.transportCost.amount}
                      </Text>
                    </View>
                    <View style={[styles.costRow, styles.costRowNet]}>
                      <Text style={styles.netLabel}>Estimated Net Return</Text>
                      <Text style={styles.netVal}>₹{opt.estimatedNetReturn.toLocaleString('en-IN')}</Text>
                    </View>
                  </View>

                  {index > 0 && (
                    <View style={styles.diffBar}>
                      <Ionicons name="arrow-down-circle" size={14} color="#C62828" />
                      <Text style={styles.diffText}>
                        Yields ₹{diffFromBest.toLocaleString('en-IN')} less than {bestOption.mandiName}
                      </Text>
                    </View>
                  )}
                </Card>
              );
            })}

            <View style={styles.statutoryDisclaimerBox}>
              <Ionicons name="information-circle-outline" size={16} color="#546E7A" style={{ marginTop: 2 }} />
              <Text style={styles.statutoryDisclaimerText}>
                {t('netReturnProfitDisclaimer')}
              </Text>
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
  lotSizeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  lotSizeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginRight: 8,
  },
  lotInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CFD8DC',
    borderRadius: 6,
    paddingHorizontal: 8,
    height: 32,
    marginRight: 8,
  },
  lotInput: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    width: 40,
    textAlign: 'center',
  },
  lotUnit: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  recalcBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  recalcBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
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
  heroRecommendationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: '#C8E6C9',
    ...SHADOWS.md,
  },
  heroRecHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  winnerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  winnerBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#E65100',
  },
  winnerRank: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2E7D32',
  },
  winnerMandiName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  winnerNetReturn: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1B5E20',
    marginTop: 4,
  },
  winnerNetReturnSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  rationaleBox: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: '#BBDEFB',
    gap: 8,
  },
  rationaleText: {
    flex: 1,
    fontSize: 12,
    color: '#0D47A1',
    lineHeight: 16,
    fontWeight: '500',
  },
  warningsContainer: {
    marginBottom: SPACING.md,
    gap: 6,
  },
  warningItem: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    padding: SPACING.xs + 4,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: '#FFE0B2',
    gap: 6,
  },
  warningText: {
    flex: 1,
    fontSize: 11,
    color: '#E65100',
    lineHeight: 15,
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  mandiRankCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: '#EAEAEA',
  },
  mandiRankCardWinner: {
    borderColor: '#81C784',
    backgroundColor: '#F9FBF9',
  },
  rankHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  rankPillWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rankNumberCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#EEEEEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNumberCircleWinner: {
    backgroundColor: '#2E7D32',
  },
  rankNumberText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  rankNumberTextWinner: {
    color: '#FFFFFF',
  },
  rankedMandiName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  rankedDistance: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  rankedPriceWrap: {
    alignItems: 'flex-end',
  },
  rankedPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1B5E20',
  },
  rankedPriceUnit: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  costTable: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 6,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  costLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  costValGreen: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2E7D32',
  },
  costValRed: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C62828',
  },
  costRowNet: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 6,
    marginTop: 4,
  },
  netLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  netVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1B5E20',
  },
  diffBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 8,
    gap: 4,
  },
  diffText: {
    fontSize: 11,
    color: '#C62828',
    fontWeight: '600',
  },
  statutoryDisclaimerBox: {
    flexDirection: 'row',
    backgroundColor: '#ECEFF1',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    marginTop: SPACING.sm,
    gap: 8,
  },
  statutoryDisclaimerText: {
    flex: 1,
    fontSize: 10,
    color: '#455A64',
    lineHeight: 14,
  },
});

export default MandiComparisonResultsScreen;
