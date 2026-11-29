import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SHADOWS, SPACING } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import { useStore } from '../../contexts/StoreContext';
import {
  getProductById,
  getRelatedProducts,
  PRODUCT_CATEGORIES,
} from '../../data/agriStoreProducts';
import ProductImageGallery from '../../components/store/ProductImageGallery';
import QuantitySelector from '../../components/store/QuantitySelector';
import ProductCard from '../../components/store/ProductCard';
import DemoNoticeBadge from '../../components/store/DemoNoticeBadge';

export const ProductDetailScreen = ({ route, navigation }) => {
  const { productId } = route?.params || {};
  const { t } = useLanguage();
  const {
    addToCart,
    isInWishlist,
    toggleWishlist,
    cartCount,
    addRecentlyViewed,
  } = useStore();

  const product = getProductById(productId);

  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    if (productId) {
      addRecentlyViewed(productId);
    }
  }, [productId, addRecentlyViewed]);

  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      setSelectedVariant(product.variants[0]);
    }
  }, [product]);

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.error} />
          <Text style={styles.errorText}>Product not found.</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Return to Store</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isFavorited = isInWishlist(product.id);
  const currentPrice = selectedVariant?.price || product.price;
  const currentOriginalPrice = selectedVariant?.originalPrice || product.originalPrice;
  const savings = Math.max(0, currentOriginalPrice - currentPrice);
  const discountPercent = Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100);

  const categoryMeta = PRODUCT_CATEGORIES.find((c) => c.id === product.category);
  const categoryName = categoryMeta ? t(categoryMeta.nameKey) : product.category;

  const relatedProducts = getRelatedProducts(product.id, product.category, 4);

  const handleAddToCart = () => {
    addToCart(product, selectedVariant, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedVariant, quantity);
    navigation.navigate('Checkout');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.circleButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.primaryText} />
        </TouchableOpacity>

        <View style={styles.headerRight}>
          
          <TouchableOpacity
            style={styles.circleButton}
            onPress={() => toggleWishlist(product)}
            activeOpacity={0.7}
            accessibilityLabel="Wishlist"
          >
            <Ionicons
              name={isFavorited ? 'heart' : 'heart-outline'}
              size={20}
              color={isFavorited ? '#EF4444' : COLORS.primaryText}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.circleButton, styles.cartCircleBtn]}
            onPress={() => navigation.navigate('Cart')}
            activeOpacity={0.7}
            accessibilityLabel="Cart"
          >
            <Ionicons name="bag-handle" size={19} color={COLORS.white} />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        <ProductImageGallery
          images={product.images}
          categoryName={categoryName}
          inStock={product.inStock}
        />

        <View style={{ paddingHorizontal: SPACING.md, marginTop: 10 }}>
          <DemoNoticeBadge />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.brandName}>{product.brand}</Text>
          <Text style={styles.productTitle}>{product.name}</Text>

          <View style={styles.ratingBar}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={13} color={COLORS.white} />
              <Text style={styles.ratingScore}>{product.rating?.toFixed(1) || '4.8'}</Text>
            </View>
            <Text style={styles.reviewSummaryText}>
              {product.reviewCount || 100} verified farmer reviews
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.currentPriceText}>₹{currentPrice}</Text>
            {currentOriginalPrice > currentPrice && (
              <Text style={styles.strikePriceText}>₹{currentOriginalPrice}</Text>
            )}
            {discountPercent > 0 && (
              <View style={styles.discountPill}>
                <Text style={styles.discountPillText}>{discountPercent}% {t('off') || 'OFF'}</Text>
              </View>
            )}
          </View>

          {savings > 0 && (
            <Text style={styles.savingsText}>
              {t('savings') || 'You save'}: ₹{savings} ({discountPercent}%)
            </Text>
          )}

          <View style={styles.stockStatusRow}>
            <Ionicons
              name={product.inStock ? 'checkmark-circle' : 'alert-circle'}
              size={18}
              color={product.inStock ? '#16A34A' : '#DC2626'}
            />
            <Text style={[styles.stockStatusText, { color: product.inStock ? '#15803D' : '#DC2626' }]}>
              {product.inStock ? product.stockLabel || t('inStock') : t('outOfStock')}
            </Text>
          </View>
        </View>

        {product.variants && product.variants.length > 0 && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>{t('packSize') || 'Pack Size / Variant'}</Text>
            <View style={styles.variantChipsContainer}>
              {product.variants.map((v) => {
                const isSelected = selectedVariant?.id === v.id;
                return (
                  <TouchableOpacity
                    key={v.id}
                    onPress={() => setSelectedVariant(v)}
                    style={[styles.variantChip, isSelected && styles.variantChipSelected]}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.variantChipTitle, isSelected && styles.variantChipTitleSelected]}>
                      {v.name}
                    </Text>
                    <Text style={[styles.variantChipPrice, isSelected && styles.variantChipPriceSelected]}>
                      ₹{v.price}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.sectionCard}>
          <View style={styles.quantityRow}>
            <View>
              <Text style={styles.sectionHeading}>{t('quantity') || 'Quantity'}</Text>
              <Text style={styles.quantitySub}>Max 99 units per order</Text>
            </View>
            <QuantitySelector
              quantity={quantity}
              onIncrement={() => setQuantity((q) => Math.min(q + 1, 99))}
              onDecrement={() => setQuantity((q) => Math.max(q - 1, 1))}
            />
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeading}>{t('productDescription') || 'Product Description'}</Text>
          <Text style={styles.descriptionText}>{product.description}</Text>
        </View>

        {product.specifications && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>{t('specifications') || 'Technical Specifications'}</Text>
            <View style={styles.specsTable}>
              {Object.entries(product.specifications).map(([key, val], idx) => (
                <View
                  key={key}
                  style={[
                    styles.specRow,
                    idx % 2 === 0 ? styles.specRowEven : styles.specRowOdd,
                  ]}
                >
                  <Text style={styles.specKey}>{key}</Text>
                  <Text style={styles.specValue}>{val}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.sectionCard}>
          <View style={styles.reviewHeaderRow}>
            <Text style={styles.sectionHeading}>{t('customerReviews') || 'Farmer Testimonials'}</Text>
            <View style={styles.demoReviewTag}>
              <Text style={styles.demoReviewTagText}>Verified Reviews</Text>
            </View>
          </View>

          {product.reviews && product.reviews.length > 0 ? (
            product.reviews.map((rev) => (
              <View key={rev.id} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View>
                    <Text style={styles.reviewerName}>{rev.name}</Text>
                    <Text style={styles.reviewerVillage}>{rev.village}</Text>
                  </View>
                  <View style={styles.reviewStarBadge}>
                    <Text style={styles.reviewStarScore}>{rev.rating} ★</Text>
                  </View>
                </View>
                <Text style={styles.reviewComment}>{rev.comment}</Text>
                <Text style={styles.reviewDate}>{rev.date}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.noReviewsText}>No testimonials recorded yet.</Text>
          )}
        </View>

        {relatedProducts.length > 0 && (
          <View style={styles.relatedSection}>
            <Text style={styles.relatedSectionTitle}>
              {t('relatedProducts') || 'Similar Agricultural Products'}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedScroll}
            >
              {relatedProducts.map((rel) => (
                <ProductCard
                  key={rel.id}
                  product={rel}
                  navigation={navigation}
                  horizontal={true}
                />
              ))}
            </ScrollView>
          </View>
        )}

        <View style={{ height: 110 }} />
      </ScrollView>

      {addedToast && (
        <View style={styles.toastContainer}>
          <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.toastText}>{t('itemAddedToCart') || 'Added to cart successfully!'}</Text>
        </View>
      )}

      <View style={styles.bottomBar}>
        <View style={styles.footerPriceContainer}>
          <Text style={styles.footerPriceLabel}>Total Price</Text>
          <Text style={styles.footerPriceValue}>₹{currentPrice * quantity}</Text>
        </View>

        <View style={styles.footerButtonsRow}>
          
          <TouchableOpacity
            style={styles.cartActionBtn}
            onPress={handleAddToCart}
            activeOpacity={0.8}
            disabled={!product.inStock}
          >
            <Ionicons name="bag-add-outline" size={18} color={COLORS.primaryDark} style={{ marginRight: 6 }} />
            <Text style={styles.cartActionBtnText}>{t('addToCart') || 'Add to Cart'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.buyNowActionBtn}
            onPress={handleBuyNow}
            activeOpacity={0.8}
            disabled={!product.inStock}
          >
            <Ionicons name="flash" size={16} color={COLORS.white} style={{ marginRight: 6 }} />
            <Text style={styles.buyNowActionBtnText}>{t('buyNow') || 'Buy Now'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  headerBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    zIndex: 10,
  },
  circleButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surfaceWarm,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.subtle,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartCircleBtn: {
    backgroundColor: COLORS.primary,
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: COLORS.surface,
  },
  cartBadgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brandName: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  productTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: COLORS.primaryText,
    lineHeight: 24,
    marginBottom: 8,
  },
  ratingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803D',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  ratingScore: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 3,
  },
  reviewSummaryText: {
    fontSize: 12,
    color: COLORS.secondaryText,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  currentPriceText: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.darkGreen,
    marginRight: 10,
  },
  strikePriceText: {
    fontSize: 15,
    color: COLORS.tertiaryText,
    textDecorationLine: 'line-through',
    marginRight: 10,
  },
  discountPill: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  discountPillText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
  },
  savingsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
    marginBottom: 10,
  },
  stockStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  stockStatusText: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    marginTop: SPACING.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeading: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: 0.2,
    marginBottom: SPACING.xs,
  },
  variantChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 6,
  },
  variantChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  variantChipSelected: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  variantChipTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  variantChipTitleSelected: {
    color: COLORS.primaryDark,
  },
  variantChipPrice: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  variantChipPriceSelected: {
    color: COLORS.primary,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantitySub: {
    fontSize: 11,
    color: COLORS.secondaryText,
  },
  descriptionText: {
    fontSize: 13,
    color: COLORS.secondaryText,
    lineHeight: 20,
  },
  specsTable: {
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 6,
  },
  specRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  specRowEven: {
    backgroundColor: COLORS.surfaceWarm,
  },
  specRowOdd: {
    backgroundColor: COLORS.surface,
  },
  specKey: {
    flex: 1.1,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  specValue: {
    flex: 1.4,
    fontSize: 11,
    color: COLORS.primaryText,
  },
  reviewHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  demoReviewTag: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  demoReviewTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803D',
  },
  reviewCard: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  reviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  reviewerName: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  reviewerVillage: {
    fontSize: 10,
    color: COLORS.secondaryText,
  },
  reviewStarBadge: {
    backgroundColor: '#15803D',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  reviewStarScore: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
  reviewComment: {
    fontSize: 12,
    color: COLORS.primaryText,
    lineHeight: 16,
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 9,
    color: COLORS.tertiaryText,
  },
  noReviewsText: {
    fontSize: 12,
    color: COLORS.secondaryText,
  },
  relatedSection: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  relatedSectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.darkGreen,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.xs,
  },
  relatedScroll: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 72,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.elevated,
  },
  footerPriceContainer: {
    justifyContent: 'center',
    marginRight: 10,
  },
  footerPriceLabel: {
    fontSize: 10,
    color: COLORS.secondaryText,
  },
  footerPriceValue: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.darkGreen,
  },
  footerButtonsRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  cartActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  cartActionBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  buyNowActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary,
    ...SHADOWS.button,
  },
  buyNowActionBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.white,
  },
  toastContainer: {
    position: 'absolute',
    bottom: 82,
    left: 20,
    right: 20,
    backgroundColor: '#064E3B',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.elevated,
    zIndex: 99,
  },
  toastText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  errorText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.error,
    fontWeight: '700',
    marginTop: 10,
  },
  backBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
  },
  backBtnText: {
    color: COLORS.white,
    fontWeight: '700',
  },
});

export default ProductDetailScreen;
