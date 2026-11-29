import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import LanguageSelector from '../../components/common/LanguageSelector';
import SidebarDrawer from '../../components/common/SidebarDrawer';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useStore } from '../../contexts/StoreContext';
import { diseaseService } from '../../services/diseaseService';
import { agriService, communicationService } from '../../services/api';

const FARMER_HERO_IMG = require('../../../assets/images/farmer_hero.jpg');
const FARMER_AVATAR_IMG = require('../../../assets/images/farmer_avatar.jpg');
const CROP_LEAF_SCAN_IMG = require('../../../assets/images/crop_leaf_scan.jpg');
const MARKET_CROPS_IMG = require('../../../assets/images/market_crops.jpg');
const SEASONAL_FARM_IMG = require('../../../assets/images/seasonal_farm_guide.jpg');
const SOIL_HEALTH_IMG = require('../../../assets/images/soil_health.jpg');

const HERO_BANNER_HEIGHT = 225;

export const HomeScreen = ({ navigation: propNavigation }) => {
  const router = useRouter();
  const navigation = propNavigation;
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { cartCount } = useStore();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [stats, setStats] = useState({ total: 0, healthy: 0, diseased: 0 });
  const [marketRates, setMarketRates] = useState({ rates: [] });
  const [weather, setWeather] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const computeStats = (scanList) => {
    if (!Array.isArray(scanList)) return { total: 0, healthy: 0, diseased: 0 };
    let healthy = 0;
    let diseased = 0;
    scanList.forEach((scan) => {
      const isHealthy =
        scan.healthStatus?.toLowerCase() === 'healthy' ||
        scan.diseaseName?.toLowerCase().includes('healthy') ||
        scan.disease?.toLowerCase().includes('healthy');
      if (isHealthy) healthy++;
      else diseased++;
    });
    return { total: scanList.length, healthy, diseased };
  };

  const loadDashboardData = useCallback(async () => {
    const [scansResult, marketResult, weatherResult, notifResult] = await Promise.allSettled([
      diseaseService.getScanHistory(),
      agriService.getMarketRates(),
      agriService.getWeather(user?.lat, user?.lon),
      communicationService.getNotifications({ limit: 1 }),
    ]);

    if (scansResult.status === 'fulfilled' && Array.isArray(scansResult.value)) {
      setStats(computeStats(scansResult.value));
    }

    if (marketResult.status === 'fulfilled' && marketResult.value?.rates) {
      setMarketRates({
        rates: Array.isArray(marketResult.value.rates) ? marketResult.value.rates : [],
      });
    }

    if (weatherResult.status === 'fulfilled' && weatherResult.value?.weather) {
      setWeather(weatherResult.value.weather);
    }

    if (notifResult.status === 'fulfilled' && typeof notifResult.value?.unreadCount === 'number') {
      setUnreadNotifications(notifResult.value.unreadCount);
    }

    setIsRefreshing(false);
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadDashboardData();
  };

  const farmerName = user?.name ? user.name.split(' ')[0] : t('kisanFriend');
  const locationLabel = user?.village
    ? `${user.village}${user.district ? `, ${user.district}` : ''}`
    : 'Gujarat, India';

  const currentWeather = weather?.current;
  const isRainLikely = (currentWeather?.precipitation || 0) > 0 || (currentWeather?.weather_code || 0) >= 51;
  const isWindy = (currentWeather?.wind_speed_10m || 0) > 18;
  const isSprayFavorable = !isRainLikely && !isWindy;

  const handleNav = (routeName, params) => {
    if (!routeName) return;
    try {
      if (navigation && typeof navigation.navigate === 'function') {
        navigation.navigate(routeName, params);
      } else if (router) {
        const tabMap = {
          Scan: '/(drawer)/(tabs)/scan',
          Weather: '/(drawer)/(tabs)/weather',
          History: '/(drawer)/(tabs)/history',
          Profile: '/(drawer)/(tabs)/profile',
          Home: '/(drawer)/(tabs)',
        };
        if (tabMap[routeName]) {
          router.navigate(tabMap[routeName]);
        } else {
          const target = '/' + routeName.replace(/^\//, '');
          if (params) router.push({ pathname: target, params });
          else router.push(target);
        }
      }
    } catch (e) {
      console.warn('Navigation error in HomeScreen:', e);
    }
  };

  const quickActions = [
    {
      id: 'scan',
      title: language === 'gu' ? 'પાક સ્કેન' : language === 'hi' ? 'फसल स्कैन' : 'Scan Crop',
      icon: 'camera',
      color: '#16A34A',
      bgColor: '#DCFCE7',
      route: 'Scan',
    },
    {
      id: 'voice',
      title: language === 'gu' ? 'કિસાન વોઈસ' : language === 'hi' ? 'किसान वॉयस' : 'Voice AI',
      icon: 'mic',
      color: '#7C3AED',
      bgColor: '#EDE9FE',
      route: 'VoiceAssistant',
    },
    {
      id: 'soil',
      title: language === 'gu' ? 'જમીન લેબ' : language === 'hi' ? 'मृदा लैब' : 'Soil Lab',
      icon: 'flask',
      color: '#059669',
      bgColor: '#D1FAE5',
      route: 'SoilReport',
    },
    {
      id: 'schemes',
      title: language === 'gu' ? 'યોજનાઓ' : language === 'hi' ? 'योजनाएं' : 'Schemes',
      icon: 'business',
      color: '#D97706',
      bgColor: '#FEF3C7',
      route: 'GovernmentSchemes',
    },
    {
      id: 'store',
      title: language === 'gu' ? 'કિસાન સ્ટોર' : language === 'hi' ? 'किसान स्टोर' : 'AgriStore',
      icon: 'cart',
      color: '#0284C7',
      bgColor: '#E0F2FE',
      route: 'AgriStoreHome',
    },
    {
      id: 'market',
      title: language === 'gu' ? 'મંડી ભાવ' : language === 'hi' ? 'मंडी भाव' : 'Mandi Bhav',
      icon: 'trending-up',
      color: '#15803D',
      bgColor: '#DCFCE7',
      route: 'MarketDashboard',
    },
    {
      id: 'storage',
      title: language === 'gu' ? 'કોલ્ડ સ્ટોરેજ' : language === 'hi' ? 'कोल्ड स्टोरेज' : 'Storage',
      icon: 'cube',
      color: '#9333EA',
      bgColor: '#F3E8FF',
      route: 'StorageLogisticsDashboard',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      
      <SidebarDrawer
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        navigation={navigation}
        unreadNotifications={unreadNotifications}
        cartCount={cartCount}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        
        <View style={styles.topBar}>
          
          <TouchableOpacity
            style={styles.hamburgerBtn}
            onPress={() => setIsSidebarOpen(true)}
            activeOpacity={0.7}
            accessibilityLabel="Open All Services Menu"
          >
            <Ionicons name="menu" size={22} color="#166534" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.farmerProfileBlock}
            onPress={() => handleNav('Profile')}
            activeOpacity={0.8}
            accessibilityLabel="Farmer Profile"
          >
            <View style={styles.avatarWrapper}>
              <Image
                source={FARMER_AVATAR_IMG}
                style={styles.avatarImage}
                resizeMode="cover"
              />
              <View style={styles.avatarBadgeDot} />
            </View>

            <View style={styles.greetingTextGroup}>
              <Text style={styles.greetingTitle} numberOfLines={1}>
                {t('greetingNamaste')}, {farmerName} 👋
              </Text>
              <Text style={styles.locationSubtitle} numberOfLines={1}>
                📍 {locationLabel}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.topActions}>
            <LanguageSelector style={styles.languagePill} />

            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => handleNav('NotificationCenter')}
              activeOpacity={0.7}
              accessibilityLabel="Notifications"
            >
              <Ionicons name="notifications-outline" size={18} color="#334155" />
              {unreadNotifications > 0 && <View style={styles.notificationDot} />}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.heroBannerOuter}>
          <View style={styles.heroBackground}>
            <Image
              source={FARMER_HERO_IMG}
              style={[StyleSheet.absoluteFillObject, styles.heroImageStyle]}
              resizeMode="cover"
            />
            <View style={styles.heroDarkOverlay}>
              
              <View style={styles.heroTopBadgesRow}>
                <View style={styles.heroBadgePill}>
                  <Ionicons name="sparkles" size={12} color="#86EFAC" />
                  <Text style={styles.heroBadgeText}>AI Fasal Suraksha • Gujarat</Text>
                </View>
                <View style={styles.heroLiveStatusPill}>
                  <View style={styles.liveGreenPillDot} />
                  <Text style={styles.heroLiveStatusText}>Live AI</Text>
                </View>
              </View>

              <Text style={styles.heroMainTitle} numberOfLines={1}>
                {t('cropScannerCtaTitle')}
              </Text>
              <Text style={styles.heroDescription} numberOfLines={2}>
                {language === 'gu'
                  ? 'રોગગ્રસ્ત પાંદડાનો ફોટો પાડો અને તુરંત દેશી તથા દવા ઉપચાર સલાહ મેળવો.'
                  : language === 'hi'
                  ? 'संक्रमિત पत्ती की फोटो लें और तुरंत सटीक उपचार सलाह पाएं।'
                  : 'Photograph any diseased leaf for instant AI diagnosis and remedy.'}
              </Text>

              <TouchableOpacity
                style={styles.heroScanButton}
                onPress={() => handleNav('Scan')}
                activeOpacity={0.88}
              >
                <Ionicons name="camera" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.heroScanButtonText}>{t('scanYourCropBtn')}</Text>
                <Ionicons name="arrow-forward" size={15} color="#FFFFFF" style={{ marginLeft: 8 }} />
              </TouchableOpacity>

              <View style={styles.heroStatsRow}>
                <View style={styles.heroStatItem}>
                  <Text style={styles.heroStatNum}>{stats.total}</Text>
                  <Text style={styles.heroStatLbl} numberOfLines={1}>{t('statTotalScans') || 'Scans'}</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStatItem}>
                  <Text style={[styles.heroStatNum, { color: '#86EFAC' }]}>{stats.healthy}</Text>
                  <Text style={styles.heroStatLbl} numberOfLines={1}>{t('statHealthy') || 'Healthy'}</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStatItem}>
                  <Text style={[styles.heroStatNum, { color: '#FCA5A5' }]}>{stats.diseased}</Text>
                  <Text style={styles.heroStatLbl} numberOfLines={1}>{t('statDiseased') || 'Diseased'}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.storyChipsSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.storyChipsScroll}
          >
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.storyChipItem}
                onPress={() => handleNav(action.route)}
                activeOpacity={0.75}
              >
                <View style={[styles.storyChipCircle, { backgroundColor: action.bgColor }]}>
                  <Ionicons name={action.icon} size={20} color={action.color} />
                </View>
                <Text style={styles.storyChipLabel} numberOfLines={1}>
                  {action.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <TouchableOpacity
          style={styles.voiceBanner}
          onPress={() => handleNav('VoiceAssistant')}
          activeOpacity={0.85}
        >
          <View style={styles.voiceMicOuterCircle}>
            <View style={styles.voiceMicInnerCircle}>
              <Ionicons name="mic" size={22} color="#FFFFFF" />
            </View>
          </View>
          <View style={styles.voiceContent}>
            <View style={styles.voiceHeaderRow}>
              <Text style={styles.voiceTitle} numberOfLines={1}>
                {language === 'gu'
                  ? 'કિસાન વોઈસ સહાયક'
                  : language === 'hi'
                  ? 'किसान वॉयस असिस्टेंट'
                  : 'Kisan Voice Assistant'}
              </Text>
              <View style={styles.voiceBadgePill}>
                <Text style={styles.voiceBadgeText}>Guj / Hin</Text>
              </View>
            </View>
            <Text style={styles.voiceSubtitle} numberOfLines={1}>
              {language === 'gu'
                ? 'બોલીને હવામાન, રોગ કે મંડી ભાવ પૂછો 🎙️'
                : language === 'hi'
                ? 'बोलकर मौसम, रोग या मंडी भाव पूछें 🎙️'
                : 'Speak in your voice for instant farm advice 🎙️'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#7C3AED" />
        </TouchableOpacity>

        <Card style={styles.weatherCard}>
          <TouchableOpacity
            onPress={() => handleNav('Weather')}
            activeOpacity={0.75}
          >
            <View style={styles.cardHeader}>
              <View style={styles.cardHeaderLeft}>
                <View style={styles.weatherIconCircle}>
                  <Ionicons name="partly-sunny" size={18} color="#0284C7" />
                </View>
                <View style={styles.cardHeaderTitleBox}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{t('weatherTitle')}</Text>
                  <Text style={styles.cardSubTitle} numberOfLines={1}>
                    {locationLabel}
                  </Text>
                </View>
              </View>
              {currentWeather && (
                <View style={styles.tempBadge}>
                  <Text style={styles.tempText}>
                    {Math.round(currentWeather.temperature_2m)}°C
                  </Text>
                </View>
              )}
            </View>

            {currentWeather ? (
              <View style={styles.weatherBody}>
                
                <View
                  style={[
                    styles.sprayPill,
                    isSprayFavorable ? styles.sprayGood : styles.sprayBad,
                  ]}
                >
                  <Ionicons
                    name={isSprayFavorable ? 'checkmark-circle' : 'alert-circle'}
                    size={16}
                    color={isSprayFavorable ? '#15803D' : '#B45309'}
                  />
                  <Text
                    style={[
                      styles.sprayText,
                      { color: isSprayFavorable ? '#15803D' : '#B45309' },
                    ]}
                    numberOfLines={1}
                  >
                    {isSprayFavorable ? t('sprayWindowGood') : t('sprayWindowBad')}
                  </Text>
                </View>

                <View style={styles.weatherMetricsRow}>
                  <View style={styles.weatherMetricBox}>
                    <Text style={styles.metricEmoji}>💧</Text>
                    <Text style={styles.metricVal}>
                      {currentWeather.relative_humidity_2m}%
                    </Text>
                    <Text style={styles.metricLbl}>{t('humidity')}</Text>
                  </View>
                  <View style={styles.weatherMetricBox}>
                    <Text style={styles.metricEmoji}>💨</Text>
                    <Text style={styles.metricVal}>
                      {Math.round(currentWeather.wind_speed_10m || 0)} km/h
                    </Text>
                    <Text style={styles.metricLbl}>{t('wind')}</Text>
                  </View>
                  <View style={styles.weatherMetricBox}>
                    <Text style={styles.metricEmoji}>🌧️</Text>
                    <Text style={styles.metricVal}>
                      {isRainLikely ? 'High' : 'Low'}
                    </Text>
                    <Text style={styles.metricLbl}>Rain Risk</Text>
                  </View>
                </View>
              </View>
            ) : (
              <Text style={styles.cardHint} numberOfLines={1}>
                {language === 'gu'
                  ? '૭ દિવસનું સ્થાનિક હવામાન અને વરસાદ સલાહ જુઓ →'
                  : language === 'hi'
                  ? '7 दिनों का मौसम व छिड़काव परामर्श देखें →'
                  : 'Tap to view 7-day forecast & spray advisories →'}
              </Text>
            )}
          </TouchableOpacity>
        </Card>

        <Card style={styles.mandiCard}>
          <TouchableOpacity
            onPress={() => handleNav('MarketDashboard')}
            activeOpacity={0.8}
          >
            <View style={styles.mandiCardHeader}>
              <View style={styles.mandiHeaderLeft}>
                <View style={styles.mandiIconCircle}>
                  <Ionicons name="trending-up" size={18} color="#15803D" />
                </View>
                <View style={styles.mandiTitleCol}>
                  <Text style={styles.mandiMainTitle} numberOfLines={1}>
                    {t('mandiBhavTitle')}
                  </Text>
                  <Text style={styles.mandiSubTitle} numberOfLines={1}>
                    {language === 'gu'
                      ? 'ગુજરાત APMC જીવંત બજાર ભાવો'
                      : language === 'hi'
                      ? 'गुजरात APMC लाइव मंडी भाव'
                      : 'Gujarat APMC Live Rates'}
                  </Text>
                </View>
              </View>
              <View style={styles.agmarknetPill}>
                <View style={styles.liveGreenPillDot} />
                <Text style={styles.agmarknetPillText}>Agmarknet Live</Text>
              </View>
            </View>

            <View style={styles.mandiPricesWrapper}>
              {marketRates.rates && marketRates.rates.length > 0 ? (
                marketRates.rates.slice(0, 3).map((item, idx) => (
                  <View key={String(idx)} style={styles.mandiPriceRow}>
                    <View style={styles.mandiCropInfo}>
                      <Text style={styles.mandiCropName} numberOfLines={1}>
                        {item.commodity || item.crop}
                      </Text>
                      <Text style={styles.mandiMarketName} numberOfLines={1}>
                        {item.market || item.district || 'Gujarat APMC'}
                      </Text>
                    </View>
                    <View style={styles.mandiPriceBadge}>
                      <Text style={styles.mandiPriceVal}>
                        ₹{item.price || item.modalPrice || '—'}
                      </Text>
                      <Text style={styles.mandiPriceUnit}>/ qtl</Text>
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.mandiFallbackRows}>
                  <View style={styles.mandiPriceRow}>
                    <View style={styles.mandiCropInfo}>
                      <Text style={styles.mandiCropName}>Wheat (ઘઉં / गेहूं)</Text>
                      <Text style={styles.mandiMarketName}>Anand APMC</Text>
                    </View>
                    <View style={styles.mandiPriceBadge}>
                      <Text style={styles.mandiPriceVal}>₹2,480</Text>
                      <Text style={styles.mandiPriceUnit}>/ qtl</Text>
                    </View>
                  </View>
                  <View style={styles.mandiPriceRow}>
                    <View style={styles.mandiCropInfo}>
                      <Text style={styles.mandiCropName}>Cotton (કપાસ / कपास)</Text>
                      <Text style={styles.mandiMarketName}>Rajkot APMC</Text>
                    </View>
                    <View style={styles.mandiPriceBadge}>
                      <Text style={styles.mandiPriceVal}>₹7,250</Text>
                      <Text style={styles.mandiPriceUnit}>/ qtl</Text>
                    </View>
                  </View>
                </View>
              )}

              <View style={styles.mandiFooterRow}>
                <Text style={styles.mandiFooterLink}>
                  {language === 'gu'
                    ? 'બધા ૨૬+ ગુજરાત APMC બજાર ભાવો તપાસો →'
                    : language === 'hi'
                    ? 'सभी 26+ गुजरात APMC मंडी भाव देखें →'
                    : 'Compare all 26+ Gujarat Mandis →'}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </Card>

        <TouchableOpacity
          style={styles.guideCard}
          onPress={() => handleNav('CropIntelligence')}
          activeOpacity={0.85}
        >
          <View style={styles.guideImageWrapper}>
            <Image
              source={SEASONAL_FARM_IMG}
              style={styles.guideImage}
              resizeMode="cover"
            />
            <View style={styles.guideImageOverlay} />
            <View style={styles.guideBadge}>
              <Text style={styles.guideBadgeText}>
                {language === 'gu' ? '🌾 રવી પાક સલાહ' : language === 'hi' ? '🌾 रबी फसल सलाह' : '🌾 Rabi Season Guide'}
              </Text>
            </View>
          </View>
          <View style={styles.guideBody}>
            <Text style={styles.guideTitle} numberOfLines={1}>
              {language === 'gu'
                ? 'ઘઉં અને જીરુમાં રોગ નિયંત્રણ અને પિયત વ્યવસ્થા'
                : language === 'hi'
                ? 'गेहूं व जीरे में रोग नियंत्रण और सिंचाई प्रबंधन'
                : 'Wheat & Cumin Irrigation & Rust Prevention'}
            </Text>
            <Text style={styles.guideDesc} numberOfLines={2}>
              {language === 'gu'
                ? 'ઠંડીની ઋતુમાં પાકના પાંદડા ઉપર ગેરૂ અને કાળી ફૂગથી બચવા સમયસર સલ્ફર અને પિયત આપો.'
                : language === 'hi'
                ? 'ठंड के मौसम में गेरूआ और काली फफूंद से बचाव के लिए समय पर सल्फर व संतुलित सिंचाई करें।'
                : 'Protect winter crops from fungal rust with timely sulfur dosage and drip irrigation scheduling.'}
            </Text>
            <View style={styles.guideActionRow}>
              <Text style={styles.guideActionText}>
                {language === 'gu' ? 'વિગતવાર સલાહ વાંચો →' : language === 'hi' ? 'विस्तृत सलाह पढ़ें →' : 'Read Full Guide →'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.soilCard}
          onPress={() => handleNav('SoilReport')}
          activeOpacity={0.85}
        >
          <View style={styles.soilRow}>
            <Image
              source={SOIL_HEALTH_IMG}
              style={styles.soilThumbnail}
              resizeMode="cover"
            />
            <View style={styles.soilContent}>
              <View style={styles.soilTagRow}>
                <Text style={styles.soilBadge}>
                  {language === 'gu' ? 'જમીન લેબ' : language === 'hi' ? 'मृदा लैब' : 'Soil Lab'}
                </Text>
                <Text style={styles.soilSubTag}>NPK Balance</Text>
              </View>
              <Text style={styles.soilTitle} numberOfLines={1}>
                {language === 'gu' ? 'જમીન ચકાસણી અને ખાતર સલાહ' : language === 'hi' ? 'मृदा परीक्षण व खाद सलाह' : 'Soil Fertility & Fertilizer'}
              </Text>
              <Text style={styles.soilDesc} numberOfLines={1}>
                {language === 'gu' ? 'લેબ રિપોર્ટ અપલોડ કરી સચોટ ડોઝ જાણો' : language === 'hi' ? 'सटीक उर्वरक मात्रा की गणना करें' : 'Upload soil card for custom fertilizer dosage'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#059669" />
          </View>
        </TouchableOpacity>

        <View style={styles.advisoryCard}>
          <View style={styles.advisoryHeader}>
            <Ionicons name="bulb-outline" size={17} color="#166534" />
            <Text style={styles.advisoryTitle}>
              {t('dailyTipTitle') || 'Daily Kisan Advisory'}
            </Text>
          </View>
          <Text style={styles.advisoryBody}>
            {language === 'gu'
              ? 'સવારના સમયે પાંદડાની નીચેની સપાટીનું નિરીક્ષણ કરો. તડકો વધે તે પહેલાં ફૂગ કે કીટકના શરૂઆતના લક્ષણો સરળતાથી ઓળખી શકાય છે.'
              : language === 'hi'
              ? 'सुबह के समय पत्तियों की निचली सतह का निरीक्षण करें। धूप तेज होने से पहले फफूंद या कीट के शुरुआती लक्षण आसानी से पहचाने जा सकते हैं।'
              : 'Inspect the lower surface of crop leaves early in the morning before high heat sets in to catch early fungal spores and water-soaked lesions.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 150, 
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 4,
    width: '100%',
  },
  hamburgerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    marginRight: 10,
    flexShrink: 0,
    ...SHADOWS.subtle,
  },
  farmerProfileBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
    marginRight: 8,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 10,
    flexShrink: 0,
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#16A34A',
  },
  avatarBadgeDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: '#22C55E',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  greetingTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  greetingTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  locationSubtitle: {
    fontSize: 11.5,
    color: '#047857',
    marginTop: 2,
    fontWeight: '600',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  languagePill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: '#DCFCE7',
    backgroundColor: '#FFFFFF',
    ...SHADOWS.subtle,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    position: 'relative',
    flexShrink: 0,
    ...SHADOWS.subtle,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#DC2626',
  },

  heroBannerOuter: {
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    width: '100%',
    ...SHADOWS.card,
  },
  heroBackground: {
    width: '100%',
    height: HERO_BANNER_HEIGHT,
    position: 'relative',
    overflow: 'hidden',
  },
  heroImageStyle: {
    borderRadius: 18,
    width: '100%',
    height: '100%',
  },
  heroDarkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 26, 14, 0.78)',
    padding: 14,
    justifyContent: 'space-between',
  },
  heroTopBadgesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    width: '100%',
  },
  heroBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 12,
    gap: 5,
    flexShrink: 1,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#86EFAC',
  },
  heroLiveStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
    flexShrink: 0,
  },
  liveGreenPillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ADE80',
  },
  heroLiveStatusText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#4ADE80',
  },
  heroMainTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.1,
    marginTop: 2,
    marginBottom: 3,
  },
  heroDescription: {
    fontSize: 11.5,
    color: '#E2E8F0',
    lineHeight: 16,
    marginBottom: 10,
  },
  heroScanButton: {
    backgroundColor: '#16A34A',
    borderRadius: 12,
    height: 42,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#4ADE80',
    marginBottom: 8,
    ...SHADOWS.button,
  },
  heroScanButtonText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.18)',
    width: '100%',
  },
  heroStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  heroStatNum: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroStatLbl: {
    fontSize: 11,
    fontWeight: '600',
    color: '#D1FAE5',
    marginTop: 2,
    textAlign: 'center',
  },
  heroStatDivider: {
    width: 1,
    height: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },

  storyChipsSection: {
    marginBottom: 20,
    marginHorizontal: -16, 
  },
  storyChipsScroll: {
    paddingHorizontal: 16,
    gap: 14,
  },
  storyChipItem: {
    alignItems: 'center',
    width: 66,
  },
  storyChipCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    ...SHADOWS.subtle,
  },
  storyChipLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginTop: 5,
    textAlign: 'center',
  },

  voiceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF5FF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1.2,
    borderColor: '#E9D5FF',
    ...SHADOWS.subtle,
  },
  voiceMicOuterCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    flexShrink: 0,
  },
  voiceMicInnerCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceContent: {
    flex: 1,
    minWidth: 0,
    paddingRight: 6,
  },
  voiceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  voiceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#581C87',
  },
  voiceBadgePill: {
    backgroundColor: '#DDD6FE',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  voiceBadgeText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#6B21A8',
  },
  voiceSubtitle: {
    fontSize: 11.5,
    color: '#6B21A8',
    marginTop: 2,
    fontWeight: '500',
  },

  weatherCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0F2FE',
    width: '100%',
    ...SHADOWS.subtle,
  },
  weatherIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    gap: 10,
    marginBottom: 4,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  cardHeaderTitleBox: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  cardSubTitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  tempBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    flexShrink: 0,
  },
  tempText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0369A1',
  },
  weatherBody: {
    marginTop: 10,
  },
  sprayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 8,
    width: '100%',
    marginVertical: 4,
  },
  sprayGood: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  sprayBad: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  sprayText: {
    fontSize: 11.5,
    fontWeight: '700',
    flex: 1,
    minWidth: 0,
  },
  weatherMetricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    justifyContent: 'space-between',
  },
  weatherMetricBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  metricEmoji: {
    fontSize: 14,
  },
  metricVal: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  metricLbl: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  cardHint: {
    fontSize: 12,
    color: '#0284C7',
    fontWeight: '600',
    marginTop: 10,
  },

  mandiCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    padding: 0, 
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#DCFCE7',
    width: '100%',
    ...SHADOWS.subtle,
  },
  mandiCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: '#F0FDF4',
    borderBottomWidth: 1,
    borderBottomColor: '#DCFCE7',
  },
  mandiHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    marginRight: 10,
  },
  mandiIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  mandiTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  mandiMainTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#14532D',
  },
  mandiSubTitle: {
    fontSize: 11,
    color: '#15803D',
    marginTop: 1,
  },
  agmarknetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#86EFAC',
    gap: 5,
  },
  agmarknetPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#15803D',
  },
  mandiPricesWrapper: {
    padding: 16,
  },
  mandiPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  mandiCropInfo: {
    flex: 1,
    minWidth: 0,
    marginRight: 10,
  },
  mandiCropName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  mandiMarketName: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  mandiPriceBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  mandiPriceVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#15803D',
  },
  mandiPriceUnit: {
    fontSize: 10.5,
    color: '#64748B',
    marginLeft: 2,
    fontWeight: '500',
  },
  mandiFallbackRows: {
    width: '100%',
  },
  mandiFooterRow: {
    marginTop: 12,
    alignItems: 'center',
  },
  mandiFooterLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
  },

  guideCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    width: '100%',
    ...SHADOWS.subtle,
  },
  guideImageWrapper: {
    height: 120,
    width: '100%',
    position: 'relative',
    backgroundColor: '#0F172A',
    overflow: 'hidden',
  },
  guideImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  guideImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.22)',
  },
  guideBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
    zIndex: 2,
  },
  guideBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  guideBody: {
    padding: 16,
  },
  guideTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 5,
  },
  guideDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginTop: 2,
    marginBottom: 6,
  },
  guideActionRow: {
    marginTop: 8,
    alignItems: 'flex-start',
  },
  guideActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
  },

  soilCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    width: '100%',
    ...SHADOWS.subtle,
  },
  soilRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  soilThumbnail: {
    width: 62,
    height: 62,
    borderRadius: 12,
    marginRight: 12,
    flexShrink: 0,
  },
  soilContent: {
    flex: 1,
    minWidth: 0,
    paddingRight: 6,
  },
  soilTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  soilBadge: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#15803D',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  soilSubTag: {
    fontSize: 10.5,
    color: '#047857',
    fontWeight: '600',
  },
  soilTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  soilDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },

  advisoryCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 16,
    padding: 16,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    width: '100%',
  },
  advisoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  advisoryTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#166534',
  },
  advisoryBody: {
    fontSize: 11.5,
    color: '#1F2937',
    lineHeight: 18,
  },
});

export default HomeScreen;
