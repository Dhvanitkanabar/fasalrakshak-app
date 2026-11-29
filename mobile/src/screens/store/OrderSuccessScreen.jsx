import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SHADOWS, SPACING } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';

export const OrderSuccessScreen = ({ route, navigation }) => {
  const { t } = useLanguage();
  const { order } = route?.params || {};

  const orderId = order?.orderId || `FR-AGRI-${Math.floor(100000 + Math.random() * 900000)}`;
  const customerName = order?.customer?.fullName || 'Farmer Friend';
  const village = order?.address?.village || 'Farm Location';
  const district = order?.address?.district || 'District';
  const state = order?.address?.state || 'State';
  const pinCode = order?.address?.pinCode || '';
  const totalAmount = order?.summary?.total || 0;
  const paymentMethod = order?.paymentMethod || 'Cash on Delivery';

  const handleBackToStore = () => {
    navigation.navigate('AgriStoreHome');
  };

  const handleBackToDashboard = () => {
    navigation.navigate('MainTabs', { screen: 'Home' });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F0FDF4" />

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        
        <View style={styles.successHeader}>
          <View style={styles.checkmarkCircle}>
            <Ionicons name="checkmark-done" size={42} color={COLORS.white} />
          </View>
          <Text style={styles.congratsTitle}>{t('orderConfirmed') || 'Demo Order Placed Successfully!'}</Text>
          <Text style={styles.congratsDesc}>
            {t('thankYouFarmer') || 'Thank you for ordering with KisanDost AgriStore!'}
          </Text>
        </View>

        <View style={styles.disclaimerCard}>
          <View style={styles.disclaimerHeader}>
            <Ionicons name="alert-circle" size={18} color="#D97706" />
            <Text style={styles.disclaimerTitle}>FRONTEND DEMONSTRATION NOTICE</Text>
          </View>
          <Text style={styles.disclaimerText}>
            {t('demoOrderDisclaimer') ||
              'This is a frontend demonstration order. No actual payment was processed, no bank accounts were debited, and no physical goods will be shipped.'}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.orderIdRow}>
            <Text style={styles.orderIdLabel}>{t('demoOrderId') || 'Demo Order ID'}</Text>
            <Text style={styles.orderIdValue}>{orderId}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoBlock}>
            <Text style={styles.infoBlockTitle}>{t('deliveryAddress') || 'Delivery Address'}</Text>
            <Text style={styles.customerNameText}>{customerName}</Text>
            <Text style={styles.addressLine}>
              {village}, {district}, {state} {pinCode ? `- ${pinCode}` : ''}
            </Text>
            <Text style={styles.mobileLine}>Mobile: {order?.customer?.mobile || 'Registered'}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.metaRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.metaLabel}>Delivery Type</Text>
              <Text style={styles.metaValue}>Kisan Express (2-4 Days)</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.metaLabel}>Payment Mode</Text>
              <Text style={styles.metaValue}>{paymentMethod}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.infoBlockTitle}>Items in this Order ({order?.items?.length || 0})</Text>
          {order?.items?.map((item) => (
            <View key={item.cartItemId} style={styles.itemRow}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.itemName} numberOfLines={1}>{item.product?.name}</Text>
                <Text style={styles.itemVariant}>{item.variant?.name || 'Standard'} • Qty: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>₹{(item.variant?.price || item.price) * item.quantity}</Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t('total') || 'Total Paid (Demo)'}</Text>
            <Text style={styles.totalValue}>₹{totalAmount}</Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.primaryActionBtn}
            onPress={handleBackToStore}
            activeOpacity={0.85}
          >
            <Ionicons name="bag-handle-outline" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
            <Text style={styles.primaryActionBtnText}>{t('backToStore') || 'Back to AgriStore'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryActionBtn}
            onPress={handleBackToDashboard}
            activeOpacity={0.8}
          >
            <Ionicons name="home-outline" size={18} color={COLORS.primaryDark} style={{ marginRight: 8 }} />
            <Text style={styles.secondaryActionBtnText}>{t('backToHome') || 'Back to Farm Dashboard'}</Text>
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
    backgroundColor: '#F0FDF4',
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    paddingBottom: SPACING.xl,
  },
  successHeader: {
    backgroundColor: '#F0FDF4',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#DCFCE7',
  },
  checkmarkCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    ...SHADOWS.elevated,
  },
  congratsTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: '#14532D',
    textAlign: 'center',
    marginBottom: 4,
  },
  congratsDesc: {
    fontSize: 12,
    color: '#166534',
    textAlign: 'center',
    lineHeight: 18,
  },
  disclaimerCard: {
    backgroundColor: '#FEF3C7',
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  disclaimerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  disclaimerTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#92400E',
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  disclaimerText: {
    fontSize: 11,
    color: '#78350F',
    lineHeight: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  orderIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  orderIdLabel: {
    fontSize: 12,
    color: COLORS.secondaryText,
    fontWeight: '700',
  },
  orderIdValue: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.primaryDark,
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: 10,
  },
  infoBlock: {
    paddingVertical: 2,
  },
  infoBlockTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.secondaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  customerNameText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  addressLine: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  mobileLine: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
  },
  metaLabel: {
    fontSize: 10,
    color: COLORS.secondaryText,
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginTop: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  itemName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  itemVariant: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  itemPrice: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.darkGreen,
  },
  actionsContainer: {
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
    gap: 10,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.button,
  },
  primaryActionBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
  },
  secondaryActionBtnText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: '800',
  },
});

export default OrderSuccessScreen;
