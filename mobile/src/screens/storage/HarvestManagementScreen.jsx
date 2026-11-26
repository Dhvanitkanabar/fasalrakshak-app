import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useLanguage } from '../../contexts/LanguageContext';
import { storageService } from '../../services/api';

export const HarvestManagementScreen = ({ navigation }) => {
  const { t, language } = useLanguage();

  const [harvests, setHarvests] = useState([]);
  const [selectedCropFilter, setSelectedCropFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const cropFilters = [
    { id: 'all', name: 'All Crops' },
    { id: 'cotton', name: 'Cotton' },
    { id: 'groundnut', name: 'Groundnut' },
    { id: 'wheat', name: 'Wheat' },
    { id: 'cumin', name: 'Cumin' },
    { id: 'castor', name: 'Castor' },
  ];

  const loadHarvests = useCallback(async () => {
    try {
      const res = await storageService.getHarvests({
        cropId: selectedCropFilter !== 'all' ? selectedCropFilter : undefined,
      });
      if (res && res.success) {
        setHarvests(res.records || []);
      }
    } catch (err) {
      console.warn('Harvest load notice:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedCropFilter]);

  useEffect(() => {
    setIsLoading(true);
    loadHarvests();
  }, [loadHarvests]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadHarvests();
  };

  const handleDeleteHarvest = (id) => {
    Alert.alert('Remove Harvest Record', 'Are you sure you want to delete this harvest record?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await storageService.deleteHarvest(id);
            setHarvests((prev) => prev.filter((h) => h._id !== id));
          } catch (err) {
            Alert.alert('Cannot Delete', err.message || 'Record has active inventory or dispatch history');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('harvestManagerCardTitle')}</Text>
          <Text style={styles.headerSubtitle}>Manage Harvested Produce Lots</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddHarvest')}
        >
          <Ionicons name="add-circle" size={26} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {cropFilters.map((f) => {
            const isSelected = selectedCropFilter === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                style={[styles.filterChip, isSelected && styles.filterChipActive]}
                onPress={() => setSelectedCropFilter(f.id)}
              >
                <Text style={[styles.filterChipText, isSelected && styles.filterChipTextActive]}>
                  {f.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      >
        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>Loading harvest records...</Text>
          </View>
        ) : harvests.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="leaf-outline" size={44} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>No Harvest Records Found</Text>
            <Text style={styles.emptyDesc}>
              Register your newly harvested crop yield to track storage allocation, moisture percentage, and market sales.
            </Text>
            <TouchableOpacity
              style={styles.emptyAddBtn}
              onPress={() => navigation.navigate('AddHarvest')}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.emptyAddBtnText}>{t('addHarvestBtn')}</Text>
            </TouchableOpacity>
          </Card>
        ) : (
          harvests.map((h) => (
            <Card key={h._id} style={styles.harvestCard}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cropTitle}>
                    {h.cropName} {h.variety ? `(${h.variety})` : ''}
                  </Text>
                  <Text style={styles.harvestDate}>
                    Harvested: {new Date(h.harvestDate).toLocaleDateString()} • {h.currentStorageLocation}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteHarvest(h._id)} style={styles.trashBtn}>
                  <Ionicons name="trash-outline" size={16} color="#9E9E9E" />
                </TouchableOpacity>
              </View>

              <View style={styles.badgeRow}>
                <View style={styles.qualityBadge}>
                  <Text style={styles.qualityBadgeText}>Quality: {h.qualityCondition}</Text>
                </View>
                {h.moisturePercentage !== null && (
                  <View style={[styles.moistureBadge, h.moisturePercentage > 11 && styles.moistureBadgeHigh]}>
                    <Ionicons
                      name="water-outline"
                      size={12}
                      color={h.moisturePercentage > 11 ? '#C62828' : '#15803D'}
                    />
                    <Text
                      style={[
                        styles.moistureBadgeText,
                        h.moisturePercentage > 11 && { color: '#C62828' },
                      ]}
                    >
                      Moisture: {h.moisturePercentage}%
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.qtyGrid}>
                <View style={styles.qtyBox}>
                  <Text style={styles.qtyBoxLabel}>Total Harvested</Text>
                  <Text style={styles.qtyBoxVal}>{h.quantityQuintals} Qtl</Text>
                </View>
                <View style={styles.qtyBox}>
                  <Text style={styles.qtyBoxLabel}>{t('availableStockLabel')}</Text>
                  <Text style={[styles.qtyBoxVal, { color: '#15803D' }]}>
                    {h.availableQuantityQuintals} Qtl
                  </Text>
                </View>
                <View style={styles.qtyBox}>
                  <Text style={styles.qtyBoxLabel}>{t('storedStockLabel')}</Text>
                  <Text style={[styles.qtyBoxVal, { color: '#2563EB' }]}>
                    {h.storedQuantityQuintals} Qtl
                  </Text>
                </View>
                <View style={styles.qtyBox}>
                  <Text style={styles.qtyBoxLabel}>{t('dispatchedStockLabel')}</Text>
                  <Text style={[styles.qtyBoxVal, { color: '#7E22CE' }]}>
                    {h.dispatchedQuantityQuintals} Qtl
                  </Text>
                </View>
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.storageAdvisorBtn}
                  onPress={() =>
                    navigation.navigate('SmartStorageAdvisor', {
                      cropId: h.cropId,
                      moisturePercentage: h.moisturePercentage,
                    })
                  }
                >
                  <Ionicons name="shield-checkmark-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.storageAdvisorBtnText}>Storage Advice</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.storeInventoryBtn}
                  onPress={() =>
                    navigation.navigate('StorageInventory', {
                      harvestRecordId: h._id,
                      cropId: h.cropId,
                      cropName: h.cropName,
                      availableQuantity: h.availableQuantityQuintals,
                    })
                  }
                >
                  <Ionicons name="archive-outline" size={14} color="#FFFFFF" />
                  <Text style={styles.storeInventoryBtnText}>Store in Godown</Text>
                </TouchableOpacity>
              </View>
            </Card>
          ))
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
  addBtn: {
    padding: SPACING.xs,
  },
  filterBar: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  filterScroll: {
    paddingHorizontal: SPACING.md,
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#F5F5F5',
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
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
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  emptyDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: SPACING.md,
    lineHeight: 16,
  },
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 4,
  },
  emptyAddBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  harvestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  cropTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  harvestDate: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  trashBtn: {
    padding: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  qualityBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  qualityBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4B5563',
  },
  moistureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    gap: 3,
  },
  moistureBadgeHigh: {
    backgroundColor: '#FEE2E2',
  },
  moistureBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#15803D',
  },
  qtyGrid: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.xs + 2,
    marginBottom: 10,
  },
  qtyBox: {
    flex: 1,
    alignItems: 'center',
  },
  qtyBoxLabel: {
    fontSize: 9,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  qtyBoxVal: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
  },
  storageAdvisorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  storageAdvisorBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  storeInventoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  storeInventoryBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default HarvestManagementScreen;
