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

const MOVEMENT_FILTERS = [
  { id: 'ALL', labelEn: 'All Movements', labelGu: 'બધા વ્યવહારો', labelHi: 'सभी लेनदेन' },
  { id: 'INTAKE', labelEn: 'Intakes (Stored)', labelGu: 'સ્ટોરેજ આવક', labelHi: 'भंडारण आवक' },
  { id: 'DISPATCH', labelEn: 'Dispatches (Sold/Sent)', labelGu: 'મંડી રવાનગી', labelHi: 'मंडी डिस्पैच' },
];

export const StorageHistoryScreen = ({ route, navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const filterLotNumber = route?.params?.lotNumber || null;

  const [movements, setMovements] = useState([]);
  const [selectedType, setSelectedType] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchMovements = useCallback(async () => {
    try {
      const params = {};
      if (selectedType !== 'ALL') {
        params.movementType = selectedType;
      }
      if (filterLotNumber) {
        params.lotNumber = filterLotNumber;
      }

      const res = await storageService.getMovements(params);
      if (res && res.success) {
        setMovements(res.movements || []);
      }
    } catch (err) {
      console.warn('Movements history error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedType, filterLotNumber]);

  useEffect(() => {
    fetchMovements();
  }, [fetchMovements]);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchMovements();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString(language === 'gu' ? 'gu-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
            {language === 'gu' ? 'સંગ્રહ અને રવાનગી ઇતિહાસ' : language === 'hi' ? 'भंडारण एवं डिस्पैच इतिहास' : 'Movement Audit History'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {filterLotNumber
              ? `Lot: ${filterLotNumber}`
              : language === 'gu'
              ? 'ઉપજ આવક અને મંડી જાવક ચોપડો'
              : 'Audit trail of intakes and dispatches'}
          </Text>
        </View>
      </View>

      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
          {MOVEMENT_FILTERS.map((f) => {
            const isSelected = selectedType === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                style={[styles.filterPill, isSelected && styles.filterPillActive]}
                onPress={() => setSelectedType(f.id)}
              >
                <Text style={[styles.filterPillText, isSelected && styles.filterPillTextActive]}>
                  {language === 'gu' ? f.labelGu : language === 'hi' ? f.labelHi : f.labelEn}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>
            {language === 'gu' ? 'ઇતિહાસ મેળવી રહ્યા છીએ...' : 'Loading movement audit trail...'}
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        >
          {movements.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="document-text-outline" size={48} color={COLORS.textSecondary} />
              <Text style={styles.emptyTitle}>
                {language === 'gu' ? 'કોઈ વ્યવહાર મળ્યો નથી' : language === 'hi' ? 'कोई लेन-देन नहीं मिला' : 'No Movements Found'}
              </Text>
              <Text style={styles.emptyDesc}>
                {language === 'gu'
                  ? 'જ્યારે તમે પાક સંગ્રહ કરશો અથવા મંડીમાં રવાના કરશો, ત્યારે તેની સંપૂર્ણ વિગત અહીં દેખાશે.'
                  : 'Produce intakes and dispatches will be recorded here with an immutable balance audit trail.'}
              </Text>
            </Card>
          ) : (
            movements.map((item, idx) => {
              const isIntake = item.movementType === 'INTAKE';
              const typeColor = isIntake ? '#15803d' : '#0284c7';
              const typeBg = isIntake ? '#f0fdf4' : '#f0f9ff';
              const typeBorder = isIntake ? '#bbf7d0' : '#bae6fd';

              return (
                <Card key={item._id || idx} style={styles.movementCard}>
                  
                  <View style={styles.movementTopRow}>
                    <View style={[styles.typeBadge, { backgroundColor: typeBg, borderColor: typeBorder }]}>
                      <Ionicons
                        name={isIntake ? 'arrow-down-circle' : 'arrow-up-circle'}
                        size={14}
                        color={typeColor}
                      />
                      <Text style={[styles.typeBadgeText, { color: typeColor }]}>
                        {isIntake
                          ? language === 'gu'
                            ? 'સંગ્રહ આવક'
                            : 'INTAKE / STORED'
                          : language === 'gu'
                          ? 'મંડી રવાનગી'
                          : 'DISPATCH / SOLD'}
                      </Text>
                    </View>

                    <Text style={styles.dateText}>{formatDate(item.createdAt || item.date)}</Text>
                  </View>

                  <View style={styles.contentRow}>
                    <View style={styles.cropLotWrap}>
                      <Text style={styles.cropTitle}>
                        {item.cropName || 'Field Produce'}
                      </Text>
                      <Text style={styles.lotText}>Lot: {item.lotNumber}</Text>
                    </View>

                    <View style={styles.quantityWrap}>
                      <Text style={[styles.quantityVal, { color: typeColor }]}>
                        {isIntake ? '+' : '-'}
                        {item.quantityQuintals} Qtl
                      </Text>
                      <Text style={styles.quantitySub}>
                        ({(item.quantityQuintals * 5).toFixed(0)} Mann)
                      </Text>
                    </View>
                  </View>

                  <View style={styles.balanceTrackBox}>
                    <View style={styles.balanceItem}>
                      <Text style={styles.balanceTrackLabel}>
                        {language === 'gu' ? 'અગાઉનો સ્ટોક' : 'Previous Balance'}
                      </Text>
                      <Text style={styles.balanceTrackVal}>
                        {item.previousBalanceQuintals !== undefined ? `${item.previousBalanceQuintals} Qtl` : '0 Qtl'}
                      </Text>
                    </View>

                    <Ionicons name="arrow-forward" size={14} color={COLORS.textSecondary} />

                    <View style={styles.balanceItem}>
                      <Text style={styles.balanceTrackLabel}>
                        {language === 'gu' ? 'નવો સ્ટોક' : 'New Balance'}
                      </Text>
                      <Text style={[styles.balanceTrackVal, { color: COLORS.primary }]}>
                        {item.newBalanceQuintals !== undefined ? `${item.newBalanceQuintals} Qtl` : '—'}
                      </Text>
                    </View>
                  </View>

                  {item.destinationName && (
                    <View style={styles.detailRow}>
                      <Ionicons name="business-outline" size={14} color={COLORS.textSecondary} />
                      <Text style={styles.detailText}>
                        {language === 'gu' ? 'ગંતવ્ય:' : 'Destination:'} {item.destinationName}{' '}
                        {item.destinationType ? `(${item.destinationType})` : ''}
                      </Text>
                    </View>
                  )}

                  {item.salePricePerQuintal && (
                    <View style={styles.detailRow}>
                      <Ionicons name="cash-outline" size={14} color="#15803d" />
                      <Text style={[styles.detailText, { color: '#15803d', fontWeight: '700' }]}>
                        {language === 'gu' ? 'ભાવ:' : 'Realization:'} ₹{item.salePricePerQuintal}/Qtl (કુલ: ₹
                        {Math.round(item.salePricePerQuintal * item.quantityQuintals).toLocaleString()})
                      </Text>
                    </View>
                  )}

                  {item.vehicleInfo && (
                    <View style={styles.detailRow}>
                      <Ionicons name="car-outline" size={14} color={COLORS.textSecondary} />
                      <Text style={styles.detailText}>{item.vehicleInfo}</Text>
                    </View>
                  )}

                  {item.notes && (
                    <View style={styles.notesBox}>
                      <Text style={styles.notesText}>{item.notes}</Text>
                    </View>
                  )}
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
  filterSection: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
  },
  filtersScroll: {
    flexDirection: 'row',
  },
  filterPill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#f1f5f9',
    marginRight: SPACING.xs,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
  },
  filterPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterPillTextActive: {
    color: '#fff',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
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
  movementCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  movementTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    gap: 4,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  dateText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  contentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: SPACING.xs,
  },
  cropLotWrap: {
    flex: 1,
  },
  cropTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  lotText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontFamily: 'monospace',
  },
  quantityWrap: {
    alignItems: 'flex-end',
  },
  quantityVal: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
  },
  quantitySub: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  balanceTrackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    marginVertical: SPACING.xs,
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceTrackLabel: {
    fontSize: 9,
    color: COLORS.textSecondary,
  },
  balanceTrackVal: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.text,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  detailText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  notesBox: {
    backgroundColor: '#f1f5f9',
    padding: 6,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: 6,
  },
  notesText: {
    fontSize: 11,
    color: COLORS.text,
    fontStyle: 'italic',
  },
});

export default StorageHistoryScreen;
