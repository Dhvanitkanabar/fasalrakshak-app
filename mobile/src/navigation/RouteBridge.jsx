import React, { useMemo } from 'react';
import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router';
import {
  NavigationContext,
  NavigationRouteContext,
  NavigationContainerRefContext,
} from '@react-navigation/native';

const globalParamsCache = new Map();

export const setRouteParams = (target, params) => {
  if (target && params) {
    globalParamsCache.set(target, params);
  }
};

export const getRouteParams = (target) => {
  return globalParamsCache.get(target) || {};
};

export const TAB_MAP = {
  Home: '/(drawer)/(tabs)',
  index: '/(drawer)/(tabs)',
  home: '/(drawer)/(tabs)',
  Weather: '/(drawer)/(tabs)/weather',
  weather: '/(drawer)/(tabs)/weather',
  Scan: '/(drawer)/(tabs)/scan',
  Scanner: '/(drawer)/(tabs)/scan',
  ScannerModal: '/(drawer)/(tabs)/scan',
  scan: '/(drawer)/(tabs)/scan',
  History: '/(drawer)/(tabs)/history',
  history: '/(drawer)/(tabs)/history',
  Profile: '/(drawer)/(tabs)/profile',
  profile: '/(drawer)/(tabs)/profile',
};

export const AUTH_MAP = {
  Login: '/(auth)/login',
  login: '/(auth)/login',
  Signup: '/(auth)/signup',
  signup: '/(auth)/signup',
  Register: '/(auth)/register',
  register: '/(auth)/register',
  Onboarding: '/(auth)/login',
};

export function withRouteBridge(ScreenComponent, routeName) {
  return function BridgedScreen(props) {
    const router = useRouter();
    const rawLocalParams = useLocalSearchParams();
    const hookNav = useNavigation();

    const navigation = useMemo(() => {
      const navigateToTarget = (target, navParams, isReplace = false) => {
        if (!target) return;

        // Legacy MainTabs support: navigation.navigate('MainTabs', { screen: 'Scan' })
        if (target === 'MainTabs' || target === '(drawer)/(tabs)' || target === '(tabs)') {
          const subScreen = navParams?.screen || 'Home';
          const tabPath = TAB_MAP[subScreen] || '/(drawer)/(tabs)';
          if (navParams) setRouteParams(subScreen, navParams);
          if (isReplace) router.replace(tabPath);
          else router.navigate(tabPath);
          return;
        }

        // Check if tab target
        if (TAB_MAP[target]) {
          if (navParams) setRouteParams(target, navParams);
          if (isReplace) router.replace(TAB_MAP[target]);
          else router.navigate(TAB_MAP[target]);
          return;
        }

        // Check if auth target
        if (AUTH_MAP[target]) {
          if (navParams) setRouteParams(target, navParams);
          if (isReplace) router.replace(AUTH_MAP[target]);
          else router.navigate(AUTH_MAP[target]);
          return;
        }

        // Standard Stack route (e.g. MarketDashboard, DiseaseResult, ProductDetail)
        if (navParams) {
          setRouteParams(target, navParams);
        }

        const serializableParams = {};
        if (navParams && typeof navParams === 'object') {
          for (const [k, v] of Object.entries(navParams)) {
            if (v !== null && typeof v === 'object') {
              try {
                serializableParams[k] = JSON.stringify(v);
              } catch (e) {
                serializableParams[k] = String(v);
              }
            } else if (v !== undefined) {
              serializableParams[k] = String(v);
            }
          }
        }

        const pathname = '/' + target.replace(/^\//, '');
        if (isReplace) {
          router.replace({ pathname, params: serializableParams });
        } else {
          router.push({ pathname, params: serializableParams });
        }
      };

      return {
        navigate: (target, navParams) => navigateToTarget(target, navParams, false),
        push: (target, navParams) => navigateToTarget(target, navParams, false),
        replace: (target, navParams) => navigateToTarget(target, navParams, true),
        goBack: () => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.navigate('/(drawer)/(tabs)');
          }
        },
        canGoBack: () => router.canGoBack(),
        setParams: (newParams) => {
          if (newParams) {
            setRouteParams(routeName, newParams);
            router.setParams(newParams);
          }
        },
        setOptions: (options) => {
          // No-op for custom header screens, safe stub
        },
        isFocused: () => true,
        emit: (event) => ({ defaultPrevented: false }),
        openDrawer: () => {
          try {
            if (typeof hookNav?.openDrawer === 'function') {
              hookNav.openDrawer();
            } else if (typeof hookNav?.getParent?.()?.openDrawer === 'function') {
              hookNav.getParent().openDrawer();
            }
          } catch (e) {}
        },
        closeDrawer: () => {
          try {
            if (typeof hookNav?.closeDrawer === 'function') {
              hookNav.closeDrawer();
            } else if (typeof hookNav?.getParent?.()?.closeDrawer === 'function') {
              hookNav.getParent().closeDrawer();
            }
          } catch (e) {}
        },
        toggleDrawer: () => {
          try {
            if (typeof hookNav?.toggleDrawer === 'function') {
              hookNav.toggleDrawer();
            } else if (typeof hookNav?.getParent?.()?.toggleDrawer === 'function') {
              hookNav.getParent().toggleDrawer();
            }
          } catch (e) {}
        },
        dispatch: (action) => hookNav?.dispatch?.(action),
        reset: (state) => hookNav?.reset?.(state),
        addListener: (event, handler) => hookNav?.addListener?.(event, handler) || (() => {}),
        removeListener: (event, handler) => hookNav?.removeListener?.(event, handler),
        getParent: () => hookNav?.getParent?.() || hookNav,
        getState: () => hookNav?.getState?.() || {},
        getId: () => routeName || 'bridged-screen',
      };
    }, [router, hookNav]);

    const route = useMemo(() => {
      const parsedParams = {};
      if (rawLocalParams) {
        for (const [k, v] of Object.entries(rawLocalParams)) {
          if (typeof v === 'string' && (v.startsWith('{') || v.startsWith('['))) {
            try {
              parsedParams[k] = JSON.parse(v);
            } catch (e) {
              parsedParams[k] = v;
            }
          } else {
            parsedParams[k] = v;
          }
        }
      }

      const cachedParams = getRouteParams(routeName) || {};
      const mergedParams = { ...cachedParams, ...parsedParams };

      return {
        key: routeName || 'route',
        name: routeName || 'route',
        params: mergedParams,
      };
    }, [rawLocalParams]);

    return (
      <NavigationContext.Provider value={navigation}>
        <NavigationRouteContext.Provider value={route}>
          <NavigationContainerRefContext.Provider value={navigation}>
            <ScreenComponent
              {...props}
              navigation={navigation}
              route={route}
            />
          </NavigationContainerRefContext.Provider>
        </NavigationRouteContext.Provider>
      </NavigationContext.Provider>
    );
  };
}

export default withRouteBridge;
