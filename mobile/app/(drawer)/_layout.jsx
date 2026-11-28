import React from 'react';
import { Drawer } from 'expo-router/drawer';
import {
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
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
        <DrawerItemList {...props} />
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
    paddingHorizontal: 8,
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
