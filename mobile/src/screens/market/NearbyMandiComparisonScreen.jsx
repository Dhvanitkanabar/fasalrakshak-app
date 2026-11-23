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
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { marketService } from '../../services/api';

export const NearbyMandiComparisonScreen = ({ route, navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const initialCrop = route?.params?.commodity || 'cotton';
  const [selectedCrop, setSelectedCrop] = useState(initialCrop);
  const [district, setDistrict] = useState(user?.district || 'rajkot');
  const [mandis, setMandis] = useState([]);
  const [selectedMandiIds, setSelectedMandiIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const commodities = [
    { id: 'cotton', name: 'Cotton', nameGu: 'કપાસ', nameHi: 'कपास' },
    { id: 'groundnut', name: 'Groundnut', nameGu: 'મગફળી', nameHi: 'मूंगफली' },
    { id: 'wheat', name: 'Wheat', nameGu: 'ઘઉં', nameHi: 'गेहूं' },
    { id: 'cumin', name: 'Cumin', nameGu: 'જીરું', nameHi: 'जीरा' },
    { id: 'castor', name: 'Castor', nameGu: 'એરંડા', nameHi: 'अरंडी' },
    { id: 'paddy', name: 'Paddy', nameGu: 'ડાંગર', nameHi: 'धान' },
  ];

  const loadNearby = useCallback(async () => {
    try {
      const res = await marketService.getNearbyMandis({
        commodity: selectedCrop,
        district,
      });

      if (res && Array.isArray(res.mandis)) {
        setMandis(res.mandis);
        
        if (res.mandis.length >= 2) {
          setSelectedMandiIds([res.mandis[0].mandiId, res.mandis[1].mandiId]);
        } else if (res.mandis.length === 1) {
          setSelectedMandiIds([res.mandis[0].mandiId]);
        }
      }
    } catch (err) {
      console.warn('Nearby mandis error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedCrop, district]);

  useEffect(() => {
    setIsLoading(true);
    loadNearby();
  }, [loadNearby]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadNearby();
  };

  const toggleSelectMandi = (mandiId) => {
    if (selectedMandiIds.includes(mandiId)) {
      setSelectedMandiIds(selectedMandiIds.filter((id) => id !== mandiId));
    } else {
      if (selectedMandiIds.length >= 3) {
        Alert.alert('Selection Limit', 'You can compare up to 3 mandis simultaneously.');
        return;
      }
      setSelectedMandiIds([...selectedMandiIds, mandiId]);
    }
  };

  const handleProceedToCompare = () => {
    if (selectedMandiIds.length < 2) {
      Alert.alert('Select Mandis', 'Please select at least 2 mandis to perform a side-by-side comparison.');
      return;
    }

    const selectedOptions = mandis
      .filter((m) => selectedMandiIds.includes(m.mandiId))
      .map((m) => ({
        mandiId: m.mandiId,
        mandiName: m.mandiName,
        modalPrice: m.modalPrice,
        pricePerQuintal: m.modalPrice,
        distanceKm: m.distanceKm,
        freshnessStatus: m.freshnessStatus,
        marketDate: m.marketDate,
      }));

    navigation.navigate('MandiComparisonResults', {
      commodity: selectedCrop,
      mandiOptions: selectedOptions,
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('nearbyComparisonTitle')}</Text>
          <Text style={styles.headerSubtitle}>From {district.toUpperCase()} District Center</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cropBar}
      >
        {commodities.map((item) => {
          const isSelected = selectedCrop === item.id;
          const displayName = language === 'gu' ? item.nameGu : language === 'hi' ? item.nameHi : item.name;
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.cropChip, isSelected && styles.cropChipActive]}
              onPress={() => setSelectedCrop(item.id)}
            >
              <Text style={[styles.cropChipText, isSelected && styles.cropChipTextActive]}>{displayName}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.actionBanner}>
        <View style={styles.actionBannerTextWrap}>
          <Text style={styles.actionBannerTitle}>Select 2 or 3 Mandis</Text>
          <Text style={styles.actionBannerSubtitle}>
            {selectedMandiIds.length} selected for net-return comparison
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.actionCtaBtn, selectedMandiIds.length < 2 && styles.actionCtaBtnDisabled]}
          onPress={handleProceedToCompare}
          disabled={selectedMandiIds.length < 2}
        >
          <Ionicons name="git-compare" size={16} color="#FFFFFF" />
          <Text style={styles.actionCtaText}>Compare Now</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      >
        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>Calculating nearby market distances...</Text>
          </View>
        ) : mandis.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="location-outline" size={36} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>No nearby APMCs found</Text>
            <Text style={styles.emptyDesc}>No markets are reporting auctions for {selectedCrop} in this region.</Text>
          </Card>
        ) : (
          mandis.map((item) => {
            const isSelected = selectedMandiIds.includes(item.mandiId);
            return (
              <TouchableOpacity
                key={item.mandiId}
                activeOpacity={0.8}
                onPress={() => toggleSelectMandi(item.mandiId)}
              >
                <Card style={[styles.mandiCard, isSelected && styles.mandiCardSelected]}>
                  <View style={styles.cardTopRow}>
                    <View style={styles.checkboxWrap}>
                      <Ionicons
                        name={isSelected ? 'checkbox' : 'square-outline'}
                        size={22}
                        color={isSelected ? COLORS.primary : '#9E9E9E'}
                      />
                    </View>
                    <View style={styles.mandiDetails}>
                      <Text style={styles.mandiName}>
                        {language === 'gu'
                          ? item.mandiNameGu
                          : language === 'hi'
                          ? item.mandiNameHi
                          : item.mandiName}
                      </Text>
                      <View style={styles.metaRow}>
                        <Ionicons name="location" size={12} color={COLORS.textSecondary} />
                        <Text style={styles.distanceText}>
                          {item.distanceKm !== null
                            ? `${item.distanceKm} km away`
                            : `${item.district.toUpperCase()} (Distance N/A)`}
                        </Text>
                        <Text style={styles.dotSeparator}>•</Text>
                        <Text style={styles.dateText}>{item.marketDate}</Text>
                      </View>
                    </View>
                    <View style={styles.priceColumn}>
                      <Text style={styles.modalPrice}>₹{item.modalPrice.toLocaleString('en-IN')}</Text>
                      <Text style={styles.priceUnit}>/ Quintal</Text>
                    </View>
                  </View>

                  <View style={styles.cardBottomRow}>
                    <View style={styles.bottomStats}>
                      <Text style={styles.bottomStatItem}>Min: ₹{item.minPrice}</Text>
                      <Text style={styles.bottomStatItem}>Max: ₹{item.maxPrice}</Text>
                      <Text style={styles.bottomStatItem}>Arrivals: {item.arrivalQuantity || 'N/A'} Qtl</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.calcShortcut}
                      onPress={() =>
                        navigation.navigate('NetReturnCalculator', {
                          commodity: item.commodity,
                          commodityName: item.commodityName,
                          mandiId: item.mandiId,
                          mandiName: item.mandiName,
                          pricePerQuintal: item.modalPrice,
                          distanceKm: item.distanceKm,
                        })
                      }
                    >
                      <Text style={styles.calcShortcutText}>Net Return</Text>
                      <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
                    </TouchableOpacity>
                  </View>
                </Card>
              </TouchableOpacity>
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
  cropBar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  cropChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  cropChipActive: {
    backgroundColor: COLORS.primary,
  },
  cropChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  cropChipTextActive: {
    color: '#FFFFFF',
  },
  actionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#C8E6C9',
  },
  actionBannerTextWrap: {
    flex: 1,
  },
  actionBannerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1B5E20',
  },
  actionBannerSubtitle: {
    fontSize: 11,
    color: '#2E7D32',
  },
  actionCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    gap: 4,
  },
  actionCtaBtnDisabled: {
    backgroundColor: '#BDBDBD',
  },
  actionCtaText: {
    fontSize: 12,
    fontWeight: '700',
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
    marginTop: SPACING.md,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  emptyDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  mandiCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    ...SHADOWS.sm,
  },
  mandiCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#FAFDF9',
    borderWidth: 1.5,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  checkboxWrap: {
    marginRight: 10,
    marginTop: 2,
  },
  mandiDetails: {
    flex: 1,
    marginRight: 8,
  },
  mandiName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  distanceText: {
    fontSize: 11,
    color: '#2E7D32',
    fontWeight: '600',
    marginLeft: 3,
  },
  dotSeparator: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginHorizontal: 4,
  },
  dateText: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  priceColumn: {
    alignItems: 'flex-end',
  },
  modalPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1B5E20',
  },
  priceUnit: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 8,
  },
  bottomStats: {
    flexDirection: 'row',
    gap: 10,
  },
  bottomStatItem: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  calcShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calcShortcutText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
});

export default NearbyMandiComparisonScreen;
