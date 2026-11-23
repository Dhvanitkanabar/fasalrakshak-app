import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useLanguage } from '../../contexts/LanguageContext';
import { marketService } from '../../services/api';

export const MarketWatchlistScreen = ({ navigation }) => {
  const { t, language } = useLanguage();

  const [watchlist, setWatchlist] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [commodity, setCommodity] = useState('cotton');
  const [mandiId, setMandiId] = useState('rajkot_apmc');
  const [targetPrice, setTargetPrice] = useState('7200');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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
    { id: 'amreli_apmc', name: 'Amreli APMC' },
    { id: 'patan_apmc', name: 'Patan APMC' },
    { id: 'jamnagar_apmc', name: 'Jamnagar APMC' },
  ];

  const loadWatchlist = useCallback(async () => {
    try {
      const res = await marketService.getWatchlist();
      if (res && Array.isArray(res.watchlist)) {
        setWatchlist(res.watchlist);
      }
    } catch (err) {
      console.warn('Watchlist fetch notice:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadWatchlist();
  }, [loadWatchlist]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadWatchlist();
  };

  const handleSaveItem = async () => {
    const parsedTarget = parseFloat(targetPrice);
    if (isNaN(parsedTarget) || parsedTarget <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid target price greater than 0.');
      return;
    }

    setIsSaving(true);
    try {
      const selectedMandiObj = mandis.find((m) => m.id === mandiId);
      const res = await marketService.saveWatchlistItem({
        commodity,
        mandiId,
        mandiName: selectedMandiObj ? selectedMandiObj.name : mandiId,
        targetPrice: parsedTarget,
        condition: 'EQUAL_OR_ABOVE',
        notes,
      });

      if (res && res.success) {
        setIsModalOpen(false);
        setNotes('');
        loadWatchlist();
      }
    } catch (err) {
      Alert.alert('Error Saving Alert', err.message || 'Could not save watchlist item');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (id) => {
    Alert.alert('Remove Watchlist Alert', 'Are you sure you want to stop tracking this target price?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await marketService.deleteWatchlistItem(id);
            setWatchlist((prev) => prev.filter((item) => item._id !== id));
          } catch (err) {
            Alert.alert('Error', err.message || 'Could not delete item');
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
          <Text style={styles.headerTitle}>{t('watchlistTitle')}</Text>
          <Text style={styles.headerSubtitle}>{t('watchlistSubtitle')}</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setIsModalOpen(true)}>
          <Ionicons name="add-circle" size={26} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.infoBanner}>
        <Ionicons name="notifications-outline" size={16} color="#1565C0" style={{ marginTop: 2 }} />
        <Text style={styles.infoBannerText}>
          Target prices are checked automatically against daily APMC closing auctions. No SMS or push notifications will be sent until future communication activation.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
      >
        {isLoading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loaderText}>Loading your price alert watchlist...</Text>
          </View>
        ) : watchlist.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="bookmark-outline" size={44} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>No Price Alerts Set</Text>
            <Text style={styles.emptyDesc}>
              Track your crops and get notified when mandi prices reach your expected selling threshold.
            </Text>
            <TouchableOpacity style={styles.emptyAddBtn} onPress={() => setIsModalOpen(true)}>
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.emptyAddBtnText}>{t('addTargetPriceBtn')}</Text>
            </TouchableOpacity>
          </Card>
        ) : (
          watchlist.map((item) => {
            const hasReached = item.isTargetReached;
            return (
              <Card key={item._id} style={[styles.watchCard, hasReached && styles.watchCardReached]}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.commodityInfo}>
                    <Text style={styles.watchCommodity}>
                      {item.commodityName.toUpperCase()} — {item.mandiName}
                    </Text>
                    {item.notes ? <Text style={styles.watchNotes}>"{item.notes}"</Text> : null}
                  </View>
                  <TouchableOpacity onPress={() => handleDeleteItem(item._id)} style={styles.deleteIconBtn}>
                    <Ionicons name="trash-outline" size={18} color="#C62828" />
                  </TouchableOpacity>
                </View>

                <View style={styles.priceComparisonRow}>
                  <View style={styles.priceBlock}>
                    <Text style={styles.blockLabel}>Target Selling Rate</Text>
                    <Text style={styles.targetRateText}>₹{item.targetPrice.toLocaleString('en-IN')}</Text>
                    <Text style={styles.unitSub}>/ Quintal</Text>
                  </View>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.textSecondary} style={{ marginHorizontal: 8 }} />
                  <View style={styles.priceBlock}>
                    <Text style={styles.blockLabel}>Latest Modal Rate</Text>
                    <Text style={[styles.currentRateText, hasReached ? styles.rateGreen : styles.rateOrange]}>
                      {item.currentPrice ? `₹${item.currentPrice.toLocaleString('en-IN')}` : 'Awaiting Rate'}
                    </Text>
                    <Text style={styles.unitSub}>({item.marketDate || 'Today'})</Text>
                  </View>
                </View>

                <View style={styles.cardBottomRow}>
                  <View
                    style={[
                      styles.statusPill,
                      { backgroundColor: hasReached ? '#E8F5E9' : '#FFF3E0' },
                    ]}
                  >
                    <Ionicons
                      name={hasReached ? 'checkmark-circle' : 'time-outline'}
                      size={14}
                      color={hasReached ? '#2E7D32' : '#E65100'}
                    />
                    <Text
                      style={[
                        styles.statusPillText,
                        { color: hasReached ? '#2E7D32' : '#E65100' },
                      ]}
                    >
                      {hasReached
                        ? `${t('targetReachedBadge')} (₹${item.currentPrice} >= ₹${item.targetPrice})`
                        : `${t('belowTargetBadge')} (₹${item.currentPrice || 0} < ₹${item.targetPrice})`}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.calcBtn}
                    onPress={() =>
                      navigation.navigate('NetReturnCalculator', {
                        commodity: item.commodity,
                        commodityName: item.commodityName,
                        mandiId: item.mandiId,
                        mandiName: item.mandiName,
                        pricePerQuintal: item.currentPrice || item.targetPrice,
                      })
                    }
                  >
                    <Text style={styles.calcBtnText}>Net Return</Text>
                    <Ionicons name="chevron-forward" size={12} color={COLORS.primary} />
                  </TouchableOpacity>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>

      <Modal visible={isModalOpen} animationType="slide" transparent onRequestClose={() => setIsModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('addTargetPriceBtn')}</Text>
              <TouchableOpacity onPress={() => setIsModalOpen(false)}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>{t('commodityLabel')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modalChipRow}>
              {commodities.map((c) => {
                const isSelected = commodity === c.id;
                const displayName = language === 'gu' ? c.nameGu : language === 'hi' ? c.nameHi : c.name;
                return (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.modalChip, isSelected && styles.modalChipActive]}
                    onPress={() => setCommodity(c.id)}
                  >
                    <Text style={[styles.modalChipText, isSelected && styles.modalChipTextActive]}>{displayName}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.modalLabel}>{t('mandiLabel')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modalChipRow}>
              {mandis.map((m) => {
                const isSelected = mandiId === m.id;
                return (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.modalChip, isSelected && styles.modalChipActive]}
                    onPress={() => setMandiId(m.id)}
                  >
                    <Text style={[styles.modalChipText, isSelected && styles.modalChipTextActive]}>{m.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.modalLabel}>{t('targetPriceLabel')}</Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="numeric"
              value={targetPrice}
              onChangeText={setTargetPrice}
              placeholder="e.g. 7200"
            />

            <Text style={styles.modalLabel}>Farmer Notes (Optional)</Text>
            <TextInput
              style={styles.modalInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="e.g. Shankar-6 grade A lot stored at home"
              maxLength={100}
            />

            <TouchableOpacity style={styles.modalSaveBtn} onPress={handleSaveItem}>
              {isSaving ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.modalSaveBtnText}>Save Price Watchlist Item</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  infoBanner: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#BBDEFB',
    gap: 8,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 10,
    color: '#0D47A1',
    lineHeight: 14,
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
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  emptyDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
    marginBottom: SPACING.md,
  },
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  emptyAddBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  watchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    ...SHADOWS.sm,
  },
  watchCardReached: {
    borderColor: '#81C784',
    borderWidth: 1.5,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  commodityInfo: {
    flex: 1,
    marginRight: 8,
  },
  watchCommodity: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  watchNotes: {
    fontSize: 11,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  deleteIconBtn: {
    padding: 4,
  },
  priceComparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FBF9',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    marginBottom: 8,
  },
  priceBlock: {
    flex: 1,
    alignItems: 'center',
  },
  blockLabel: {
    fontSize: 9,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  targetRateText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1565C0',
    marginTop: 2,
  },
  currentRateText: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  rateGreen: {
    color: '#1B5E20',
  },
  rateOrange: {
    color: '#E65100',
  },
  unitSub: {
    fontSize: 9,
    color: COLORS.textSecondary,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
    flex: 1,
    marginRight: 8,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  calcBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  calcBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 8,
    marginBottom: 4,
  },
  modalChipRow: {
    paddingBottom: 6,
    gap: 6,
  },
  modalChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  modalChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  modalChipText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  modalChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#CFD8DC',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    backgroundColor: '#FAFAFA',
  },
  modalSaveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  modalSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default MarketWatchlistScreen;
