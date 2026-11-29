import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SPACING, SHADOWS } from '../../constants/theme';
import QuantitySelector from './QuantitySelector';

export const CartItemCard = ({
  item,
  onUpdateQuantity,
  onRemove,
  onPressItem,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!item) return null;

  const { product, variant, quantity, cartItemId } = item;
  const unitPrice = variant?.price || item.price || 0;
  const originalPrice = variant?.originalPrice || item.originalPrice;
  const itemTotal = unitPrice * quantity;
  const imageUri = product?.images?.[0];

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.imageBox}
        activeOpacity={0.8}
        onPress={() => onPressItem && onPressItem(product?.id)}
      >
        {imageUri && !imgFailed ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="leaf" size={24} color={COLORS.primary} />
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.infoBox}>
        <View style={styles.topRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.brandText} numberOfLines={1}>
              {product?.brand}
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => onPressItem && onPressItem(product?.id)}
            >
              <Text style={styles.nameText} numberOfLines={2}>
                {product?.name}
              </Text>
            </TouchableOpacity>

            {variant?.name ? (
              <View style={styles.variantPill}>
                <Ionicons name="pricetag-outline" size={10} color={COLORS.primaryDark} style={{ marginRight: 3 }} />
                <Text style={styles.variantText}>{variant.name}</Text>
              </View>
            ) : null}
          </View>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => onRemove && onRemove(cartItemId)}
            activeOpacity={0.7}
            accessibilityLabel="Remove item from cart"
          >
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.itemTotalText}>₹{itemTotal}</Text>
            <Text style={styles.unitPriceText}>₹{unitPrice} each</Text>
          </View>

          <QuantitySelector
            quantity={quantity}
            size="small"
            onIncrement={() => onUpdateQuantity && onUpdateQuantity(cartItemId, quantity + 1)}
            onDecrement={() => onUpdateQuantity && onUpdateQuantity(cartItemId, quantity - 1)}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
    width: 80,
    height: 80,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceWarm,
    overflow: 'hidden',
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
    marginTop: 1,
  },
  variantPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.xs,
    marginTop: 3,
  },
  variantText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  deleteButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#FEE2E2',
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
  itemTotalText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.darkGreen,
    marginRight: 6,
  },
  unitPriceText: {
    fontSize: 10,
    color: COLORS.secondaryText,
  },
});

export default CartItemCard;
