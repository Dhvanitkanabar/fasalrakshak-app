import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SHADOWS, SPACING } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import { useStore } from '../../contexts/StoreContext';
import StoreHeader from '../../components/store/StoreHeader';

export const WishlistScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const {
    wishlistProducts,
    wishlistCount,
    removeFromWishlist,
    moveToCart,
  } = useStore();

  const handleProductPress = (productId) => {
    navigation.navigate('ProductDetail', { productId });
  };

  const renderWishlistItem = ({ item }) => {
    const primaryImage = item.images?.[0];

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.imageBox}
          activeOpacity={0.8}
          onPress={() => handleProductPress(item.id)}
        >
          {primaryImage ? (
            <Image
              source={{ uri: primaryImage }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="leaf" size={28} color={COLORS.primary} />
            </View>
          )}

          {item.discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{item.discount}% {t('off') || 'OFF'}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.infoBox}>
          <View style={styles.topRow}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.brandText} numberOfLines={1}>{item.brand}</Text>
              <TouchableOpacity activeOpacity={0.7} onPress={() => handleProductPress(item.id)}>
                <Text style={styles.nameText} numberOfLines={2}>{item.name}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => removeFromWishlist(item.id)}
              activeOpacity={0.7}
              accessibilityLabel="Remove from wishlist"
            >
              <Ionicons name="close" size={18} color={COLORS.secondaryText} />
            </TouchableOpacity>
          </View>

          <View style={styles.bottomRow}>
            <View style={styles.priceContainer}>
              <Text style={styles.priceText}>₹{item.price}</Text>
              {item.originalPrice > item.price && (
                <Text style={styles.originalPriceText}>₹{item.originalPrice}</Text>
              )}
            </View>

            <TouchableOpacity
              style={styles.moveCartBtn}
              onPress={() => moveToCart(item, item.variants?.[0])}
              activeOpacity={0.8}
            >
              <Ionicons name="bag-add" size={14} color={COLORS.white} style={{ marginRight: 4 }} />
              <Text style={styles.moveCartBtnText}>{t('moveToCart') || 'Move to Cart'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <StoreHeader
        navigation={navigation}
        title={t('wishlist') || 'My Wishlist'}
        subtitle={`${wishlistCount} saved products`}
        showBack={true}
        showSearch={false}
      />

      {wishlistProducts.length === 0 ? (
        
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="heart-outline" size={54} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>{t('emptyWishlist') || 'Your Wishlist is Empty'}</Text>
          <Text style={styles.emptyDesc}>
            {t('emptyWishlistDesc') ||
              'Save items you want to buy later by tapping the heart icon on any product.'}
          </Text>

          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => navigation.navigate('ProductListing', { categoryId: 'all' })}
            activeOpacity={0.8}
          >
            <Ionicons name="leaf-outline" size={18} color={COLORS.white} style={{ marginRight: 6 }} />
            <Text style={styles.exploreBtnText}>{t('shopNow') || 'Explore AgriStore'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={wishlistProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderWishlistItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    backgroundColor: COLORS.background,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  imageBox: {
    width: 90,
    height: 90,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceWarm,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#DC2626',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  discountText: {
    color: COLORS.white,
    fontSize: 8,
    fontWeight: '800',
  },
  infoBox: {
    flex: 1,
    marginLeft: SPACING.sm,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  brandText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  nameText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryText,
    lineHeight: 16,
    marginTop: 2,
  },
  removeBtn: {
    padding: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceText: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.darkGreen,
    marginRight: 6,
  },
  originalPriceText: {
    fontSize: 10,
    color: COLORS.tertiaryText,
    textDecorationLine: 'line-through',
  },
  moveCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.subtle,
  },
  moveCartBtnText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.white,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.background,
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.surfaceWarm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 12,
    color: COLORS.secondaryText,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.button,
  },
  exploreBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },
});

export default WishlistScreen;
