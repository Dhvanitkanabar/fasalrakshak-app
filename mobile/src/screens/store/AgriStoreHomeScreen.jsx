import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SHADOWS, SPACING } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import { useStore } from '../../contexts/StoreContext';
import {
  PRODUCT_CATEGORIES,
  getFeaturedProducts,
  getBestSellerProducts,
  getRecommendedProducts,
  getSpecialOfferProducts,
} from '../../data/agriStoreProducts';
import StoreHeader from '../../components/store/StoreHeader';
import PromoCarousel from '../../components/store/PromoCarousel';
import CategoryPill from '../../components/store/CategoryPill';
import ProductCard from '../../components/store/ProductCard';
import DemoNoticeBadge from '../../components/store/DemoNoticeBadge';

export const AgriStoreHomeScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const { recentlyViewedProducts } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const featured = getFeaturedProducts();
  const bestSellers = getBestSellerProducts();
  const recommended = getRecommendedProducts();
  const specialOffers = getSpecialOfferProducts();

  const handleSearchSubmit = () => {
    if (searchQuery.trim().length > 0) {
      navigation.navigate('ProductListing', { initialSearch: searchQuery.trim() });
    }
  };

  const handleCategoryPress = (category) => {
    navigation.navigate('ProductListing', {
      categoryId: category.id,
      title: t(category.nameKey) || category.id,
    });
  };

  const onRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <StoreHeader
        navigation={navigation}
        title={t('agriStoreTitle') || 'AgriStore'}
        subtitle={t('agriStoreSubtitle') || 'Farmer Certified Supplies'}
        showBack={true}
        showSearch={false}
      />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        
        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={COLORS.secondaryText} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder={t('searchStorePlaceholder') || 'Search seeds, fertilizers, pesticides...'}
              placeholderTextColor={COLORS.tertiaryText}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearchSubmit}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearchBtn}>
                <Ionicons name="close-circle" size={18} color={COLORS.secondaryText} />
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity style={styles.searchSubmitBtn} onPress={handleSearchSubmit}>
              <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.noticeWrapper}>
          <DemoNoticeBadge />
        </View>

        <PromoCarousel navigation={navigation} />

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>{t('categories') || 'Product Categories'}</Text>
            <Text style={styles.sectionSubtitle}>Verified agricultural inputs</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('ProductListing', { categoryId: 'all' })}
            style={styles.viewAllBtn}
          >
            <Text style={styles.viewAllText}>{t('viewAllProducts') || 'View All'}</Text>
            <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {PRODUCT_CATEGORIES.map((cat) => (
            <CategoryPill
              key={cat.id}
              category={cat}
              onPress={handleCategoryPress}
            />
          ))}
        </ScrollView>

        <View style={styles.specialOffersContainer}>
          <View style={styles.specialOffersHeader}>
            <View style={styles.offerBadge}>
              <Ionicons name="flash" size={14} color="#DC2626" />
              <Text style={styles.offerBadgeText}>SPECIAL KISAN OFFERS</Text>
            </View>
            <Text style={styles.offerSectionTitle}>{t('specialOffers') || 'Special Offers & Deals'}</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalProductsScroll}
          >
            {specialOffers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                navigation={navigation}
                horizontal={true}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>{t('featuredProducts') || 'Featured Products'}</Text>
            <Text style={styles.sectionSubtitle}>ICAR & KisanDost approved quality</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('ProductListing', { filterFeatured: true })}
            style={styles.viewAllBtn}
          >
            <Text style={styles.viewAllText}>{t('viewAllProducts') || 'View All'}</Text>
            <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalProductsScroll}
        >
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              navigation={navigation}
              horizontal={true}
            />
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>{t('bestSellers') || 'Best Selling Products'}</Text>
            <Text style={styles.sectionSubtitle}>Trusted by 10,000+ Indian farmers</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('ProductListing', { sortBy: 'popularity' })}
            style={styles.viewAllBtn}
          >
            <Text style={styles.viewAllText}>{t('viewAllProducts') || 'View All'}</Text>
            <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalProductsScroll}
        >
          {bestSellers.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              navigation={navigation}
              horizontal={true}
            />
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>{t('recommendedProducts') || 'Recommended for Your Farm'}</Text>
            <Text style={styles.sectionSubtitle}>Matches current crop season & weather</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('ProductListing', { filterRecommended: true })}
            style={styles.viewAllBtn}
          >
            <Text style={styles.viewAllText}>{t('viewAllProducts') || 'View All'}</Text>
            <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalProductsScroll}
        >
          {recommended.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              navigation={navigation}
              horizontal={true}
            />
          ))}
        </ScrollView>

        {recentlyViewedProducts.length > 0 && (
          <View style={styles.recentlyViewedSection}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>{t('recentlyViewed') || 'Recently Viewed'}</Text>
                <Text style={styles.sectionSubtitle}>Continue where you left off</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalProductsScroll}
            >
              {recentlyViewedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  navigation={navigation}
                  horizontal={true}
                />
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.trustBanner}>
          <View style={styles.trustItem}>
            <Ionicons name="shield-checkmark" size={24} color={COLORS.primary} />
            <Text style={styles.trustTitle}>100% Genuine</Text>
            <Text style={styles.trustSubtitle}>Directly from authorized mills</Text>
          </View>
          <View style={styles.trustItem}>
            <Ionicons name="car-outline" size={24} color={COLORS.primary} />
            <Text style={styles.trustTitle}>Village Delivery</Text>
            <Text style={styles.trustSubtitle}>Kisan Express to your farm</Text>
          </View>
          <View style={styles.trustItem}>
            <Ionicons name="cash-outline" size={24} color={COLORS.primary} />
            <Text style={styles.trustTitle}>Cash on Delivery</Text>
            <Text style={styles.trustSubtitle}>Pay at your nearest Kendra</Text>
          </View>
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchSection: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    paddingVertical: 0,
  },
  clearSearchBtn: {
    padding: 4,
    marginRight: 4,
  },
  searchSubmitBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeWrapper: {
    paddingHorizontal: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginRight: 2,
  },
  categoriesScroll: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  specialOffersContainer: {
    backgroundColor: '#FEF2F2',
    marginVertical: 20,
    paddingVertical: 18,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#FECACA',
  },
  specialOffersHeader: {
    paddingHorizontal: SPACING.md,
    marginBottom: 12,
  },
  offerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 4,
  },
  offerBadgeText: {
    color: '#DC2626',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginLeft: 3,
  },
  offerSectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: '#991B1B',
  },
  horizontalProductsScroll: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  recentlyViewedSection: {
    marginTop: 18,
  },
  trustBanner: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    marginTop: 24,
    padding: 18,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'space-between',
    ...SHADOWS.subtle,
  },
  trustItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  trustTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginTop: 6,
    textAlign: 'center',
  },
  trustSubtitle: {
    fontSize: 9,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 2,
    lineHeight: 12,
  },
});

export default AgriStoreHomeScreen;
