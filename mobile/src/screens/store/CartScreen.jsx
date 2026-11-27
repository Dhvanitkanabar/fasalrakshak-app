import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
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
import StoreHeader from '../../components/store/StoreHeader';
import CartItemCard from '../../components/store/CartItemCard';
import DemoNoticeBadge from '../../components/store/DemoNoticeBadge';

export const CartScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const {
    cart,
    cartCount,
    cartSubtotal,
    deliveryFee,
    discountAmount,
    cartTotal,
    appliedCoupon,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState({ text: '', isError: false });

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    setCouponMsg({ text: res.message, isError: !res.success });
  };

  const handleClearCart = () => {
    Alert.alert(
      t('clearCart') || 'Clear Cart',
      t('clearCartConfirm') || 'Are you sure you want to remove all items from your cart?',
      [
        { text: t('cancel') || 'Cancel', style: 'cancel' },
        { text: t('clearCart') || 'Clear', style: 'destructive', onPress: clearCart },
      ]
    );
  };

  const handleProceedToCheckout = () => {
    if (cart.length === 0) return;
    navigation.navigate('Checkout');
  };

  const handlePressItem = (productId) => {
    if (productId) {
      navigation.navigate('ProductDetail', { productId });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <StoreHeader
        navigation={navigation}
        title={t('shoppingCart') || 'Shopping Cart'}
        subtitle={`${cartCount} items in cart`}
        showBack={true}
        showSearch={false}
      />

      {cart.length === 0 ? (
        
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="cart-outline" size={54} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>{t('emptyCart') || 'Your Shopping Cart is Empty'}</Text>
          <Text style={styles.emptyDesc}>
            {t('emptyCartDesc') || 'Explore seeds, organic fertilizers, sprayers and farming supplies.'}
          </Text>

          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate('ProductListing', { categoryId: 'all' })}
            activeOpacity={0.8}
          >
            <Ionicons name="bag-handle" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
            <Text style={styles.browseButtonText}>{t('shopNow') || 'Browse Products'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          
          <View style={{ paddingHorizontal: SPACING.md, marginTop: 8 }}>
            <DemoNoticeBadge />
          </View>

          <View style={styles.itemsSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.itemsCountTitle}>
                {cartCount} {cartCount === 1 ? 'Item' : 'Items'}
              </Text>
              <TouchableOpacity onPress={handleClearCart} style={styles.clearCartTextBtn}>
                <Ionicons name="trash-bin-outline" size={13} color="#DC2626" style={{ marginRight: 4 }} />
                <Text style={styles.clearCartText}>{t('clearCart') || 'Clear Cart'}</Text>
              </TouchableOpacity>
            </View>

            {cart.map((item) => (
              <CartItemCard
                key={item.cartItemId}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
                onPressItem={handlePressItem}
              />
            ))}
          </View>

          <View style={styles.deliveryProgressCard}>
            <View style={styles.deliveryProgressTop}>
              <Ionicons
                name={deliveryFee === 0 ? 'checkmark-circle' : 'car-outline'}
                size={18}
                color={deliveryFee === 0 ? '#16A34A' : COLORS.primary}
              />
              <Text style={styles.deliveryProgressText}>
                {deliveryFee === 0
                  ? 'Congratulations! You unlocked FREE Delivery'
                  : `Add ₹${Math.max(0, 999 - cartSubtotal)} more for FREE Delivery`}
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.min(100, Math.round((cartSubtotal / 999) * 100))}%` },
                ]}
              />
            </View>
          </View>

          <View style={styles.couponSection}>
            <Text style={styles.sectionTitle}>Apply Kisan Promo Code</Text>
            {appliedCoupon ? (
              <View style={styles.appliedCouponCard}>
                <View style={styles.appliedCouponLeft}>
                  <Ionicons name="pricetag" size={18} color="#15803D" />
                  <View style={{ marginLeft: 8 }}>
                    <Text style={styles.appliedCouponCode}>{appliedCoupon.code}</Text>
                    <Text style={styles.appliedCouponDesc}>{appliedCoupon.label || '10% Discount'}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={removeCoupon} style={styles.removeCouponBtn}>
                  <Text style={styles.removeCouponText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.couponInputRow}>
                <TextInput
                  style={styles.couponInput}
                  placeholder="Enter code: KISAN10 or HARVEST"
                  placeholderTextColor={COLORS.tertiaryText}
                  value={couponInput}
                  onChangeText={(text) => {
                    setCouponInput(text);
                    setCouponMsg({ text: '', isError: false });
                  }}
                  autoCapitalize="characters"
                />
                <TouchableOpacity
                  style={[
                    styles.applyCouponBtn,
                    !couponInput.trim() && styles.applyCouponBtnDisabled,
                  ]}
                  onPress={handleApplyCoupon}
                  disabled={!couponInput.trim()}
                >
                  <Text style={styles.applyCouponBtnText}>{t('applyCoupon') || 'Apply'}</Text>
                </TouchableOpacity>
              </View>
            )}

            {couponMsg.text ? (
              <Text style={[styles.couponMsgText, couponMsg.isError ? styles.couponError : styles.couponSuccess]}>
                {couponMsg.text}
              </Text>
            ) : null}
          </View>

          <View style={styles.billCard}>
            <Text style={styles.billTitle}>Bill Breakdown</Text>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>{t('subtotal') || 'Items Subtotal'}</Text>
              <Text style={styles.billValue}>₹{cartSubtotal}</Text>
            </View>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>{t('deliveryFee') || 'Delivery Charges'}</Text>
              <Text style={[styles.billValue, deliveryFee === 0 && styles.freeDeliveryValue]}>
                {deliveryFee === 0 ? t('freeDelivery') || 'FREE' : `₹${deliveryFee}`}
              </Text>
            </View>

            {discountAmount > 0 && (
              <View style={styles.billRow}>
                <Text style={styles.billLabelGreen}>{t('discount') || 'Promo Discount'}</Text>
                <Text style={styles.billValueGreen}>- ₹{discountAmount}</Text>
              </View>
            )}

            <View style={styles.billDivider} />

            <View style={styles.billTotalRow}>
              <Text style={styles.billTotalLabel}>{t('total') || 'Total Amount Payable'}</Text>
              <Text style={styles.billTotalValue}>₹{cartTotal}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.continueShoppingBtn}
            onPress={() => navigation.navigate('ProductListing', { categoryId: 'all' })}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-back" size={15} color={COLORS.primary} style={{ marginRight: 6 }} />
            <Text style={styles.continueShoppingText}>{t('continueShopping') || 'Continue Shopping'}</Text>
          </TouchableOpacity>

          <View style={{ height: 110 }} />
        </ScrollView>
      )}

      {cart.length > 0 && (
        <View style={styles.bottomFooter}>
          <View>
            <Text style={styles.totalPayableLabel}>{t('total') || 'Total Amount'}</Text>
            <Text style={styles.totalPayableValue}>₹{cartTotal}</Text>
          </View>

          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={handleProceedToCheckout}
            activeOpacity={0.85}
          >
            <Text style={styles.checkoutBtnText}>{t('proceedToCheckout') || 'Proceed to Checkout'}</Text>
            <Ionicons name="arrow-forward" size={18} color={COLORS.white} style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>
      )}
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
  itemsSection: {
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.xs,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  itemsCountTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  clearCartTextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearCartText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
  deliveryProgressCard: {
    backgroundColor: '#ECFDF5',
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.xs,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  deliveryProgressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  deliveryProgressText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
    marginLeft: 6,
  },
  progressBarBg: {
    height: 5,
    backgroundColor: '#D1FAE5',
    borderRadius: 2.5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
  },
  couponSection: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 8,
  },
  couponInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  couponInput: {
    flex: 1,
    height: 42,
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginRight: 8,
  },
  applyCouponBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    height: 42,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyCouponBtnDisabled: {
    backgroundColor: COLORS.disabled,
  },
  applyCouponBtnText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
  },
  couponMsgText: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
  },
  couponSuccess: {
    color: '#16A34A',
  },
  couponError: {
    color: '#DC2626',
  },
  appliedCouponCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#86EFAC',
    borderRadius: BORDER_RADIUS.md,
    padding: 10,
  },
  appliedCouponLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appliedCouponCode: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803D',
  },
  appliedCouponDesc: {
    fontSize: 10,
    color: '#16A34A',
  },
  removeCouponBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  removeCouponText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
  billCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  billTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 10,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  billLabel: {
    fontSize: 12,
    color: COLORS.secondaryText,
  },
  billValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  freeDeliveryValue: {
    color: '#16A34A',
    fontWeight: '800',
  },
  billLabelGreen: {
    fontSize: 12,
    color: '#16A34A',
    fontWeight: '700',
  },
  billValueGreen: {
    fontSize: 12,
    fontWeight: '800',
    color: '#16A34A',
  },
  billDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8,
  },
  billTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billTotalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  billTotalValue: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.darkGreen,
  },
  continueShoppingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
  },
  continueShoppingText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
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
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.button,
  },
  browseButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  bottomFooter: {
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
  totalPayableLabel: {
    fontSize: 10,
    color: COLORS.secondaryText,
  },
  totalPayableValue: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.darkGreen,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.button,
  },
  checkoutBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },
});

export default CartScreen;
