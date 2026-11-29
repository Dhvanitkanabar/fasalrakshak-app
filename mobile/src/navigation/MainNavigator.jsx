import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/home/HomeScreen';
import WeatherScreen from '../screens/weather/WeatherScreen';
import ScannerScreen from '../screens/scanner/ScannerScreen';
import HistoryScreen from '../screens/history/HistoryScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import DiseaseResultScreen from '../screens/scanner/DiseaseResultScreen';
import SoilReportScreen from '../screens/soil/SoilReportScreen';
import AgriStoreHomeScreen from '../screens/store/AgriStoreHomeScreen';
import ProductListingScreen from '../screens/store/ProductListingScreen';
import ProductDetailScreen from '../screens/store/ProductDetailScreen';
import CartScreen from '../screens/store/CartScreen';
import WishlistScreen from '../screens/store/WishlistScreen';
import CheckoutScreen from '../screens/store/CheckoutScreen';
import OrderSuccessScreen from '../screens/store/OrderSuccessScreen';
import CommunicationPreferencesScreen from '../screens/profile/CommunicationPreferencesScreen';
import CropIntelligenceScreen from '../screens/crops/CropIntelligenceScreen';
import GovernmentSchemesScreen from '../screens/schemes/GovernmentSchemesScreen';
import SchemeDetailScreen from '../screens/schemes/SchemeDetailScreen';
import SavedSchemesScreen from '../screens/schemes/SavedSchemesScreen';
import InputVerificationScreen from '../screens/inputs/InputVerificationScreen';
import InputResultScreen from '../screens/inputs/InputResultScreen';
import InputComplaintScreen from '../screens/inputs/InputComplaintScreen';
import MarketDashboardScreen from '../screens/market/MarketDashboardScreen';
import CropPriceDiscoveryScreen from '../screens/market/CropPriceDiscoveryScreen';
import NearbyMandiComparisonScreen from '../screens/market/NearbyMandiComparisonScreen';
import PriceTrendsScreen from '../screens/market/PriceTrendsScreen';
import NetReturnCalculatorScreen from '../screens/market/NetReturnCalculatorScreen';
import MandiComparisonResultsScreen from '../screens/market/MandiComparisonResultsScreen';
import MarketWatchlistScreen from '../screens/market/MarketWatchlistScreen';
import StorageLogisticsDashboardScreen from '../screens/storage/StorageLogisticsDashboardScreen';
import HarvestManagementScreen from '../screens/storage/HarvestManagementScreen';
import AddHarvestScreen from '../screens/storage/AddHarvestScreen';
import SmartStorageAdvisorScreen from '../screens/storage/SmartStorageAdvisorScreen';
import StorageFacilityDiscoveryScreen from '../screens/storage/StorageFacilityDiscoveryScreen';
import TransportCostEstimatorScreen from '../screens/storage/TransportCostEstimatorScreen';
import LogisticsComparisonScreen from '../screens/storage/LogisticsComparisonScreen';
import StorageInventoryScreen from '../screens/storage/StorageInventoryScreen';
import ProduceDispatchScreen from '../screens/storage/ProduceDispatchScreen';
import StorageHistoryScreen from '../screens/storage/StorageHistoryScreen';
import NotificationCenterScreen from '../screens/communication/NotificationCenterScreen';
import NotificationDetailsScreen from '../screens/communication/NotificationDetailsScreen';
import CommunicationHistoryScreen from '../screens/communication/CommunicationHistoryScreen';
import VoiceAssistantScreen from '../screens/communication/VoiceAssistantScreen';
import CustomTabBar from '../components/navigation/CustomTabBar';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
      />
      <Tab.Screen
        name="Weather"
        component={WeatherScreen}
      />
      <Tab.Screen
        name="Scan"
        component={ScannerScreen}
        options={{
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
};

export const MainNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
      
      <Stack.Screen
        name="ScannerModal"
        component={ScannerScreen}
        options={{
          animation: 'fade',
        }}
      />
      
      <Stack.Screen
        name="DiseaseResult"
        component={DiseaseResultScreen}
        options={{
          animation: 'slide_from_bottom',
        }}
      />
      
      <Stack.Screen
        name="SoilReport"
        component={SoilReportScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      
      <Stack.Screen
        name="AgriStoreHome"
        component={AgriStoreHomeScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="ProductListing"
        component={ProductListingScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="Cart"
        component={CartScreen}
        options={{
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="OrderSuccess"
        component={OrderSuccessScreen}
        options={{
          animation: 'fade',
        }}
      />
      
      <Stack.Screen
        name="CommunicationPreferences"
        component={CommunicationPreferencesScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      
      <Stack.Screen
        name="CropIntelligence"
        component={CropIntelligenceScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      
      <Stack.Screen
        name="GovernmentSchemes"
        component={GovernmentSchemesScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="SchemeDetail"
        component={SchemeDetailScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="SavedSchemes"
        component={SavedSchemesScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      
      <Stack.Screen
        name="InputVerification"
        component={InputVerificationScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="InputResult"
        component={InputResultScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="InputComplaint"
        component={InputComplaintScreen}
        options={{
          animation: 'slide_from_bottom',
        }}
      />
      
      <Stack.Screen
        name="MarketDashboard"
        component={MarketDashboardScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="CropPriceDiscovery"
        component={CropPriceDiscoveryScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="NearbyMandiComparison"
        component={NearbyMandiComparisonScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="PriceTrends"
        component={PriceTrendsScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="NetReturnCalculator"
        component={NetReturnCalculatorScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="MandiComparisonResults"
        component={MandiComparisonResultsScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="MarketWatchlist"
        component={MarketWatchlistScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      
      <Stack.Screen
        name="StorageLogisticsDashboard"
        component={StorageLogisticsDashboardScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="HarvestManagement"
        component={HarvestManagementScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="AddHarvest"
        component={AddHarvestScreen}
        options={{
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="SmartStorageAdvisor"
        component={SmartStorageAdvisorScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="StorageFacilityDiscovery"
        component={StorageFacilityDiscoveryScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="TransportCostEstimator"
        component={TransportCostEstimatorScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="LogisticsComparison"
        component={LogisticsComparisonScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="StorageInventory"
        component={StorageInventoryScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="ProduceDispatch"
        component={ProduceDispatchScreen}
        options={{
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="StorageHistory"
        component={StorageHistoryScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      
      <Stack.Screen
        name="NotificationCenter"
        component={NotificationCenterScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="NotificationDetails"
        component={NotificationDetailsScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="CommunicationHistory"
        component={CommunicationHistoryScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="VoiceAssistant"
        component={VoiceAssistantScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;
