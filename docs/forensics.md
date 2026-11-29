# Forensic Analysis & Root Cause Report

## 1. Executive Summary
- **Project:** FasalRakshak (KisanDost) Mobile Application
- **Platform:** React Native (Expo SDK 58, Expo Go on iOS/Android)
- **Problem Statement:** After automated AI rewrites attempting to convert the application to Expo Router and remove comments, the application experienced severe visual regressions and runtime crashes:
  1. `Uncaught Error: Cannot read property 'navigate' of undefined` in `src/components/common/SidebarDrawer.jsx` (line 82).
  2. Bottom tab bar displaying raw route names (`index`, `weather`, `scan`, `history`, `profile`) with empty circle icons (`ellipse-outline`).
  3. Home screen layout broken: Hero banner image sizing unconstrained, covering the viewport, and tab bar floating over screen content and primary action buttons ("Scan Your Crop").
  4. 35+ core agricultural feature screens became orphaned/unreachable because Expo Router only defined 5 tab placeholder routes in `app/`.

---

## 2. Commit Timeline & History Audit

| Commit SHA | Date | Author | Summary | Files Changed | Impact / Classification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `19691b0` | 2026-11-11 | Dhvanit1212 | Add project scaffold, config, navigation, and trilingual shell | 36 files (+13865) | Foundation commit |
| `c8cdd0c` | 2026-11-11 | Dhvanit1212 | Add farmer auth, Gujarat registry, privacy controls | 11 files (+7979) | Feature commit |
| `04dd950` | 2026-11-11 | Dhvanit1212 | Add AI leaf disease scanner, soil hub, weather | 19 files (+10073) | Feature commit |
| `c131452` | 2026-11-11 | Dhvanit1212 | Add agri store catalog, filters, cart, checkout | 19 files (+7700) | Feature commit |
| `60830e8` | 2026-11-11 | Dhvanit1212 | Add growth-stage crop risk engine, advisory | 9 files (+4179) | Feature commit |
| `4cbae47` | 2026-11-11 | Dhvanit1212 | Add government schemes & input verification | 19 files (+7433) | Feature commit |
| `fa1a896` | 2026-11-11 | Dhvanit1212 | Add live mandi price discovery & calculator | 18 files (+6864) | Feature commit |
| `4bbdc96` | 2026-11-11 | Dhvanit1212 | Add smart storage advisor & logistics | 25 files (+9510) | Feature commit |
| `a419028` | 2026-11-11 | Dhvanit1212 | Add farmer communication consent & templates | 6 files (+2575) | Feature commit |
| `c819c13` | 2026-11-11 | Dhvanit1212 | Add WhatsApp, SMS, and Voice IVR adapters | 5 files (+1883) | Feature commit |
| `a2123ee` | 2026-11-11 | Dhvanit1212 | Add event notification engine & UI | 14 files (+4785) | Feature commit |
| `3963e22` | 2026-11-14 | Dhvanit1212 | Redesign mobile home dashboard with hero banner | 48 files | Working state milestone |
| `e1759ce` | 2026-11-14 | Dhvanit1212 | Enhance home with imagery, story chips, voice AI | 5 files | Working state milestone |
| `da0fb5d` | 2026-11-14 | Dhvanit1212 | Expand spacing & padding across screens | 14 files | Polish commit |
| `dec3cc9` | 2026-11-14 | Dhvanit1212 | Fix modal safe area status bar clash | 13 files | Polish commit |
| `8bfc806` | 2026-11-18 | Dhvanit1212 | Update branding to KisanDost across backend & mobile | 45 files | Branding commit |
| `1d2665b` | 2026-11-23 | Dhvanit1212 | Configure FasalRakshak Android APK with EAS | 4 files | Build config |
| `6015589` | 2026-11-25 | Dhvanit1212 | Fix mobile API URL for office Wi-Fi | 2 files | Config |
| `de62336` | 2026-11-25 | Dhvanit1212 | Fix Profile screen crash & drawer profile header | 3 files | Working fix |
| `3970a7f` | 2026-11-25 | Dhvanit1212 | Remove developer server options & polish UI | 7 files | **LAST VERIFIED GOOD STATE** |
| `2b60cc6` | 2026-11-26 | Dhvanit1212 | Enable dynamic Metro host resolution | 1 file | Config |
| `4fd4d38` | 2026-11-26 | Dhvanit1212 | Add React Native Web support | 17 files | Minor web support |
| **`4c573ce`** | **2026-11-26** | **Dhvanit1212** | **Migrate project structure to Expo Router** | **15 files (+1367/-72)** | **FIRST BAD COMMIT (MASS CHANGE)** |
| `5591c0e` | 2026-11-26 | Dhvanit1212 | Configure layout.tsx, delete App.jsx, delete Claude configs | 11 files | Mass change / Breaking |
| `387c271` | 2026-11-26 | Dhvanit1212 | Clean code comments across mobile application | 85 files (-1869) | Mass file edit |
| `1c57664` | 2026-11-26 | Dhvanit1212 | Clean comments across backend | 69 files (-1336) | Mass file edit |
| `ab82b94` | 2026-11-27 | Dhvanit1212 | Refactor notification source modules | 10 files | Refactor |
| `4f1c3b6` | 2026-11-27 | Dhvanit1212 | Fix unterminated string in WeatherMap | 2 files | Bugfix |
| `4e87117` | 2026-11-29 | Dhvanit1212 | Configure production public backend URL & iOS EAS profile | 6 files | Config |
| `d4dbec1` | 2026-11-29 | Dhvanit1212 | Fix LinkingContext in drawer layout | 6 files | Patch attempt |
| `92fe685` | 2026-11-29 | Dhvanit1212 | Fix drawer layout theme provider | 2 files | Patch attempt |
| `44c0940` | 2026-11-29 | Dhvanit1212 | Remove redundant closeDrawer call | 1 file | Patch attempt |
| `3ca0a76` | 2026-11-29 | Dhvanit1212 | Auto-purge stale tunnel URLs & fix auth navigation | 4 files | Patch attempt |

---

## 3. Identification of the First Bad Commit
- **First Bad Commit:** `4c573ce6cc60bfb185231dcd639f5db4d8f5d366`
- **Date:** Thu Nov 26 14:20:31 2026 +0530
- **Summary:** Migrate project structure to Expo Router with app folder, auth, and drawer layouts.
- **Why it broke the app:**
  1. The app was designed and completely wired using **React Navigation** (`NavigationContainer`, `createNativeStackNavigator`, `createBottomTabNavigator`).
  2. In commit `4c573ce`, an AI introduced an `app/` folder with file-based routing and changed package.json main entry point.
  3. It only ported 5 screens (`index`, `weather`, `scan`, `history`, `profile`) to `app/(drawer)/(tabs)/`, leaving all other 35+ screens (`MarketDashboard`, `StorageLogisticsDashboard`, `NotificationCenter`, `AgriStoreHome`, `CropIntelligence`, `GovernmentSchemes`, etc.) unreachable.
  4. In Expo Router, route files in `app/` do not receive React Navigation's `navigation` prop. `HomeScreen.jsx` expects `({ navigation })`, which became `undefined`.
  5. `HomeScreen` forwarded `navigation={undefined}` to `<SidebarDrawer navigation={undefined} />`.
  6. Line 82 of `SidebarDrawer.jsx` attempted `navigation.navigate(...)`, causing the fatal crash: `Uncaught Error: Cannot read property 'navigate' of undefined`.
  7. Renaming the routes from `'Home'`, `'Weather'`, `'Scan'`, `'History'`, `'Profile'` to `'index'`, `'weather'`, `'scan'`, `'history'`, `'profile'` caused `CustomTabBar.jsx`'s `getTabInfo()` function to fall through to `default`, rendering raw strings and empty circles (`ellipse-outline`).

---

## 4. Remediation Plan
1. **Navigation Restoration:**
   - Unify navigation so `HomeScreen`, `SidebarDrawer`, `CustomTabBar`, and all feature screens have valid, safe navigation access.
   - Guard `SidebarDrawer.jsx` against missing navigation, use `useNavigation()` hook directly inside `SidebarDrawer.jsx`, eliminate arbitrary `setTimeout` delays in favor of clean callback/interaction management, and verify all 13 menu links navigate safely.
   - Add a global `ErrorBoundary` component wrapping the root layout so unexpected errors show a graceful farmer-friendly recovery UI instead of a red screen.
2. **Tab Bar & Visual Fixes:**
   - Update `CustomTabBar.jsx` route mapping to support both canonical React Navigation names (`Home`, `Weather`, `Scan`, `History`, `Profile`) and Expo Router route names (`index`, `weather`, `scan`, `history`, `profile`), ensuring vector icons, active/inactive highlights, and localized titles always render properly.
   - Correct hero image dimensions (constrained height 36-38% viewport, `resizeMode="cover"`, rounded corners).
   - Fix `ScrollView` bottom inset so `paddingBottom` accounts for tab bar height + safe area insets + margin, ensuring "Scan Your Crop" and footer cards are never obscured.
3. **Automated Verification:**
   - Add automated smoke test suite (`jest-expo`, `@testing-library/react-native`) asserting all core screens and drawer navigation items render without throwing.
   - Add `npm run check` pipeline (Type check, lint, expo-doctor, export).
   - Write `docs/navigation.md`, `AI_RULES.md`, and tag `v-working-<date>`.
