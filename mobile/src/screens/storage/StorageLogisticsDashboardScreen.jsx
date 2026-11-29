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
import { storageService } from '../../services/api';

export const StorageLogisticsDashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadDashboardData = useCallback(async () => {
    try {
      const res = await storageService.getDashboardSummary();
      if (res && res.success) {
        setSummary(res);
      }
    } catch (err) {
      console.warn('Storage dashboard fetch notice:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadDashboardData();
  };

  const metrics = summary?.metrics || {
    totalHarvestRecords: 0,
    totalHarvestedQtl: 0,
    totalStoredQtl: 0,
    totalAvailableQtl: 0,
    totalDispatchedQtl: 0,
    activeLotsCount: 0,
  };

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
          <Text style={styles.headerTitle}>{t('storageLogisticsTitle')}</Text>
          <Text style={styles.headerSubtitle}>{t('storageLogisticsSubtitle')}</Text>
        </View>
        <TouchableOpacity
          style={styles.historyBtn}
          onPress={() => navigation.navigate('StorageHistory')}
          accessibilityLabel="View History"
        >
          <Ionicons name="time-outline" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        showsVerticalScrollIndicator={false}
      >
        
        <Card style={styles.metricsCard}>
          <View style={styles.metricsHeader}>
            <View style={styles.metricsBadge}>
              <Ionicons name="cube-outline" size={14} color="#15803D" />
              <Text style={styles.metricsBadgeText}>Harvest & Inventory Balance</Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('AddHarvest')}
              style={styles.addHarvestQuickBtn}
            >
              <Ionicons name="add" size={14} color="#FFFFFF" />
              <Text style={styles.addHarvestQuickText}>{t('addHarvestBtn')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>{t('availableStockLabel')}</Text>
              <Text style={[styles.metricVal, { color: '#15803D' }]}>{metrics.totalAvailableQtl} Qtl</Text>
              <Text style={styles.metricSub}>Ready for sale / dispatch</Text>
            </View>

            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>{t('storedStockLabel')}</Text>
              <Text style={[styles.metricVal, { color: '#2563EB' }]}>{metrics.totalStoredQtl} Qtl</Text>
              <Text style={styles.metricSub}>{metrics.activeLotsCount} active storage lot(s)</Text>
            </View>
          </View>

          <View style={styles.metricsDivider} />

          <View style={styles.metricsFooterRow}>
            <View style={styles.footerStat}>
              <Text style={styles.footerStatLabel}>Total Harvested:</Text>
              <Text style={styles.footerStatVal}>{metrics.totalHarvestedQtl} Qtl</Text>
            </View>
            <View style={styles.footerStat}>
              <Text style={styles.footerStatLabel}>{t('dispatchedStockLabel')}:</Text>
              <Text style={styles.footerStatVal}>{metrics.totalDispatchedQtl} Qtl</Text>
            </View>
          </View>
        </Card>

        <Text style={styles.sectionHeading}>Post-Harvest Tools & Services</Text>
        <View style={styles.grid}>
          
          <TouchableOpacity
            style={styles.gridTile}
            onPress={() => navigation.navigate('HarvestManagement')}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="leaf-outline" size={24} color="#15803D" />
            </View>
            <Text style={styles.tileTitle}>{t('harvestManagerCardTitle')}</Text>
            <Text style={styles.tileDesc}>{t('harvestManagerCardDesc')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridTile}
            onPress={() => navigation.navigate('SmartStorageAdvisor')}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="shield-checkmark-outline" size={24} color="#2563EB" />
            </View>
            <Text style={styles.tileTitle}>{t('storageAdvisorCardTitle')}</Text>
            <Text style={styles.tileDesc}>{t('storageAdvisorCardDesc')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridTile}
            onPress={() => navigation.navigate('StorageFacilityDiscovery')}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#F3E8FF' }]}>
              <Ionicons name="business-outline" size={24} color="#7E22CE" />
            </View>
            <Text style={styles.tileTitle}>{t('warehouseDiscoveryCardTitle')}</Text>
            <Text style={styles.tileDesc}>{t('warehouseDiscoveryCardDesc')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridTile}
            onPress={() => navigation.navigate('TransportCostEstimator')}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="bus-outline" size={24} color="#D97706" />
            </View>
            <Text style={styles.tileTitle}>{t('transportEstimatorCardTitle')}</Text>
            <Text style={styles.tileDesc}>{t('transportEstimatorCardDesc')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridTile}
            onPress={() => navigation.navigate('LogisticsComparison')}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#E0F2FE' }]}>
              <Ionicons name="git-compare-outline" size={24} color="#0284C7" />
            </View>
            <Text style={styles.tileTitle}>{t('logisticsComparisonTitle')}</Text>
            <Text style={styles.tileDesc}>{t('logisticsComparisonDesc')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridTile}
            onPress={() => navigation.navigate('StorageInventory')}
          >
            <View style={[styles.tileIconCircle, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="archive-outline" size={24} color="#DC2626" />
            </View>
            <Text style={styles.tileTitle}>{t('inventoryTitle')}</Text>
            <Text style={styles.tileDesc}>{t('inventorySubtitle')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listSectionHeader}>
          <Text style={styles.sectionHeading}>Recent Dispatch Movements</Text>
          <TouchableOpacity onPress={() => navigation.navigate('StorageHistory')}>
            <Text style={styles.seeAllText}>View History</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        ) : summary?.recentMovements && summary.recentMovements.length > 0 ? (
          summary.recentMovements.map((m) => (
            <Card key={m._id} style={styles.movementRowCard}>
              <View style={styles.movementLeft}>
                <View
                  style={[
                    styles.movementIconCircle,
                    {
                      backgroundColor:
                        m.movementType === 'INTAKE' ? '#DCFCE7' : '#EFF6FF',
                    },
                  ]}
                >
                  <Ionicons
                    name={m.movementType === 'INTAKE' ? 'arrow-down' : 'arrow-up'}
                    size={16}
                    color={m.movementType === 'INTAKE' ? '#15803D' : '#2563EB'}
                  />
                </View>
                <View style={{ marginLeft: 10 }}>
                  <Text style={styles.movementTitle}>
                    {m.cropName} • {m.quantityQuintals} Qtl
                  </Text>
                  <Text style={styles.movementDestination}>To: {m.destination}</Text>
                </View>
              </View>
              <View style={styles.movementRight}>
                <Text style={styles.movementDate}>
                  {new Date(m.movementDate).toLocaleDateString()}
                </Text>
                <Text style={styles.movementBalance}>Bal: {m.balanceAfterMovement}q</Text>
              </View>
            </Card>
          ))
        ) : (
          <Card style={styles.emptyActivityCard}>
            <Ionicons name="receipt-outline" size={28} color={COLORS.textSecondary} />
            <Text style={styles.emptyActivityText}>No dispatch movements recorded yet</Text>
          </Card>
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
  historyBtn: {
    padding: SPACING.xs,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 130, 
  },
  metricsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.md,
  },
  metricsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  metricsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  metricsBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  addHarvestQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 2,
  },
  addHarvestQuickText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginVertical: SPACING.xs,
  },
  metricItem: {
    flex: 1,
    backgroundColor: '#F8FAF8',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
  },
  metricLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  metricVal: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  metricSub: {
    fontSize: 10,
    color: '#71717A',
    marginTop: 2,
  },
  metricsDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: SPACING.sm,
  },
  metricsFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerStatLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  footerStatVal: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sectionHeading: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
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
    minHeight: 148,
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
  loaderWrap: {
    padding: SPACING.md,
    alignItems: 'center',
  },
  movementRowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  movementLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  movementIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  movementTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  movementDestination: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  movementRight: {
    alignItems: 'flex-end',
  },
  movementDate: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  movementBalance: {
    fontSize: 11,
    fontWeight: '600',
    color: '#15803D',
    marginTop: 1,
  },
  emptyActivityCard: {
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyActivityText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
});

export default StorageLogisticsDashboardScreen;
