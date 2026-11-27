import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SHADOWS, SPACING } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import StoreHeader from '../../components/store/StoreHeader';
import DemoNoticeBadge from '../../components/store/DemoNoticeBadge';

export const CheckoutScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const {
    cart,
    cartCount,
    cartSubtotal,
    deliveryFee,
    discountAmount,
    cartTotal,
    appliedCoupon,
    placeDemoOrder,
  } = useStore();

  const [fullName, setFullName] = useState(user?.fullName || user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || user?.mobileNumber || '');
  const [village, setVillage] = useState(user?.village || '');
  const [district, setDistrict] = useState(user?.district || '');
  const [state, setState] = useState(user?.state || 'Gujarat');
  const [pinCode, setPinCode] = useState(user?.pinCode || user?.pincode || '388001');

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const errs = {};
    if (!fullName.trim()) errs.fullName = 'Full name is required';
    if (!mobile.trim() || mobile.trim().length < 10) errs.mobile = 'Valid 10-digit mobile number required';
    if (!village.trim()) errs.village = 'Village / town name is required';
    if (!district.trim()) errs.district = 'District name is required';
    if (!state.trim()) errs.state = 'State name is required';
    if (!pinCode.trim() || pinCode.trim().length !== 6) errs.pinCode = 'Valid 6-digit PIN code required';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePlaceOrder = () => {
    if (!validateForm()) {
      Alert.alert('Incomplete Address', 'Please check and fill all delivery address fields.');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Cart is Empty', 'Please add products before checking out.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);

      const paymentLabel =
        paymentMethod === 'cod'
          ? 'Cash on Delivery / Pay at Kendra'
          : paymentMethod === 'upi'
          ? 'UPI / Net Banking (Demo)'
          : 'Kisan Credit Card - KCC (Demo)';

      const createdOrder = placeDemoOrder({
        customer: {
          fullName,
          mobile,
        },
        address: {
          village,
          district,
          state,
          pinCode,
        },
        paymentMethod: paymentLabel,
      });

      navigation.replace('OrderSuccess', { order: createdOrder });
    }, 1200);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <StoreHeader
        navigation={navigation}
        title={t('checkout') || 'Checkout'}
        subtitle="Delivery & Payment Verification"
        showBack={true}
        showSearch={false}
      />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        <View style={{ paddingHorizontal: SPACING.md, marginTop: 10 }}>
          <DemoNoticeBadge />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="location" size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>{t('deliveryAddress') || 'Delivery Address'}</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('farmerName') || 'Farmer Full Name'} *</Text>
            <TextInput
              style={[styles.input, errors.fullName && styles.inputError]}
              placeholder="e.g. Ramesh Patel"
              placeholderTextColor={COLORS.tertiaryText}
              value={fullName}
              onChangeText={(t) => {
                setFullName(t);
                if (errors.fullName) setErrors((e) => ({ ...e, fullName: null }));
              }}
            />
            {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('mobileNo') || 'Mobile Number'} *</Text>
            <TextInput
              style={[styles.input, errors.mobile && styles.inputError]}
              placeholder="10-digit mobile number"
              placeholderTextColor={COLORS.tertiaryText}
              keyboardType="phone-pad"
              maxLength={10}
              value={mobile}
              onChangeText={(t) => {
                setMobile(t);
                if (errors.mobile) setErrors((e) => ({ ...e, mobile: null }));
              }}
            />
            {errors.mobile && <Text style={styles.errorText}>{errors.mobile}</Text>}
          </View>

          <View style={styles.twoColumnRow}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.inputLabel}>{t('villageName') || 'Village / Town'} *</Text>
              <TextInput
                style={[styles.input, errors.village && styles.inputError]}
                placeholder="e.g. Anandpur"
                placeholderTextColor={COLORS.tertiaryText}
                value={village}
                onChangeText={(t) => {
                  setVillage(t);
                  if (errors.village) setErrors((e) => ({ ...e, village: null }));
                }}
              />
              {errors.village && <Text style={styles.errorText}>{errors.village}</Text>}
            </View>

            <View style={[styles.inputGroup, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.inputLabel}>{t('districtName') || 'District'} *</Text>
              <TextInput
                style={[styles.input, errors.district && styles.inputError]}
                placeholder="e.g. Anand"
                placeholderTextColor={COLORS.tertiaryText}
                value={district}
                onChangeText={(t) => {
                  setDistrict(t);
                  if (errors.district) setErrors((e) => ({ ...e, district: null }));
                }}
              />
              {errors.district && <Text style={styles.errorText}>{errors.district}</Text>}
            </View>
          </View>

          <View style={styles.twoColumnRow}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.inputLabel}>{t('stateName') || 'State'} *</Text>
              <TextInput
                style={[styles.input, errors.state && styles.inputError]}
                placeholder="e.g. Gujarat"
                placeholderTextColor={COLORS.tertiaryText}
                value={state}
                onChangeText={(t) => {
                  setState(t);
                  if (errors.state) setErrors((e) => ({ ...e, state: null }));
                }}
              />
              {errors.state && <Text style={styles.errorText}>{errors.state}</Text>}
            </View>

            <View style={[styles.inputGroup, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.inputLabel}>{t('pinCode') || 'PIN Code'} *</Text>
              <TextInput
                style={[styles.input, errors.pinCode && styles.inputError]}
                placeholder="6 digits"
                placeholderTextColor={COLORS.tertiaryText}
                keyboardType="number-pad"
                maxLength={6}
                value={pinCode}
                onChangeText={(t) => {
                  setPinCode(t);
                  if (errors.pinCode) setErrors((e) => ({ ...e, pinCode: null }));
                }}
              />
              {errors.pinCode && <Text style={styles.errorText}>{errors.pinCode}</Text>}
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="car" size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>{t('deliveryInfo') || 'Delivery Information'}</Text>
          </View>
          <View style={styles.deliveryBadge}>
            <Ionicons name="time-outline" size={16} color="#15803D" style={{ marginRight: 6 }} />
            <Text style={styles.deliveryBadgeText}>
              {t('deliveryEstimate') || 'Estimated Delivery: 2-4 Days via Kisan Express'}
            </Text>
          </View>
          <Text style={styles.deliveryNoteText}>
            Direct delivery to village doorstep or your local Panchayat Kisan Seva Kendra.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="bag-check" size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>{t('orderSummary') || 'Order Summary'} ({cartCount} items)</Text>
          </View>

          {cart.map((item) => (
            <View key={item.cartItemId} style={styles.orderSummaryItem}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.summaryItemName} numberOfLines={1}>
                  {item.product?.name}
                </Text>
                <Text style={styles.summaryItemVariant}>
                  {item.variant?.name || 'Standard'} x {item.quantity}
                </Text>
              </View>
              <Text style={styles.summaryItemPrice}>
                ₹{(item.variant?.price || item.price) * item.quantity}
              </Text>
            </View>
          ))}

          <View style={styles.billDivider} />

          <View style={styles.summaryFinancialRow}>
            <Text style={styles.summaryFinLabel}>{t('subtotal') || 'Subtotal'}</Text>
            <Text style={styles.summaryFinVal}>₹{cartSubtotal}</Text>
          </View>

          <View style={styles.summaryFinancialRow}>
            <Text style={styles.summaryFinLabel}>{t('deliveryFee') || 'Delivery'}</Text>
            <Text style={styles.summaryFinVal}>
              {deliveryFee === 0 ? t('freeDelivery') || 'FREE' : `₹${deliveryFee}`}
            </Text>
          </View>

          {discountAmount > 0 && (
            <View style={styles.summaryFinancialRow}>
              <Text style={[styles.summaryFinLabel, { color: '#16A34A' }]}>
                {t('discount') || 'Discount'} ({appliedCoupon?.code})
              </Text>
              <Text style={[styles.summaryFinVal, { color: '#16A34A' }]}>- ₹{discountAmount}</Text>
            </View>
          )}

          <View style={styles.billDivider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t('total') || 'Total Payable Amount'}</Text>
            <Text style={styles.totalVal}>₹{cartTotal}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="wallet-outline" size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>{t('paymentMethod') || 'Payment Method'}</Text>
          </View>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'cod' && styles.paymentOptionSelected]}
            onPress={() => setPaymentMethod('cod')}
            activeOpacity={0.8}
          >
            <View style={styles.radioCircle}>
              {paymentMethod === 'cod' && <View style={styles.radioInner} />}
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.paymentTitle}>{t('cod') || 'Cash on Delivery (COD)'}</Text>
              <Text style={styles.paymentSubtitle}>Pay when goods reach your village / farm</Text>
            </View>
            <Ionicons name="cash-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'upi' && styles.paymentOptionSelected]}
            onPress={() => setPaymentMethod('upi')}
            activeOpacity={0.8}
          >
            <View style={styles.radioCircle}>
              {paymentMethod === 'upi' && <View style={styles.radioInner} />}
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.paymentTitle}>{t('upiDemo') || 'UPI / QR / Net Banking'}</Text>
              <Text style={styles.paymentSubtitle}>Google Pay, PhonePe, BHIM (Simulated demo)</Text>
            </View>
            <Ionicons name="phone-portrait-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'kcc' && styles.paymentOptionSelected]}
            onPress={() => setPaymentMethod('kcc')}
            activeOpacity={0.8}
          >
            <View style={styles.radioCircle}>
              {paymentMethod === 'kcc' && <View style={styles.radioInner} />}
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.paymentTitle}>{t('kccDemo') || 'Kisan Credit Card (KCC)'}</Text>
              <Text style={styles.paymentSubtitle}>Direct seasonal crop credit subsidy (Simulated)</Text>
            </View>
            <Ionicons name="card-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>

          <Text style={styles.paymentNoticeFootnote}>
            {t('demoPaymentNotice') ||
              'Demo Notice: No actual payment will be deducted. All methods are simulated for demonstration.'}
          </Text>
        </View>

        <View style={styles.ctaContainer}>
          <TouchableOpacity
            style={[styles.placeOrderBtn, isSubmitting && styles.placeOrderBtnDisabled]}
            onPress={handlePlaceOrder}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <>
                <Text style={styles.placeOrderBtnText}>
                  {t('placeOrder') || 'Place Demo Order'} • ₹{cartTotal}
                </Text>
                <Ionicons name="checkmark-done" size={20} color={COLORS.white} style={{ marginLeft: 6 }} />
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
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
  card: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  cardTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginLeft: 6,
  },
  inputGroup: {
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondaryText,
    marginBottom: 4,
  },
  input: {
    height: 42,
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    fontSize: 12,
    color: COLORS.primaryText,
    fontWeight: '600',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 10,
    color: '#DC2626',
    marginTop: 2,
    fontWeight: '600',
  },
  twoColumnRow: {
    flexDirection: 'row',
  },
  deliveryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    padding: 10,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: 6,
  },
  deliveryBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
    flex: 1,
  },
  deliveryNoteText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    lineHeight: 16,
  },
  orderSummaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  summaryItemName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  summaryItemVariant: {
    fontSize: 10,
    color: COLORS.secondaryText,
  },
  summaryItemPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  billDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8,
  },
  summaryFinancialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  summaryFinLabel: {
    fontSize: 11,
    color: COLORS.secondaryText,
  },
  summaryFinVal: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.darkGreen,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: BORDER_RADIUS.md,
    padding: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  paymentOptionSelected: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  paymentTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  paymentSubtitle: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  paymentNoticeFootnote: {
    fontSize: 10,
    color: '#0369A1',
    lineHeight: 14,
    marginTop: 4,
  },
  ctaContainer: {
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.md,
  },
  placeOrderBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: BORDER_RADIUS.lg,
    ...SHADOWS.button,
  },
  placeOrderBtnDisabled: {
    backgroundColor: COLORS.disabled,
  },
  placeOrderBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },
});

export default CheckoutScreen;
