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

const STATUS_FILTERS = [
  { id: 'ALL', labelEn: 'All Lots', labelGu: 'બધા લોટ', labelHi: 'सभी लॉट' },
  { id: 'ACTIVE', labelEn: 'Active Stock', labelGu: 'હાલનો સ્ટોક', labelHi: 'सक्रिय स्टॉक' },
  { id: 'PARTIALLY_DISPATCHED', labelEn: 'Partial Dispatched', labelGu: 'અંશતઃ મોકલેલ', labelHi: 'आंशिक डिस्पैच' },
  { id: 'COMPLETELY_DISPATCHED', labelEn: 'Fully Dispatched', labelGu: 'સંપૂર્ણ વેચાયેલ', labelHi: 'पूर्ण डिस्पैच' },
];

export const StorageInventoryScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [inventoryList, setInventoryList] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchInventory = useCallback(async () => {
    try {
      const params = {};
      if (selectedStatus !== 'ALL') {
        params.status = selectedStatus;
      }
      const res = await storageService.getInventory(params);
      if (res && res.success) {
        setInventoryList(res.inventory || []);
      }
    } catch (err) {
      console.warn('Inventory fetch error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedStatus]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchInventory();
  };

  const totalAvailable = inventoryList.reduce((acc, item) => acc + (item.availableQuantityQuintals || 0), 0);
  const totalDispatched = inventoryList.reduce((acc, item) => acc + (item.dispatchedQuantityQuintals || 0), 0);
  const totalStored = inventoryList.reduce((acc, item) => acc + (item.initialQuantityQuintals || 0), 0);

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE':
        return '#15803d';
      case 'PARTIALLY_DISPATCHED':
        return '#d97706';
      case 'COMPLETELY_DISPATCHED':
        return '#64748b';
      default:
        return COLORS.primary;
    }
  };

  const getStatusLabel = (status) => {
    if (language === 'gu') {
      if (status === 'ACTIVE') return 'સક્રિય સ્ટોક';
      if (status === 'PARTIALLY_DISPATCHED') return 'અંશતઃ રવાના';
      if (status === 'COMPLETELY_DISPATCHED') return 'સંપૂર્ણ રવાના';
    } else if (language === 'hi') {
      if (status === 'ACTIVE') return 'सक्रिय स्टॉक';
      if (status === 'PARTIALLY_DISPATCHED') return 'आंशिक डिस्पैच';
      if (status === 'COMPLETELY_DISPATCHED') return 'पूर्ण डिस्पैच';
    }
    return status;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>
            {language === 'gu' ? 'સંગ્રહ સ્ટોક અને રવાનગી' : language === 'hi' ? 'भंडारित स्टॉक और डिस्पैच' : 'Stored Produce Inventory'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {language === 'gu' ? 'લોટ મુજબ સ્ટોક અને મંડી રવાનગી' : language === 'hi' ? 'लॉट अनुसार स्टॉक ट्रैकिंग' : 'Track Active Lots & Dispatches'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.historyTopBtn}
          onPress={() => navigation.navigate('StorageHistory')}
        >
          <Ionicons name="time-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.kpiContainer}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>
            {language === 'gu' ? 'ઉપલબ્ધ સ્ટોક' : language === 'hi' ? 'उपलब्ध स्टॉक' : 'Available Stock'}
          </Text>
          <Text style={[styles.kpiValue, { color: '#15803d' }]}>{totalAvailable.toFixed(1)} Qtl</Text>
        </View>

        <View style={styles.kpiDivider} />

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>
            {language === 'gu' ? 'રવાના કરેલ' : language === 'hi' ? 'डिस्पैच किया' : 'Dispatched'}
          </Text>
          <Text style={[styles.kpiValue, { color: '#d97706' }]}>{totalDispatched.toFixed(1)} Qtl</Text>
        </View>

        <View style={styles.kpiDivider} />

        <View style={styles.kpiCard}>
          <Text style={styles.kpiLabel}>
            {language === 'gu' ? 'કુલ સંગ્રહ' : language === 'hi' ? 'कुल भंडारित' : 'Total Intake'}
          </Text>
          <Text style={styles.kpiValue}>{totalStored.toFixed(1)} Qtl</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filtersContent}
      >
        {STATUS_FILTERS.map((f) => {
          const isSelected = selectedStatus === f.id;
          return (
            <TouchableOpacity
              key={f.id}
              style={[styles.filterPill, isSelected && styles.filterPillActive]}
              onPress={() => setSelectedStatus(f.id)}
            >
              <Text style={[styles.filterPillText, isSelected && styles.filterPillTextActive]}>
                {language === 'gu' ? f.labelGu : language === 'hi' ? f.labelHi : f.labelEn}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>
            {language === 'gu' ? 'સ્ટોક વિગતો મેળવી રહ્યા છીએ...' : 'Loading stored inventory lots...'}
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        >
          {inventoryList.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="cube-outline" size={48} color={COLORS.textSecondary} />
              <Text style={styles.emptyTitle}>
                {language === 'gu' ? 'કોઈ સંગ્રહ સ્ટોક નથી' : language === 'hi' ? 'कोई भंडारित स्टॉक नहीं' : 'No Active Inventory'}
              </Text>
              <Text style={styles.emptyDesc}>
                {language === 'gu'
                  ? 'લણણી કરેલ પાકને સંગ્રહાગારમાં દાખલ કરવા "નવો લણણી રેકોર્ડ" બનાવો.'
                  : language === 'hi'
                  ? 'फसल को भंडारण में जोड़ने के लिए नया कटाई रिकॉर्ड दर्ज करें।'
                  : 'Register a harvest or intake produce to track post-harvest lots and record mandi dispatches.'}
              </Text>
              <TouchableOpacity
                style={styles.addHarvestBtn}
                onPress={() => navigation.navigate('AddHarvest')}
              >
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={styles.addHarvestBtnText}>
                  {language === 'gu' ? 'પાક લણણી દાખલ કરો' : language === 'hi' ? 'उपज दर्ज करें' : 'Register Harvest'}
                </Text>
              </TouchableOpacity>
            </Card>
          ) : (
            inventoryList.map((item) => {
              const statusColor = getStatusColor(item.status);
              const daysInStorage = item.daysInStorage || 0;
              const hasAvailable = item.availableQuantityQuintals > 0;

              return (
                <Card key={item._id || item.lotNumber} style={styles.lotCard}>
                  
                  <View style={styles.lotTopRow}>
                    <View style={styles.lotTitleWrap}>
                      <Text style={styles.lotCropName}>
                        {item.cropName || item.cropId} {item.variety ? `(${item.variety})` : ''}
                      </Text>
                      <Text style={styles.lotNumberText}>Lot: {item.lotNumber}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor + '18' }]}>
                      <Text style={[styles.statusBadgeText, { color: statusColor }]}>
                        {getStatusLabel(item.status)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.lotMetaStrip}>
                    <View style={styles.metaCol}>
                      <Ionicons name="business-outline" size={14} color={COLORS.textSecondary} />
                      <Text style={styles.metaColText}>
                        {item.facilityName || item.storageType || 'On-Farm Storage'}
                      </Text>
                    </View>
                    <View style={styles.metaCol}>
                      <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
                      <Text style={styles.metaColText}>
                        {language === 'gu' ? `${daysInStorage} દિવસથી સંગ્રહિત` : `In storage ${daysInStorage} days`}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.quantityGrid}>
                    <View style={styles.quantityBox}>
                      <Text style={styles.qtyLabel}>
                        {language === 'gu' ? 'કુલ આવક' : 'Initial Intake'}
                      </Text>
                      <Text style={styles.qtyVal}>{item.initialQuantityQuintals} Qtl</Text>
                      <Text style={styles.qtySub}>({(item.initialQuantityQuintals * 5).toFixed(0)} Mann)</Text>
                    </View>

                    <View style={[styles.quantityBox, styles.availQtyBox]}>
                      <Text style={[styles.qtyLabel, { color: '#166534' }]}>
                        {language === 'gu' ? 'ઉપલબ્ધ બાકી' : 'Available'}
                      </Text>
                      <Text style={[styles.qtyVal, { color: '#15803d' }]}>
                        {item.availableQuantityQuintals} Qtl
                      </Text>
                      <Text style={[styles.qtySub, { color: '#166534' }]}>
                        ({(item.availableQuantityQuintals * 5).toFixed(0)} Mann)
                      </Text>
                    </View>

                    <View style={styles.quantityBox}>
                      <Text style={styles.qtyLabel}>
                        {language === 'gu' ? 'મોકલેલ' : 'Dispatched'}
                      </Text>
                      <Text style={styles.qtyVal}>{item.dispatchedQuantityQuintals} Qtl</Text>
                      <Text style={styles.qtySub}>({(item.dispatchedQuantityQuintals * 5).toFixed(0)} Mann)</Text>
                    </View>
                  </View>

                  {daysInStorage > 90 && (
                    <View style={styles.agingWarningBox}>
                      <Ionicons name="alert-circle-outline" size={14} color="#b45309" />
                      <Text style={styles.agingWarningText}>
                        {language === 'gu'
                          ? 'આ માલ ૯૦+ દિવસથી સંગ્રહિત છે. ભેજ અને જીવાત તપાસ કરવી સલાહભર્યું છે.'
                          : 'In storage for over 90 days. Check for insect infestation and moisture buildup.'}
                      </Text>
                    </View>
                  )}

                  <View style={styles.lotActionsRow}>
                    {hasAvailable ? (
                      <TouchableOpacity
                        style={styles.dispatchBtn}
                        onPress={() =>
                          navigation.navigate('ProduceDispatch', {
                            inventoryId: item._id,
                            lotNumber: item.lotNumber,
                            cropName: item.cropName || item.cropId,
                            variety: item.variety,
                            availableQuantityQuintals: item.availableQuantityQuintals,
                            storageType: item.storageType,
                            facilityName: item.facilityName,
                          })
                        }
                      >
                        <Ionicons name="arrow-up-circle-outline" size={16} color="#fff" />
                        <Text style={styles.dispatchBtnText}>
                          {language === 'gu' ? 'મંડી / વેપારીને મોકલો' : language === 'hi' ? 'उपज डिस्पैच करें' : 'Dispatch Produce'}
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.completedBadge}>
                        <Ionicons name="checkmark-done" size={14} color="#64748b" />
                        <Text style={styles.completedBadgeText}>
                          {language === 'gu' ? 'બધો સ્ટોક વેચાઈ ગયેલ છે' : 'Completely Dispatched'}
                        </Text>
                      </View>
                    )}

                    <TouchableOpacity
                      style={styles.historyBtn}
                      onPress={() =>
                        navigation.navigate('StorageHistory', {
                          lotNumber: item.lotNumber,
                        })
                      }
                    >
                      <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                  </View>
                </Card>
              );
            })
          )}

          <View style={{ height: SPACING.xl }} />
        </ScrollView>
      )}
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
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: SPACING.xs,
    marginRight: SPACING.sm,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  historyTopBtn: {
    padding: SPACING.xs,
  },
  kpiContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  kpiCard: {
    flex: 1,
    alignItems: 'center',
  },
  kpiDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginVertical: 4,
  },
  kpiLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  kpiValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  filtersScroll: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexGrow: 0,
    height: 52,
  },
  filtersContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
  },
  filterPill: {
    paddingHorizontal: 16,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#f1f5f9',
    marginRight: SPACING.xs,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterPillTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 130,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  emptyDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
    lineHeight: 18,
  },
  addHarvestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
    gap: 6,
  },
  addHarvestBtnText: {
    color: '#fff',
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  lotCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  lotTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xs,
  },
  lotTitleWrap: {
    flex: 1,
  },
  lotCropName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  lotNumberText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontFamily: 'monospace',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.sm,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  lotMetaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 4,
    marginVertical: SPACING.xs,
    gap: SPACING.md,
  },
  metaCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaColText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  quantityGrid: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xs,
    marginVertical: SPACING.xs,
    gap: 4,
  },
  quantityBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
  },
  availQtyBox: {
    backgroundColor: '#f0fdf4',
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  qtyLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  qtyVal: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  qtySub: {
    fontSize: 9,
    color: COLORS.textSecondary,
  },
  agingWarningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    padding: 6,
    borderRadius: BORDER_RADIUS.sm,
    marginVertical: 4,
    gap: 4,
  },
  agingWarningText: {
    fontSize: 10,
    color: '#92400e',
    flex: 1,
  },
  lotActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    gap: SPACING.xs,
  },
  dispatchBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 9,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  dispatchBtnText: {
    color: '#fff',
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  completedBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    paddingVertical: 9,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  completedBadgeText: {
    color: '#64748b',
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  historyBtn: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default StorageInventoryScreen;
