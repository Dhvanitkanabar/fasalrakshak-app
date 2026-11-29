import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SPACING, SHADOWS } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import { PRODUCT_CATEGORIES, AGRISTORE_PRODUCTS } from '../../data/agriStoreProducts';

export const FilterSortModal = ({
  visible,
  onClose,
  initialFilters,
  onApply,
}) => {
  const { t } = useLanguage();

  const [selectedSort, setSelectedSort] = useState('popularity');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);

  const allBrands = Array.from(new Set(AGRISTORE_PRODUCTS.map((p) => p.brand))).sort();

  const priceRanges = [
    { id: 'all', label: 'All Prices' },
    { id: 'under_500', label: 'Under ₹500', min: 0, max: 500 },
    { id: '500_1500', label: '₹500 - ₹1,500', min: 500, max: 1500 },
    { id: '1500_5000', label: '₹1,500 - ₹5,000', min: 1500, max: 5000 },
    { id: 'above_5000', label: 'Above ₹5,000', min: 5000, max: Infinity },
  ];

  const sortOptions = [
    { id: 'popularity', labelKey: 'sortPopularity', label: 'Popularity' },
    { id: 'price_low_high', labelKey: 'sortPriceLowHigh', label: 'Price: Low to High' },
    { id: 'price_high_low', labelKey: 'sortPriceHighLow', label: 'Price: High to Low' },
    { id: 'newest', labelKey: 'sortNewest', label: 'Newest Arrivals' },
  ];

  useEffect(() => {
    if (initialFilters) {
      setSelectedSort(initialFilters.sortBy || 'popularity');
      setSelectedCategory(initialFilters.category || 'all');
      setSelectedPriceRange(initialFilters.priceRange || 'all');
      setSelectedBrands(initialFilters.brands || []);
      setMinRating(initialFilters.minRating || 0);
      setInStockOnly(!!initialFilters.inStockOnly);
    }
  }, [initialFilters, visible]);

  const toggleBrand = (brand) => {
    if (selectedBrands.includes(brand)) {
      setSelectedBrands(selectedBrands.filter((b) => b !== brand));
    } else {
      setSelectedBrands([...selectedBrands, brand]);
    }
  };

  const handleReset = () => {
    setSelectedSort('popularity');
    setSelectedCategory('all');
    setSelectedPriceRange('all');
    setSelectedBrands([]);
    setMinRating(0);
    setInStockOnly(false);
  };

  const handleApply = () => {
    onApply({
      sortBy: selectedSort,
      category: selectedCategory,
      priceRange: selectedPriceRange,
      brands: selectedBrands,
      minRating,
      inStockOnly,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{t('filterAndSort') || 'Filter & Sort'}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={COLORS.primaryText} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('sortBy') || 'Sort By'}</Text>
              <View style={styles.chipRow}>
                {sortOptions.map((opt) => {
                  const active = selectedSort === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      onPress={() => setSelectedSort(opt.id)}
                      style={[styles.sortChip, active && styles.sortChipActive]}
                    >
                      <Ionicons
                        name={active ? 'radio-button-on' : 'radio-button-off'}
                        size={16}
                        color={active ? COLORS.primary : COLORS.secondaryText}
                      />
                      <Text style={[styles.sortChipText, active && styles.sortChipTextActive]}>
                        {t(opt.labelKey) || opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('filterCategory') || 'Category'}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                <TouchableOpacity
                  onPress={() => setSelectedCategory('all')}
                  style={[
                    styles.catFilterPill,
                    selectedCategory === 'all' && styles.catFilterPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.catFilterText,
                      selectedCategory === 'all' && styles.catFilterTextActive,
                    ]}
                  >
                    {t('allCategories') || 'All Categories'}
                  </Text>
                </TouchableOpacity>

                {PRODUCT_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => setSelectedCategory(cat.id)}
                      style={[styles.catFilterPill, active && styles.catFilterPillActive]}
                    >
                      <Text style={[styles.catFilterText, active && styles.catFilterTextActive]}>
                        {t(cat.nameKey) || cat.id}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('filterPriceRange') || 'Price Range'}</Text>
              <View style={styles.chipWrap}>
                {priceRanges.map((range) => {
                  const active = selectedPriceRange === range.id;
                  return (
                    <TouchableOpacity
                      key={range.id}
                      onPress={() => setSelectedPriceRange(range.id)}
                      style={[styles.bracketChip, active && styles.bracketChipActive]}
                    >
                      <Text style={[styles.bracketText, active && styles.bracketTextActive]}>
                        {range.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={[styles.section, styles.switchRow]}>
              <View>
                <Text style={styles.sectionTitle}>{t('filterAvailability') || 'Availability'}</Text>
                <Text style={styles.subLabel}>{t('inStockOnly') || 'In Stock Only'}</Text>
              </View>
              <Switch
                value={inStockOnly}
                onValueChange={setInStockOnly}
                trackColor={{ false: COLORS.disabled, true: '#86EFAC' }}
                thumbColor={inStockOnly ? COLORS.primary : '#F4F7F4'}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('filterRating') || 'Customer Rating'}</Text>
              <View style={styles.ratingRow}>
                {[0, 3.5, 4.0, 4.5].map((rate) => {
                  const active = minRating === rate;
                  return (
                    <TouchableOpacity
                      key={rate}
                      onPress={() => setMinRating(rate)}
                      style={[styles.ratingPill, active && styles.ratingPillActive]}
                    >
                      <Ionicons
                        name="star"
                        size={13}
                        color={active ? COLORS.white : '#EAB308'}
                      />
                      <Text style={[styles.ratingPillText, active && styles.ratingPillTextActive]}>
                        {rate === 0 ? 'All' : `${rate}★ & above`}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('filterBrand') || 'Brand / Manufacturer'}</Text>
              <View style={styles.chipWrap}>
                {allBrands.map((brand) => {
                  const active = selectedBrands.includes(brand);
                  return (
                    <TouchableOpacity
                      key={brand}
                      onPress={() => toggleBrand(brand)}
                      style={[styles.brandChip, active && styles.brandChipActive]}
                    >
                      {active && (
                        <Ionicons name="checkmark" size={13} color={COLORS.white} style={{ marginRight: 4 }} />
                      )}
                      <Text style={[styles.brandText, active && styles.brandTextActive]}>
                        {brand}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
              <Text style={styles.resetButtonText}>{t('resetFilters') || 'Reset All'}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleApply} style={styles.applyButton}>
              <Text style={styles.applyButtonText}>{t('applyFilters') || 'Apply Filters'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    paddingBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  closeButton: {
    padding: 4,
  },
  scrollBody: {
    paddingHorizontal: SPACING.lg,
  },
  section: {
    marginVertical: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  subLabel: {
    fontSize: 11,
    color: COLORS.secondaryText,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 6,
  },
  sortChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  sortChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryText,
    marginLeft: 6,
  },
  sortChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  catFilterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  catFilterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  catFilterText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  catFilterTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  bracketChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 6,
  },
  bracketChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  bracketText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  bracketTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ratingPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  ratingPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryText,
    marginLeft: 4,
  },
  ratingPillTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 6,
  },
  brandChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  brandText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  brandTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  resetButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resetButtonText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  applyButton: {
    flex: 1,
    marginLeft: 12,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.button,
  },
  applyButtonText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.white,
  },
});

export default FilterSortModal;
