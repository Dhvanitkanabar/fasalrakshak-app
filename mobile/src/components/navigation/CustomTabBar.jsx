import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Animated,
  PanResponder,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS, BORDER_RADIUS } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';

export const CustomTabBar = (props) => {
  const { state, descriptors, navigation } = props || {};
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const router = useRouter();

  // All state and refs declared unconditionally at the top
  const [dockWidth, setDockWidth] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const dockRef = useRef(null);
  const dockLeftRef = useRef(14);
  const slideIndicatorX = useRef(new Animated.Value(0)).current;
  const isDraggingRef = useRef(false);
  const scanScaleAnim = useRef(new Animated.Value(1)).current;

  // Safe route derivations
  const routes = state && Array.isArray(state.routes) ? state.routes : [];
  const currentIndex = typeof state?.index === 'number' ? state.index : 0;
  const numTabs = routes.length > 0 ? routes.length : 5;
  const tabWidth = dockWidth > 0 ? (dockWidth - 16) / numTabs : 64;

  const currentRoute = routes[currentIndex] || null;
  const currentDescriptor = descriptors && currentRoute ? descriptors[currentRoute.key] : null;

  // Animate sliding capsule when tab index changes
  useEffect(() => {
    if (tabWidth > 0 && !isDraggingRef.current) {
      Animated.spring(slideIndicatorX, {
        toValue: currentIndex * tabWidth,
        friction: 7,
        tension: 55,
        useNativeDriver: true,
      }).start();
    }
  }, [currentIndex, tabWidth, slideIndicatorX]);

  const onScanPressIn = () => {
    Animated.spring(scanScaleAnim, {
      toValue: 0.88,
      useNativeDriver: true,
      friction: 5,
    }).start();
  };

  const onScanPressOut = () => {
    Animated.spring(scanScaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 4,
    }).start();
  };

  const getTabInfo = (routeName) => {
    switch (routeName) {
      case 'Home':
      case 'index':
      case '(tabs)':
      case 'home':
        return {
          label: t('tabHome') || 'Home',
          iconActive: 'home',
          iconInactive: 'home-outline',
        };
      case 'Weather':
      case 'weather':
        return {
          label: t('tabWeather') || 'Weather',
          iconActive: 'partly-sunny',
          iconInactive: 'partly-sunny-outline',
        };
      case 'Scan':
      case 'Scanner':
      case 'scan':
        return {
          label: t('tabScan') || 'AI Scan',
          iconActive: 'camera',
          iconInactive: 'camera-outline',
        };
      case 'History':
      case 'history':
        return {
          label: t('tabHistory') || 'History',
          iconActive: 'time',
          iconInactive: 'time-outline',
        };
      case 'Profile':
      case 'profile':
        return {
          label: t('tabProfile') || 'Profile',
          iconActive: 'person',
          iconInactive: 'person-outline',
        };
      default:
        return {
          label: routeName || 'Tab',
          iconActive: 'ellipse',
          iconInactive: 'ellipse-outline',
        };
    }
  };

  const bottomOffset = Math.max(insets.bottom, Platform.OS === 'ios' ? 12 : 8);

  // PanResponder for smooth sliding gestures across dock
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (evt, gestureState) => {
          return Math.abs(gestureState.dx) > 8 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
        },
        onPanResponderGrant: () => {
          isDraggingRef.current = true;
          if (dockRef.current) {
            dockRef.current.measure((x, y, width, height, pageX) => {
              if (pageX !== undefined) dockLeftRef.current = pageX + 8;
            });
          }
        },
        onPanResponderMove: (evt, gestureState) => {
          if (tabWidth <= 0) return;
          const touchX = gestureState.moveX - dockLeftRef.current;
          const clampedX = Math.min(Math.max(touchX - tabWidth / 2, 0), (numTabs - 1) * tabWidth);
          slideIndicatorX.setValue(clampedX);

          const hovered = Math.min(Math.max(Math.floor(touchX / tabWidth), 0), numTabs - 1);
          setHoveredIndex(hovered);
        },
        onPanResponderRelease: (evt, gestureState) => {
          isDraggingRef.current = false;
          setHoveredIndex(null);

          if (tabWidth <= 0) return;
          const touchX = gestureState.moveX - dockLeftRef.current;
          const targetIndex = Math.min(Math.max(Math.floor(touchX / tabWidth), 0), numTabs - 1);

          Animated.spring(slideIndicatorX, {
            toValue: targetIndex * tabWidth,
            friction: 6,
            tension: 50,
            useNativeDriver: true,
          }).start();

          if (targetIndex !== currentIndex && routes[targetIndex]) {
            const targetRoute = routes[targetIndex];
            if (navigation && typeof navigation.navigate === 'function') {
              navigation.navigate(targetRoute.name);
            } else if (router) {
              const tabRouteMap = {
                index: '/(drawer)/(tabs)',
                Home: '/(drawer)/(tabs)',
                home: '/(drawer)/(tabs)',
                weather: '/(drawer)/(tabs)/weather',
                Weather: '/(drawer)/(tabs)/weather',
                scan: '/(drawer)/(tabs)/scan',
                Scan: '/(drawer)/(tabs)/scan',
                Scanner: '/(drawer)/(tabs)/scan',
                history: '/(drawer)/(tabs)/history',
                History: '/(drawer)/(tabs)/history',
                profile: '/(drawer)/(tabs)/profile',
                Profile: '/(drawer)/(tabs)/profile',
              };
              const target = tabRouteMap[targetRoute.name] || `/(drawer)/(tabs)/${targetRoute.name}`;
              router.navigate(target);
            }
          }
        },
        onPanResponderTerminate: () => {
          isDraggingRef.current = false;
          setHoveredIndex(null);
          Animated.spring(slideIndicatorX, {
            toValue: currentIndex * tabWidth,
            friction: 7,
            tension: 55,
            useNativeDriver: true,
          }).start();
        },
      }),
    [tabWidth, numTabs, routes, currentIndex, navigation, router, slideIndicatorX]
  );

  // Safe visibility check AFTER all hooks have executed
  const isHidden =
    !state ||
    routes.length === 0 ||
    currentRoute?.name === 'Scan' ||
    currentRoute?.name === 'Scanner' ||
    currentRoute?.name === 'ScannerModal' ||
    currentRoute?.name?.toLowerCase() === 'scan' ||
    currentDescriptor?.options?.tabBarStyle?.display === 'none';

  if (isHidden) {
    return null;
  }

  return (
    <View style={[styles.tabBarContainer, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View
        ref={dockRef}
        style={styles.floatingDock}
        onLayout={(e) => setDockWidth(e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        {tabWidth > 0 && (
          <Animated.View
            style={[
              styles.slidingActiveIndicator,
              {
                width: tabWidth,
                transform: [{ translateX: slideIndicatorX }],
              },
            ]}
            pointerEvents="none"
          >
            <View style={styles.slidingActiveCapsule}>
              <View style={styles.tabActivePip} />
            </View>
          </Animated.View>
        )}

        {routes.map((route, index) => {
          const isFocused = currentIndex === index;
          const isHovered = hoveredIndex === index;
          const tab = getTabInfo(route.name);
          const isCentralScan = route.name === 'Scan' || route.name === 'Scanner' || route.name === 'scan';

          const onPress = () => {
            let defaultPrevented = false;
            if (navigation && typeof navigation.emit === 'function') {
              try {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                defaultPrevented = event?.defaultPrevented;
              } catch (e) {
                defaultPrevented = false;
              }
            }

            if (!isFocused && !defaultPrevented) {
              if (navigation && typeof navigation.navigate === 'function') {
                navigation.navigate(route.name);
              } else if (router) {
                const tabRouteMap = {
                  index: '/(drawer)/(tabs)',
                  Home: '/(drawer)/(tabs)',
                  home: '/(drawer)/(tabs)',
                  weather: '/(drawer)/(tabs)/weather',
                  Weather: '/(drawer)/(tabs)/weather',
                  scan: '/(drawer)/(tabs)/scan',
                  Scan: '/(drawer)/(tabs)/scan',
                  Scanner: '/(drawer)/(tabs)/scan',
                  history: '/(drawer)/(tabs)/history',
                  History: '/(drawer)/(tabs)/history',
                  profile: '/(drawer)/(tabs)/profile',
                  Profile: '/(drawer)/(tabs)/profile',
                };
                const target = tabRouteMap[route.name] || `/(drawer)/(tabs)/${route.name}`;
                router.navigate(target);
              }
            }
          };

          const onLongPress = () => {
            if (navigation && typeof navigation.emit === 'function') {
              try {
                navigation.emit({
                  type: 'tabLongPress',
                  target: route.key,
                });
              } catch (e) {}
            }
          };

          if (isCentralScan) {
            return (
              <View key={route.key} style={styles.centerSlot}>
                <Animated.View style={{ transform: [{ scale: scanScaleAnim }] }}>
                  <TouchableOpacity
                    onPress={onPress}
                    onPressIn={onScanPressIn}
                    onPressOut={onScanPressOut}
                    onLongPress={onLongPress}
                    activeOpacity={0.9}
                    style={styles.scanOrbButton}
                    accessibilityRole="button"
                    accessibilityLabel="Open Leaf Disease Scanner"
                  >
                    <View style={styles.scanOrbInner}>
                      <Ionicons name="camera" size={26} color={COLORS.white} />
                    </View>
                    <View style={styles.aiSparkleBadge}>
                      <Ionicons name="sparkles" size={10} color="#064E3B" />
                    </View>
                    <View style={styles.scanHaloRing} />
                  </TouchableOpacity>
                </Animated.View>
                <Text style={styles.scanOrbLabel}>{tab.label}</Text>
              </View>
            );
          }

          const activeOrHovered = isFocused || isHovered;

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              activeOpacity={0.7}
              style={styles.tabButton}
              accessibilityRole="button"
              accessibilityState={activeOrHovered ? { selected: true } : {}}
              accessibilityLabel={tab.label}
            >
              <View style={[styles.tabIconBox, activeOrHovered && styles.tabIconBoxActive]}>
                <Ionicons
                  name={activeOrHovered ? tab.iconActive : tab.iconInactive}
                  size={20}
                  color={activeOrHovered ? '#16A34A' : '#6B8073'}
                />
              </View>

              <Text
                style={[
                  styles.tabLabel,
                  activeOrHovered && styles.tabLabelActive,
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    left: 10,
    right: 10,
    zIndex: 90,
    alignItems: 'center',
  },
  floatingDock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 24,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: '#E2EFE7',
    shadowColor: '#166534',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 6,
    width: '100%',
  },
  slidingActiveIndicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 6,
    paddingHorizontal: 2,
    zIndex: 1,
  },
  slidingActiveCapsule: {
    flex: 1,
    backgroundColor: '#DCFCE7',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    borderRadius: 12,
    position: 'relative',
    zIndex: 2,
  },
  tabActivePip: {
    position: 'absolute',
    top: 2,
    width: 10,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#16A34A',
  },
  tabIconBox: {
    width: 26,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  tabIconBoxActive: {
    transform: [{ scale: 1.05 }],
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6B8073',
    marginTop: 1,
    letterSpacing: 0,
  },
  tabLabelActive: {
    color: '#15803D',
    fontWeight: '800',
  },
  centerSlot: {
    flex: 1.1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -16,
  },
  scanOrbButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#86EFAC',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 4,
    position: 'relative',
  },
  scanOrbInner: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiSparkleBadge: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#15803D',
  },
  scanHaloRing: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)',
  },
  scanOrbLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
    marginTop: 1,
  },
});

export default CustomTabBar;
