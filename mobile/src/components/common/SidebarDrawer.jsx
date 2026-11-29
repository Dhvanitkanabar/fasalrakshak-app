import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  ScrollView,
  Dimensions,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';

const { width } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(width * 0.82, 320);

export const SidebarDrawer = ({
  isOpen,
  onClose,
  navigation,
  currentRoute = 'Home',
  unreadNotifications = 0,
  cartCount = 0,
}) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const activeNav = navigation;
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);
  const { user, logout } = useAuth();
  const { t, language, setLanguage, languages } = useLanguage();

  const [collapsed, setCollapsed] = useState({
    crops: false,
    market: false,
    account: false,
  });

  const toggleSection = (key) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 9,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -DRAWER_WIDTH,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isOpen, slideAnim, fadeAnim]);

  const handleNavigate = (screenName, params) => {
    if (!screenName) return;

    // Immediately close the drawer modal
    onClose();

    // Small timeout to allow native modal dismiss before navigation
    setTimeout(() => {
      try {
        const tabMap = {
          Scan: '/(drawer)/(tabs)/scan',
          scan: '/(drawer)/(tabs)/scan',
          Scanner: '/(drawer)/(tabs)/scan',
          Weather: '/(drawer)/(tabs)/weather',
          weather: '/(drawer)/(tabs)/weather',
          History: '/(drawer)/(tabs)/history',
          history: '/(drawer)/(tabs)/history',
          Profile: '/(drawer)/(tabs)/profile',
          profile: '/(drawer)/(tabs)/profile',
          Home: '/(drawer)/(tabs)',
          home: '/(drawer)/(tabs)',
          index: '/(drawer)/(tabs)',
        };

        if (tabMap[screenName]) {
          router.navigate(tabMap[screenName]);
          return;
        }

        // Stack routes outside bottom tabs
        const targetPath = '/' + screenName.replace(/^\//, '');
        if (params) {
          router.push({ pathname: targetPath, params });
        } else {
          router.push(targetPath);
        }
      } catch (err) {
        console.warn('Navigation error in SidebarDrawer:', err);
        try {
          if (activeNav && typeof activeNav.navigate === 'function') {
            activeNav.navigate(screenName, params);
          }
        } catch (e) {}
      }
    }, 60);
  };

  const farmerName = user?.name ? user.name.split(' ')[0] : t('kisanFriend');
  const locationLabel = user?.village
    ? `${user.village}${user.district ? `, ${user.district}` : ''}`
    : 'Gujarat, India';

  if (!isOpen) return null;

  const renderNavRow = (iconName, label, screenName, badge = null, iconBg = '#DCFCE7', iconColor = '#15803D') => {
    const isActive = currentRoute === screenName;
    return (
      <TouchableOpacity
        key={screenName}
        style={[styles.menuRow, isActive && styles.menuRowActive]}
        onPress={() => handleNavigate(screenName)}
        activeOpacity={0.7}
      >
        
        {isActive && <View style={styles.activeIndicatorBar} />}

        <View style={[styles.iconBox, { backgroundColor: iconBg }]}>
          <Ionicons name={iconName} size={18} color={iconColor} />
        </View>

        <Text style={[styles.menuLabel, isActive && styles.menuLabelActive]} numberOfLines={1}>
          {label}
        </Text>

        {badge !== null && badge > 0 ? (
          <View style={styles.badgePill}>
            <Text style={styles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
          </View>
        ) : (
          <Ionicons name="chevron-forward" size={15} color={isActive ? COLORS.primary : '#94A3B8'} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      transparent
      visible={isOpen}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[
            styles.drawer,
            {
              width: DRAWER_WIDTH,
              paddingTop: Math.max(insets.top, Platform.OS === 'ios' ? 52 : 24),
              paddingBottom: Math.max(insets.bottom, 16),
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          
          <View style={styles.header}>
            <TouchableOpacity
              style={{ flexDirection: 'row', alignItems: 'center', flex: 1, minWidth: 0 }}
              onPress={() => handleNavigate('Profile')}
              activeOpacity={0.7}
            >
              <View style={styles.avatar}>
                <Ionicons name="person" size={20} color={COLORS.primaryDark} />
              </View>
              <View style={styles.headerInfo}>
                <Text style={styles.farmerName} numberOfLines={1}>
                  {farmerName}
                </Text>
                <Text style={styles.locationText} numberOfLines={1}>
                  📍 {locationLabel}
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={20} color={COLORS.primaryText} />
            </TouchableOpacity>
          </View>

          <View style={styles.languageRow}>
            {languages.map((l) => {
              const active = l.code === language;
              return (
                <TouchableOpacity
                  key={l.code}
                  style={[styles.langTab, active && styles.langTabActive]}
                  onPress={() => setLanguage(l.code)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.langTabText, active && styles.langTabTextActive]}>
                    {l.nativeName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <ScrollView
            style={styles.menuScroll}
            contentContainerStyle={styles.menuContent}
            showsVerticalScrollIndicator={false}
          >
            
            <TouchableOpacity
              style={styles.sectionHeaderRow}
              onPress={() => toggleSection('crops')}
              activeOpacity={0.7}
            >
              <Text style={styles.sectionHeaderText}>
                {language === 'gu' ? 'પાક સુરક્ષા' : language === 'hi' ? 'फसल सुरक्षा' : 'CROP HEALTH'}
              </Text>
              <Ionicons
                name={collapsed.crops ? 'chevron-forward' : 'chevron-down'}
                size={14}
                color={COLORS.secondaryText}
              />
            </TouchableOpacity>

            {!collapsed.crops && (
              <View style={styles.groupContainer}>
                {renderNavRow('camera-outline', t('cropScannerCtaTitle') || 'AI Leaf Doctor', 'Scan', null, '#DCFCE7', '#15803D')}
                {renderNavRow('partly-sunny-outline', t('weatherTitle') || 'Weather & Spray', 'Weather', null, '#E0F2FE', '#0284C7')}
                {renderNavRow('shield-checkmark-outline', t('cropIntelligenceTitle') || 'Crop Risk & Stages', 'CropIntelligence', null, '#ECFDF5', '#059669')}
                {renderNavRow('flask-outline', t('soilHubTitle') || 'Soil Health & NPK', 'SoilReport', null, '#F0FDF4', '#16A34A')}
              </View>
            )}

            <TouchableOpacity
              style={styles.sectionHeaderRow}
              onPress={() => toggleSection('market')}
              activeOpacity={0.7}
            >
              <Text style={styles.sectionHeaderText}>
                {language === 'gu' ? 'બજાર અને યોજના' : language === 'hi' ? 'बाजार व योजनाएं' : 'MARKETS & SCHEMES'}
              </Text>
              <Ionicons
                name={collapsed.market ? 'chevron-forward' : 'chevron-down'}
                size={14}
                color={COLORS.secondaryText}
              />
            </TouchableOpacity>

            {!collapsed.market && (
              <View style={styles.groupContainer}>
                {renderNavRow('trending-up-outline', t('mandiBhavTitle') || 'Mandi Bhav Rates', 'MarketDashboard', null, '#DCFCE7', '#15803D')}
                {renderNavRow('business-outline', t('schemesPortalTitle') || 'Government Schemes', 'GovernmentSchemes', null, '#DBEAFE', '#1D4ED8')}
                {renderNavRow('shield-half-outline', t('inputVerificationTitle') || 'Input Verification', 'InputVerification', null, '#CCFBF1', '#0D9488')}
                {renderNavRow('cube-outline', t('storageLogisticsTitle') || 'Storage & Logistics', 'StorageLogisticsDashboard', null, '#FEF3C7', '#D97706')}
                {renderNavRow('bag-handle-outline', t('agriStoreTitle') || 'Kisan AgriStore', 'AgriStoreHome', cartCount, '#FCE7F3', '#DB2777')}
              </View>
            )}

            <TouchableOpacity
              style={styles.sectionHeaderRow}
              onPress={() => toggleSection('account')}
              activeOpacity={0.7}
            >
              <Text style={styles.sectionHeaderText}>
                {language === 'gu' ? 'સહાય અને ખાતું' : language === 'hi' ? 'सहायता व खाता' : 'ASSISTANCE & ACCOUNT'}
              </Text>
              <Ionicons
                name={collapsed.account ? 'chevron-forward' : 'chevron-down'}
                size={14}
                color={COLORS.secondaryText}
              />
            </TouchableOpacity>

            {!collapsed.account && (
              <View style={styles.groupContainer}>
                {renderNavRow('mic-outline', t('voiceAssistantTitle') || 'Voice Sahayak', 'VoiceAssistant', null, '#F3E8FF', '#7C3AED')}
                {renderNavRow('notifications-outline', t('notificationCenterTitle') || 'Alerts & Notices', 'NotificationCenter', unreadNotifications, '#FEE2E2', '#DC2626')}
                {renderNavRow('time-outline', t('tabHistory') || 'Scan History', 'History', null, '#E2E8F0', '#475569')}
                {renderNavRow('person-outline', t('tabProfile') || 'My Farm Profile', 'Profile', null, '#DCFCE7', '#15803D')}
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.logoutBtn}
              onPress={() => {
                onClose();
                logout();
              }}
              activeOpacity={0.75}
            >
              <Ionicons name="log-out-outline" size={17} color="#DC2626" />
              <Text style={styles.logoutText}>
                {language === 'gu' ? 'લૉગ આઉટ' : language === 'hi' ? 'लॉग आउट' : 'Sign Out'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 30, 20, 0.45)',
  },
  drawer: {
    backgroundColor: '#FFFFFF',
    height: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 16,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F5F2',
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#86EFAC',
  },
  headerInfo: {
    flex: 1,
  },
  farmerName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  locationText: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F4F7F5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  languageRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F5F2',
    gap: 6,
    backgroundColor: '#FAFCFA',
  },
  langTab: {
    flex: 1,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2EFE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  langTabActive: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A',
  },
  langTabText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  langTabTextActive: {
    color: '#FFFFFF',
  },

  menuScroll: {
    flex: 1,
  },
  menuContent: {
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 8,
    marginTop: 6,
  },
  sectionHeaderText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.secondaryText,
    letterSpacing: 0.6,
  },
  groupContainer: {
    marginBottom: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 2,
    position: 'relative',
  },
  menuRowActive: {
    backgroundColor: '#F0FDF4',
  },
  activeIndicatorBar: {
    position: 'absolute',
    left: 0,
    top: 6,
    bottom: 6,
    width: 3,
    borderRadius: 1.5,
    backgroundColor: '#16A34A',
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  menuLabelActive: {
    fontWeight: '800',
    color: '#15803D',
  },
  badgePill: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 10,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },

  footer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F5F2',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    gap: 6,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
});

export default SidebarDrawer;
