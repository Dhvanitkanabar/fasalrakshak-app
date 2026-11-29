import React from 'react';
import { Drawer } from 'expo-router/drawer';
import { useRouter } from 'expo-router';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { COLORS } from '../../src/constants/theme';

function CustomDrawerContent(props) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const handleLogout = () => {
    Alert.alert(
      t('logoutConfirmTitle') || 'Log Out',
      t('logoutConfirmMsg') || 'Are you sure you want to log out of KisanDost?',
      [
        { text: t('cancel') || 'Cancel', style: 'cancel' },
        {
          text: t('logout') || 'Log Out',
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  const router = useRouter();

  const navItems = [
    { key: 'index', label: t('tabHome') || 'Home', icon: 'home-outline', isTab: true },
    { key: 'weather', label: t('tabWeather') || 'Weather', icon: 'cloud-outline', isTab: true },
    { key: 'scan', label: t('tabScan') || 'Crop Doctor', icon: 'scan-outline', isTab: true },
    { key: 'history', label: t('tabHistory') || 'History', icon: 'time-outline', isTab: true },
    { key: 'profile', label: t('tabProfile') || 'Profile', icon: 'person-outline', isTab: true },
    { key: 'MarketDashboard', label: t('mandiBhavTitle') || 'Mandi Bhav', icon: 'trending-up-outline', isTab: false },
    { key: 'AgriStoreHome', label: t('agriStoreTitle') || 'AgriStore', icon: 'cart-outline', isTab: false },
    { key: 'SoilReport', label: t('soilHubTitle') || 'Soil Lab', icon: 'flask-outline', isTab: false },
    { key: 'GovernmentSchemes', label: t('schemesPortalTitle') || 'Schemes', icon: 'business-outline', isTab: false },
    { key: 'VoiceAssistant', label: t('voiceAssistantTitle') || 'Voice Sahayak', icon: 'mic-outline', isTab: false },
  ];

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.drawerContainer}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarEmoji}>👨‍🌾</Text>
        </View>
        <Text style={styles.farmerName}>{user?.name || t('kisanFriend') || 'Farmer Friend'}</Text>
        <Text style={styles.farmerMobile}>{user?.mobile ? `+91 ${user.mobile}` : 'KisanDost Member'}</Text>
        <Text style={styles.farmerLocation}>
          {user?.village ? `📍 ${user.village}, ${user.district || 'Gujarat'}` : '📍 Gujarat, India'}
        </Text>
      </View>

      <View style={styles.navList}>
        {navItems.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={styles.navRow}
            onPress={() => {
              if (item.isTab) {
                const tabTarget = item.key === 'index' ? '/(drawer)/(tabs)' : `/(drawer)/(tabs)/${item.key}`;
                router.navigate(tabTarget);
              } else {
                router.push('/' + item.key);
              }
              try {
                props.navigation?.closeDrawer?.();
              } catch (e) { }
            }}
            activeOpacity={0.7}
          >
            <Ionicons name={item.icon} size={22} color={COLORS.primary} style={styles.navIcon} />
            <Text style={styles.navLabel}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
          <Text style={styles.logoutText}>{t('logout') || 'Sign Out'}</Text>
        </TouchableOpacity>
        <Text style={styles.versionText}>KisanDost Mobile v2.0.0</Text>
      </View>
    </DrawerContentScrollView>
  );
}

export default function DrawerLayout() {
  const { t } = useLanguage();

  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: COLORS.primary,
        drawerInactiveTintColor: COLORS.secondaryText,
        drawerActiveBackgroundColor: COLORS.lightGreen,
        drawerLabelStyle: {
          fontWeight: '600',
          fontSize: 14,
        },
      }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={{
          title: t('tabHome') || 'Home',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    paddingTop: 0,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 24,
    marginBottom: 8,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarEmoji: {
    fontSize: 32,
  },
  farmerName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  farmerMobile: {
    fontSize: 13,
    color: '#DCFCE7',
    marginTop: 2,
  },
  farmerLocation: {
    fontSize: 12,
    color: '#BBF7D0',
    marginTop: 4,
  },
  navList: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  navIcon: {
    marginRight: 14,
  },
  navLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.error,
  },
  versionText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 10,
  },
});
