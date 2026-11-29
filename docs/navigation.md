# FasalRakshak (KisanDost) Navigation Architecture

## 1. System Overview
FasalRakshak uses **Expo Router v58** with an underlying React Navigation structure.
- **Root Layout (`app/_layout.tsx`)**: Global `ErrorBoundary`, `ThemeProvider`, `LanguageProvider`, `AuthProvider`, `StoreProvider`, and root `Stack` managing `(drawer)`, `(auth)`, and modal screens.
- **Drawer Layout (`app/(drawer)/_layout.jsx`)**: Left drawer navigation wrapper around tab screens.
- **Tabs Layout (`app/(drawer)/(tabs)/_layout.jsx`)**: 5 primary bottom tab screens rendered via `CustomTabBar.jsx`:
  1. `index` -> `HomeScreen` (Home / મુખ્ય પાનું / मुख्य पृष्ठ)
  2. `weather` -> `WeatherScreen` (Weather / હવામાન / मौसम)
  3. `scan` -> `ScannerScreen` (AI Crop Doctor / પાક નિદાન / फसल डॉक्टर - central elevated orb)
  4. `history` -> `HistoryScreen` (Scan History / ઇતિહાસ / इतिहास)
  5. `profile` -> `ProfileScreen` (Farmer Profile / પ્રોફાઇલ / प्रोफाइल)

## 2. Route Directory & Bridge Mapping
Every screen in `src/screens` is accessible via Expo Router routes in `app/`:

| Expo Router Route | Screen Component | Source Location | Description |
|---|---|---|---|
| `/(drawer)/(tabs)` | `HomeScreen` | `src/screens/home/HomeScreen.jsx` | Farmer dashboard, weather overview, crop cards |
| `/(drawer)/(tabs)/weather` | `WeatherScreen` | `src/screens/weather/WeatherScreen.jsx` | Hourly/daily forecasts, radar map, humidity |
| `/(drawer)/(tabs)/scan` | `ScannerScreen` | `src/screens/scanner/ScannerScreen.jsx` | Camera viewfinder, crop disease diagnosis |
| `/(drawer)/(tabs)/history` | `HistoryScreen` | `src/screens/history/HistoryScreen.jsx` | Past diagnostic scans with severity & dates |
| `/(drawer)/(tabs)/profile` | `ProfileScreen` | `src/screens/profile/ProfileScreen.jsx` | Farmer profile, land details, language toggle |
| `/MarketDashboard` | `MarketDashboardScreen` | `src/screens/market/MarketDashboardScreen.jsx` | APMC mandi prices, commodity tickers |
| `/CropPriceDiscovery` | `CropPriceDiscoveryScreen` | `src/screens/market/CropPriceDiscoveryScreen.jsx` | Price trends and comparison |
| `/SoilReport` | `SoilReportScreen` | `src/screens/soil/SoilReportScreen.jsx` | Soil test input and fertilizer prescriptions |
| `/CropIntelligence` | `CropIntelligenceScreen` | `src/screens/crops/CropIntelligenceScreen.jsx` | Stage-specific risk advisory |
| `/AgriStoreHome` | `AgriStoreHomeScreen` | `src/screens/store/AgriStoreHomeScreen.jsx` | Certified seeds, bio-fertilizers, pesticides |
| `/GovernmentSchemes`| `GovernmentSchemesScreen` | `src/screens/schemes/GovernmentSchemesScreen.jsx` | PM-KISAN, subsidy portals |
| `/InputVerification`| `InputVerificationScreen` | `src/screens/verification/InputVerificationScreen.jsx` | Certified QR code verification |
| `/StorageLogisticsDashboard` | `StorageLogisticsDashboardScreen` | `src/screens/storage/StorageLogisticsDashboardScreen.jsx` | CIPHET warehouse & logistics |
| `/VoiceAssistant` | `VoiceAssistantScreen` | `src/screens/voice/VoiceAssistantScreen.jsx` | Trilingual voice assistant |
| `/NotificationCenter` | `NotificationCenterScreen` | `src/screens/notifications/NotificationCenterScreen.jsx` | Multi-channel alert logs |

## 3. Resilient Navigation Pattern
To prevent crashes (`Cannot read property 'navigate' of undefined`):
```javascript
import { useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';

// In components:
const router = useRouter();
let hookNav = null;
try { hookNav = useNavigation(); } catch (e) {}
const activeNav = navigation || hookNav;

const tabMap = {
  Home: 'index',
  Weather: 'weather',
  Scan: 'scan',
  History: 'history',
  Profile: 'profile',
};

// Safe tab navigation:
if (tabMap[targetScreen]) {
  activeNav.navigate('(drawer)/(tabs)', { screen: tabMap[targetScreen] });
} else {
  activeNav.navigate(targetScreen, params);
}
```

## 4. Unhandled Actions & Dev Warnings
- Harmless development warning `"The action 'CLOSE_DRAWER' was not handled by any navigator"` is ignored via `LogBox.ignoreLogs` in `app/_layout.tsx`.
- `ErrorBoundary.jsx` catches all unhandled runtime exceptions and presents a farmer-friendly recovery UI with "Try Again" and "Return to Home" buttons.
