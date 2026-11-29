import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SHADOWS, SPACING } from '../../constants/theme';
import { useStore } from '../../contexts/StoreContext';
import { useLanguage } from '../../contexts/LanguageContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - SPACING.md * 3) / 2;

export const ProductCard = ({ product, navigation, horizontal = false }) => {
  const { isInWishlist, toggleWishlist, addToCart, isInCart } = useStore();
  const { t } = useLanguage();
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const isFavorited = isInWishlist(product.id);
  const inCart = isInCart(product.id);

  const handleCardPress = () => {
    navigation.navigate('ProductDetail', { productId: product.id });
  };

  const handleWishlistPress = (e) => {
    e?.stopPropagation();
    toggleWishlist(product);
  };

  const handleAddToCartPress = (e) => {
    e?.stopPropagation();
    addToCart(product, product.variants?.[0], 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const primaryImage = product.images?.[0];

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handleCardPress}
      style={[
        styles.cardContainer,
        horizontal ? styles.horizontalCard : styles.gridCard,
      ]}
    >
      
      <View style={styles.imageContainer}>
        {primaryImage && !imageError ? (
          <Image
            source={{ uri: primaryImage }}
            style={styles.productImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.placeholderContainer}>
            <Ionicons name="leaf" size={36} color={COLORS.primary} />
            <Text style={styles.placeholderText}>{product.category?.toUpperCase()}</Text>
          </View>
        )}

        {product.discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{product.discount}% {t('off') || 'OFF'}</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.wishlistButton}
          onPress={handleWishlistPress}
          activeOpacity={0.8}
          accessibilityLabel="Toggle Wishlist"
        >
          <Ionicons
            name={isFavorited ? 'heart' : 'heart-outline'}
            size={18}
            color={isFavorited ? '#EF4444' : COLORS.secondaryText}
          />
        </TouchableOpacity>

        {!product.inStock && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>{t('outOfStock') || 'Out of Stock'}</Text>
          </View>
        )}
      </View>

      <View style={styles.infoContainer}>
        
        <Text style={styles.brandText} numberOfLines={1}>
          {product.brand}
        </Text>

        <Text style={styles.nameText} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.ratingRow}>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={11} color="#FFFFFF" />
            <Text style={styles.ratingText}>{product.rating?.toFixed(1) || '4.5'}</Text>
          </View>
          <Text style={styles.reviewCountText}>({product.reviewCount || 50})</Text>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.priceText}>₹{product.price}</Text>
            {product.originalPrice > product.price && (
              <Text style={styles.originalPriceText}>₹{product.originalPrice}</Text>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.addButton,
              justAdded && styles.addButtonSuccess,
              inCart && !justAdded && styles.addButtonInCart,
            ]}
            onPress={handleAddToCartPress}
            activeOpacity={0.8}
            disabled={!product.inStock}
          >
            <Ionicons
              name={justAdded ? 'checkmark' : inCart ? 'bag-check' : 'bag-add'}
              size={16}
              color={COLORS.white}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  gridCard: {
    width: CARD_WIDTH,
    marginBottom: SPACING.md,
  },
  horizontalCard: {
    width: 175,
    marginRight: SPACING.md,
    marginBottom: SPACING.xs,
  },
  imageContainer: {
    width: '100%',
    height: 135,
    backgroundColor: '#F1F5F2',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
  },
  placeholderText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginTop: 4,
    letterSpacing: 0.5,
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#DC2626',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.xs,
  },
  discountText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
  },
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.subtle,
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
    backgroundColor: 'rgba(220, 38, 38, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  infoContainer: {
    padding: 10,
    justifyContent: 'space-between',
    flex: 1,
  },
  brandText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  nameText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryText,
    lineHeight: 16,
    minHeight: 32,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803D',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    marginRight: 4,
  },
  ratingText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
    marginLeft: 2,
  },
  reviewCountText: {
    fontSize: 10,
    color: COLORS.secondaryText,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  priceContainer: {
    flexDirection: 'column',
  },
  priceText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  originalPriceText: {
    fontSize: 10,
    color: COLORS.tertiaryText,
    textDecorationLine: 'line-through',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.subtle,
  },
  addButtonSuccess: {
    backgroundColor: '#16A34A',
  },
  addButtonInCart: {
    backgroundColor: COLORS.darkGreen,
  },
});

export default ProductCard;
