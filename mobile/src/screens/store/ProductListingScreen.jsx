import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SHADOWS, SPACING } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  AGRISTORE_PRODUCTS,
  PRODUCT_CATEGORIES,
} from '../../data/agriStoreProducts';
import StoreHeader from '../../components/store/StoreHeader';
import ProductCard from '../../components/store/ProductCard';
import FilterSortModal from '../../components/store/FilterSortModal';

export const ProductListingScreen = ({ route, navigation }) => {
  const { t } = useLanguage();
  const initialCategory = route?.params?.categoryId || 'all';
  const initialTitle = route?.params?.title || '';
  const initialSearch = route?.params?.initialSearch || '';
  const filterFeatured = route?.params?.filterFeatured;
  const filterRecommended = route?.params?.filterRecommended;
  const initialSort = route?.params?.sortBy || 'popularity';

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  const [filters, setFilters] = useState({
    sortBy: initialSort,
    category: initialCategory,
    priceRange: 'all',
    brands: [],
    minRating: 0,
    inStockOnly: false,
  });

  useEffect(() => {
    if (route?.params?.categoryId) {
      setFilters((prev) => ({ ...prev, category: route.params.categoryId }));
    }
    if (route?.params?.initialSearch !== undefined) {
      setSearchQuery(route.params.initialSearch);
    }
  }, [route?.params]);

  const priceLimits = {
    under_500: { min: 0, max: 500 },
    '500_1500': { min: 500, max: 1500 },
    '1500_5000': { min: 1500, max: 5000 },
    above_5000: { min: 5000, max: Infinity },
  };

  const filteredProducts = useMemo(() => {
    let result = [...AGRISTORE_PRODUCTS];

    if (filterFeatured) {
      result = result.filter((p) => p.featured);
    }
    if (filterRecommended) {
      result = result.filter((p) => p.recommended);
    }

    if (filters.category && filters.category !== 'all') {
      result = result.filter((p) => p.category === filters.category);
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (filters.priceRange && filters.priceRange !== 'all') {
      const bracket = priceLimits[filters.priceRange];
      if (bracket) {
        result = result.filter((p) => p.price >= bracket.min && p.price <= bracket.max);
      }
    }

    if (filters.brands && filters.brands.length > 0) {
      result = result.filter((p) => filters.brands.includes(p.brand));
    }

    if (filters.minRating > 0) {
      result = result.filter((p) => (p.rating || 0) >= filters.minRating);
    }

    if (filters.inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    switch (filters.sortBy) {
      case 'price_low_high':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price_high_low':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        
        result.sort((a, b) => b.id.localeCompare(a.id));
        break;
      case 'popularity':
      default:
        
        result.sort((a, b) => (b.rating * b.reviewCount) - (a.rating * a.reviewCount));
        break;
    }

    return result;
  }, [filters, searchQuery, filterFeatured, filterRecommended]);

  const getHeaderTitle = () => {
    if (initialTitle) return initialTitle;
    if (filters.category && filters.category !== 'all') {
      const matched = PRODUCT_CATEGORIES.find((c) => c.id === filters.category);
      if (matched) return t(matched.nameKey) || matched.id;
    }
    return t('agriStoreTitle') || 'AgriStore Products';
  };

  const activeFiltersCount = [
    filters.category !== 'all',
    filters.priceRange !== 'all',
    filters.brands.length > 0,
    filters.minRating > 0,
    filters.inStockOnly,
    filters.sortBy !== 'popularity',
  ].filter(Boolean).length;

  const resetAllFilters = () => {
    setSearchQuery('');
    setFilters({
      sortBy: 'popularity',
      category: 'all',
      priceRange: 'all',
      brands: [],
      minRating: 0,
      inStockOnly: false,
    });
  };

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <StoreHeader
        navigation={navigation}
        title={getHeaderTitle()}
        subtitle={`${filteredProducts.length} ${t('resultsCount') || 'products found'}`}
        showBack={true}
        showSearch={false}
      />

      <View style={styles.searchBarContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.secondaryText} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchProducts') || 'Search seeds, fertilizers, pesticides...'}
            placeholderTextColor={COLORS.tertiaryText}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
              <Ionicons name="close-circle" size={18} color={COLORS.secondaryText} />
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          style={[styles.filterButton, activeFiltersCount > 0 && styles.filterButtonActive]}
          onPress={() => setIsFilterModalVisible(true)}
          activeOpacity={0.8}
        >
          <Ionicons
            name="options-outline"
            size={18}
            color={activeFiltersCount > 0 ? COLORS.white : COLORS.primaryText}
          />
          <Text style={[styles.filterButtonText, activeFiltersCount > 0 && styles.filterButtonTextActive]}>
            {t('filters') || 'Filters'}
          </Text>
          {activeFiltersCount > 0 && (
            <View style={styles.filterCountBadge}>
              <Text style={styles.filterCountText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {activeFiltersCount > 0 || searchQuery.length > 0 ? (
        <View style={styles.activeChipsRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {filters.category !== 'all' && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>Category: {filters.category}</Text>
                <TouchableOpacity onPress={() => setFilters((p) => ({ ...p, category: 'all' }))}>
                  <Ionicons name="close" size={12} color={COLORS.primaryDark} />
                </TouchableOpacity>
              </View>
            )}

            {filters.priceRange !== 'all' && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>Price: {filters.priceRange}</Text>
                <TouchableOpacity onPress={() => setFilters((p) => ({ ...p, priceRange: 'all' }))}>
                  <Ionicons name="close" size={12} color={COLORS.primaryDark} />
                </TouchableOpacity>
              </View>
            )}

            {filters.inStockOnly && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>In Stock</Text>
                <TouchableOpacity onPress={() => setFilters((p) => ({ ...p, inStockOnly: false }))}>
                  <Ionicons name="close" size={12} color={COLORS.primaryDark} />
                </TouchableOpacity>
              </View>
            )}

            {filters.minRating > 0 && (
              <View style={styles.activeChip}>
                <Text style={styles.activeChipText}>{filters.minRating}★ & above</Text>
                <TouchableOpacity onPress={() => setFilters((p) => ({ ...p, minRating: 0 }))}>
                  <Ionicons name="close" size={12} color={COLORS.primaryDark} />
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity onPress={resetAllFilters} style={styles.clearAllChip}>
              <Text style={styles.clearAllText}>{t('resetFilters') || 'Clear All'}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      ) : null}

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ProductCard product={item} navigation={navigation} horizontal={false} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="search" size={44} color={COLORS.tertiaryText} />
            </View>
            <Text style={styles.emptyTitle}>
              {t('noProductsFound') || 'No products found matching your criteria.'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {t('tryAdjustingFilters') || 'Try adjusting your search terms or filter selections.'}
            </Text>
            <TouchableOpacity onPress={resetAllFilters} style={styles.resetSearchButton}>
              <Text style={styles.resetSearchButtonText}>
                {t('resetFilters') || 'Reset All Filters'}
              </Text>
            </TouchableOpacity>
          </View>
        }
      />

      <FilterSortModal
        visible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        initialFilters={filters}
        onApply={handleApplyFilters}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: 10,
    height: 42,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 2,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginLeft: 4,
  },
  filterButtonTextActive: {
    color: COLORS.white,
  },
  filterCountBadge: {
    marginLeft: 4,
    backgroundColor: '#EF4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  filterCountText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
  },
  activeChipsRow: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    backgroundColor: COLORS.surfaceWarm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: 6,
  },
  activeChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginRight: 4,
  },
  clearAllChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: '#FEE2E2',
    marginRight: 6,
  },
  clearAllText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DC2626',
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 40,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surfaceWarm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primaryText,
    textAlign: 'center',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.secondaryText,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  resetSearchButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.button,
  },
  resetSearchButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
});

export default ProductListingScreen;
