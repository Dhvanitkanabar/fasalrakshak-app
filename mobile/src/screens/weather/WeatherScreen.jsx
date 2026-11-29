import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import WeatherMap from '../../components/weather/WeatherMap';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { agriService } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const WeatherScreen = ({ navigation: propNavigation }) => {
  const router = useRouter();
  const navigation = propNavigation;
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [coords, setCoords] = useState({
    latitude: 22.5525,
    longitude: 72.9552,
  });
  const [locationName, setLocationName] = useState('Gujarat, India');
  const [isUsingGps, setIsUsingGps] = useState(false);
  const [permissionNotice, setPermissionNotice] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef(null);

  const [weather, setWeather] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function initDefaultLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });

          if (isMounted && location && location.coords) {
            const { latitude, longitude } = location.coords;
            setCoords({ latitude, longitude });
            setIsUsingGps(true);
            setPermissionNotice('');

            try {
              const geocoded = await Location.reverseGeocodeAsync({ latitude, longitude });
              if (geocoded && geocoded.length > 0) {
                const place = geocoded[0];
                const label = `${place.city || place.district || place.subregion || place.name || 'Current Location'}, ${place.region || 'India'}`;
                setLocationName(label);
              }
            } catch {
              setLocationName('GPS Location');
            }
          }
        } else {
          
          if (isMounted) {
            setIsUsingGps(false);
            setPermissionNotice('GPS permission denied. Using your registered farm location.');
            if (user?.village) {
              setLocationName(`${user.village}${user.district ? `, ${user.district}` : ''}`);
            }
          }
        }
      } catch (err) {
        if (isMounted) {
          setIsUsingGps(false);
          setPermissionNotice('GPS unavailable. Using farm location.');
        }
      }
    }

    initDefaultLocation();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const fetchWeather = useCallback(async (lat, lon) => {
    try {
      setError('');
      const data = await agriService.getWeather(lat, lon);
      if (data && data.success && data.weather) {
        setWeather(data.weather);
      } else {
        setWeather(null);
      }
    } catch (err) {
      console.warn('Weather fetch error:', err.message);
      setError('Could not fetch latest weather. Pull down to refresh.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather(coords.latitude, coords.longitude);
  }, [coords, fetchWeather]);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchWeather(coords.latitude, coords.longitude);
  };

  const handleSearchChange = (text) => {
    setSearchQuery(text);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (text.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const results = await agriService.searchLocations(text);
        setSearchResults(results);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 450);
  };

  const handleSelectSearchResult = (loc) => {
    const lat = Number(loc.latitude);
    const lon = Number(loc.longitude);
    const label = `${loc.name}${loc.admin1 ? `, ${loc.admin1}` : ''}`;

    setCoords({ latitude: lat, longitude: lon });
    setLocationName(label);
    setIsUsingGps(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleResetToGps = async () => {
    try {
      setIsLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (loc && loc.coords) {
          setCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
          setIsUsingGps(true);
          try {
            const geocoded = await Location.reverseGeocodeAsync({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            });
            if (geocoded && geocoded.length > 0) {
              const place = geocoded[0];
              setLocationName(`${place.city || place.district || 'Current Location'}, ${place.region || 'India'}`);
            }
          } catch {
            setLocationName('GPS Location');
          }
        }
      }
    } catch {
      
    } finally {
      setIsLoading(false);
    }
  };

  const handleMapLocationSelect = (lat, lon) => {
    setCoords({ latitude: lat, longitude: lon });
    setLocationName(`Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}`);
    setIsUsingGps(false);
  };

  const current = weather?.current;
  const hourly = weather?.hourly;
  const daily = weather?.daily;

  const temp = current?.temperature_2m || 0;
  const humidity = current?.relative_humidity_2m || 0;
  const windSpeed = current?.wind_speed_10m || 0;
  const rainLikely = (current?.precipitation || 0) > 0 || (current?.weather_code || 0) >= 51;

  const isSprayFavorable = !rainLikely && windSpeed <= 18;

  const isHighWind = windSpeed > 20;

  const isIrrigationNeeded = humidity < 45 && !rainLikely;

  const getWeatherCondition = (code) => {
    if (code === 0) return { label: 'Clear Sky', icon: 'sunny', color: '#D97706' };
    if (code >= 1 && code <= 3) return { label: 'Partly Cloudy', icon: 'partly-sunny', color: '#0284C7' };
    if (code >= 45 && code <= 48) return { label: 'Foggy Mist', icon: 'cloud', color: '#64748B' };
    if (code >= 51 && code <= 67) return { label: 'Rain Showers', icon: 'rainy', color: '#2563EB' };
    if (code >= 80 && code <= 82) return { label: 'Heavy Rain', icon: 'thunderstorm', color: '#7C3AED' };
    if (code >= 95) return { label: 'Thunderstorm', icon: 'flash', color: '#DC2626' };
    return { label: 'Fair Conditions', icon: 'partly-sunny', color: '#059669' };
  };

  const condition = getWeatherCondition(current?.weather_code || 0);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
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
        
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('weatherCenterTitle')}</Text>
          <Text style={styles.headerSubtitleHindi}>मौसम और छिड़काव परामर्श</Text>

          <View style={styles.locationRow}>
            <View style={styles.locationPill}>
              <Ionicons
                name={isUsingGps ? 'navigate' : 'location'}
                size={14}
                color={isUsingGps ? '#2563EB' : COLORS.primary}
              />
              <Text style={styles.locationText} numberOfLines={1}>
                {locationName}
              </Text>
            </View>

            {!isUsingGps && (
              <TouchableOpacity
                style={styles.gpsResetBtn}
                onPress={handleResetToGps}
                activeOpacity={0.7}
              >
                <Ionicons name="navigate-outline" size={13} color="#2563EB" />
                <Text style={styles.gpsResetText}>Use Phone GPS</Text>
              </TouchableOpacity>
            )}
          </View>

          {permissionNotice ? (
            <View style={styles.permissionNoticeBanner}>
              <Ionicons name="information-circle" size={15} color="#D97706" />
              <Text style={styles.permissionNoticeText}>{permissionNotice}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={COLORS.secondaryText} />
            <TextInput
              style={styles.searchInput}
              placeholder={t('searchLocationPlaceholder')}
              placeholderTextColor={COLORS.secondaryText}
              value={searchQuery}
              onChangeText={handleSearchChange}
              autoCorrect={false}
            />
            {isSearching ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : searchQuery.length > 0 ? (
              <TouchableOpacity onPress={() => handleSearchChange('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.secondaryText} />
              </TouchableOpacity>
            ) : null}
          </View>

          {searchResults.length > 0 && (
            <View style={styles.searchResultsBox}>
              {searchResults.map((loc) => (
                <TouchableOpacity
                  key={loc.id}
                  style={styles.searchResultItem}
                  onPress={() => handleSelectSearchResult(loc)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="location-outline" size={16} color={COLORS.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.resultItemTitle}>{loc.name}</Text>
                    <Text style={styles.resultItemSubtitle}>
                      {[loc.admin2, loc.admin1, loc.country].filter(Boolean).join(', ')}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {isLoading && !weather ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Fetching hyperlocal forecast from Open-Meteo...</Text>
          </View>
        ) : error && !weather ? (
          <Card style={styles.errorCard}>
            <Ionicons name="cloud-offline-outline" size={44} color={COLORS.error} />
            <Text style={styles.errorTitle}>Weather Server Temporarily Unavailable</Text>
            <Text style={styles.errorDesc}>{error}</Text>
            <Button
              title={t('retry')}
              onPress={() => fetchWeather(coords.latitude, coords.longitude)}
              variant="outline"
              style={{ marginTop: 12 }}
            />
          </Card>
        ) : (
          <>
            
            <Card style={styles.currentCard}>
              <View style={styles.currentTopRow}>
                <View>
                  <Text style={styles.currentTemp}>
                    {current ? Math.round(current.temperature_2m) : '--'}°C
                  </Text>
                  <Text style={styles.currentCondition}>{condition.label}</Text>
                  {current?.apparent_temperature !== undefined && (
                    <Text style={styles.feelsLikeText}>
                      {t('feelsLike')} {Math.round(current.apparent_temperature)}°C
                    </Text>
                  )}
                </View>

                <View style={[styles.weatherConditionCircle, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name={condition.icon} size={44} color={condition.color} />
                </View>
              </View>

              <View style={styles.metricsGrid}>
                <View style={styles.metricItem}>
                  <Ionicons name="water-outline" size={18} color="#0284C7" />
                  <Text style={styles.metricLabel}>{t('humidity')}</Text>
                  <Text style={styles.metricVal}>{current?.relative_humidity_2m || '--'}%</Text>
                </View>

                <View style={styles.metricItem}>
                  <Ionicons name="speedometer-outline" size={18} color="#64748B" />
                  <Text style={styles.metricLabel}>{t('wind')}</Text>
                  <Text style={styles.metricVal}>
                    {Math.round(current?.wind_speed_10m || 0)} km/h
                  </Text>
                </View>

                <View style={styles.metricItem}>
                  <Ionicons name="umbrella-outline" size={18} color="#7C3AED" />
                  <Text style={styles.metricLabel}>Rainfall</Text>
                  <Text style={styles.metricVal}>{current?.precipitation || 0} mm</Text>
                </View>

                <View style={styles.metricItem}>
                  <Ionicons name="sunny-outline" size={18} color="#D97706" />
                  <Text style={styles.metricLabel}>Daily Max</Text>
                  <Text style={styles.metricVal}>
                    {Math.round(daily?.temperature_2m_max?.[0] || 32)}°C
                  </Text>
                </View>
              </View>
            </Card>

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Agricultural Field Advisories / किसान सलाह</Text>
            </View>

            <Card
              style={[
                styles.advisoryCard,
                isSprayFavorable ? styles.advisoryCardGood : styles.advisoryCardWarning,
              ]}
            >
              <View style={styles.advisoryHeader}>
                <Ionicons
                  name={isSprayFavorable ? 'checkmark-circle' : 'warning'}
                  size={20}
                  color={isSprayFavorable ? '#15803D' : '#B45309'}
                />
                <Text
                  style={[
                    styles.advisoryHeading,
                    { color: isSprayFavorable ? '#15803D' : '#B45309' },
                  ]}
                >
                  {isSprayFavorable
                    ? t('sprayAdvisoryOptimal')
                    : isHighWind
                    ? t('sprayAdvisoryWindRisk')
                    : t('sprayAdvisoryRainRisk')}
                </Text>
              </View>
              <Text
                style={[
                  styles.advisoryDesc,
                  { color: isSprayFavorable ? '#166534' : '#92400E' },
                ]}
              >
                {isSprayFavorable
                  ? 'Favorable low wind and zero precipitation expected over the next 6 hours. High absorption window for fungicide or nutrient foliar sprays.'
                  : isHighWind
                  ? 'Wind speed exceeds 18 km/h. High risk of droplet drift into unintended areas. Delay application until winds calm.'
                  : 'Precipitation or rain showers detected in the vicinity. Sprayed chemicals risk being washed off before leaf absorption.'}
              </Text>
            </Card>

            <Card style={styles.irrigationCard}>
              <View style={styles.advisoryHeader}>
                <Ionicons
                  name={isIrrigationNeeded ? 'water' : 'shield-checkmark'}
                  size={18}
                  color={isIrrigationNeeded ? '#0284C7' : '#059669'}
                />
                <Text style={styles.irrigationTitle}>
                  {isIrrigationNeeded ? t('irrigationAdvisoryDry') : t('irrigationAdvisoryGood')}
                </Text>
              </View>
              <Text style={styles.irrigationDesc}>
                {isIrrigationNeeded
                  ? 'High atmospheric vapor deficit detected. Scheduled drip or furrow irrigation recommended to preserve root zone hydration.'
                  : 'Optimal ambient moisture and low evapotranspiration. Additional irrigation can be deferred to prevent root saturation.'}
              </Text>
            </Card>

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>{t('weatherMapTitle')}</Text>
            </View>

            <WeatherMap
              latitude={coords.latitude}
              longitude={coords.longitude}
              locationName={locationName}
              onLocationSelect={handleMapLocationSelect}
            />

            {hourly && hourly.time && hourly.time.length > 0 && (
              <View style={styles.hourlySection}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>{t('hourlyForecast')}</Text>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.hourlyScroll}
                >
                  {hourly.time.slice(0, 12).map((timeStr, hIdx) => {
                    const hourDate = new Date(timeStr);
                    const hourLabel = hourDate.toLocaleTimeString('en-IN', {
                      hour: 'numeric',
                      hour12: true,
                    });
                    const hTemp = Math.round(hourly.temperature_2m?.[hIdx] || 25);
                    const hCode = hourly.weather_code?.[hIdx] || 0;
                    const hRain = hourly.precipitation_probability?.[hIdx] || 0;
                    const hCond = getWeatherCondition(hCode);

                    return (
                      <View key={timeStr} style={styles.hourlyItem}>
                        <Text style={styles.hourlyTime}>{hourLabel}</Text>
                        <Ionicons
                          name={hCond.icon}
                          size={22}
                          color={hCond.color}
                          style={{ marginVertical: 6 }}
                        />
                        <Text style={styles.hourlyTemp}>{hTemp}°</Text>
                        <View style={styles.hourlyRainRow}>
                          <Ionicons name="rainy-outline" size={10} color="#0284C7" />
                          <Text style={styles.hourlyRainText}>{hRain}%</Text>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {daily && daily.time && (
              <View style={styles.forecastSection}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>{t('weeklyForecast')}</Text>
                </View>

                {daily.time.slice(0, 7).map((date, idx) => {
                  const dayName = new Date(date).toLocaleDateString('en-IN', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  });
                  const maxT = Math.round(daily.temperature_2m_max?.[idx] || 32);
                  const minT = Math.round(daily.temperature_2m_min?.[idx] || 22);
                  const rainProb = daily.precipitation_probability_max?.[idx] || 0;
                  const dayCode = daily.weather_code?.[idx] || 0;
                  const dayCond = getWeatherCondition(dayCode);

                  return (
                    <View key={date} style={styles.forecastRow}>
                      <Text style={styles.forecastDate}>{dayName}</Text>

                      <View style={styles.forecastMiddle}>
                        <Ionicons name={dayCond.icon} size={20} color={dayCond.color} />
                        <Text style={styles.rainProbText}>{rainProb}% rain</Text>
                      </View>

                      <Text style={styles.forecastTemps}>
                        {maxT}° / <Text style={{ color: COLORS.secondaryText }}>{minT}°</Text>
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: 140, 
  },

  header: {
    marginBottom: SPACING.sm,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: 0.2,
  },
  headerSubtitleHindi: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    gap: 5,
    maxWidth: '70%',
  },
  locationText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  gpsResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 4,
  },
  gpsResetText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563EB',
  },
  permissionNoticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 6,
    gap: 6,
  },
  permissionNoticeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#B45309',
    flex: 1,
  },

  searchContainer: {
    marginVertical: SPACING.xs,
    position: 'relative',
    zIndex: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...SHADOWS.subtle,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    paddingVertical: 0,
  },
  searchResultsBox: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    maxHeight: 220,
    ...SHADOWS.elevated,
    zIndex: 30,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 10,
  },
  resultItemTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  resultItemSubtitle: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 1,
  },

  loadingContainer: {
    paddingVertical: SPACING.xxl,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 8,
  },
  errorCard: {
    alignItems: 'center',
    padding: SPACING.xl,
    marginVertical: SPACING.md,
  },
  errorTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.error,
    marginTop: 8,
    textAlign: 'center',
  },
  errorDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 4,
  },

  currentCard: {
    padding: 18,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    marginVertical: 12,
    ...SHADOWS.card,
  },
  currentTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentTemp: {
    fontSize: 36,
    fontWeight: '900',
    color: COLORS.darkGreen,
    letterSpacing: -0.5,
  },
  currentCondition: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  feelsLikeText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    fontWeight: '600',
    marginTop: 2,
  },
  weatherConditionCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAF8',
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E8F5EC',
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricLabel: {
    fontSize: 9.5,
    color: COLORS.secondaryText,
    fontWeight: '600',
    marginTop: 3,
  },
  metricVal: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginTop: 2,
  },

  sectionHeaderRow: {
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: 0.2,
  },

  advisoryCard: {
    padding: 14,
    borderRadius: BORDER_RADIUS.lg,
    marginVertical: 6,
  },
  advisoryCardGood: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  advisoryCardWarning: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  advisoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  advisoryHeading: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  advisoryDesc: {
    fontSize: 11.5,
    lineHeight: 17,
    fontWeight: '500',
  },
  irrigationCard: {
    padding: 14,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: BORDER_RADIUS.lg,
    marginVertical: 6,
  },
  irrigationTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  irrigationDesc: {
    fontSize: 11.5,
    color: '#166534',
    lineHeight: 17,
    marginTop: 3,
  },

  hourlySection: {
    marginTop: 10,
  },
  hourlyScroll: {
    gap: 12,
    paddingVertical: 6,
  },
  hourlyItem: {
    width: 68,
    backgroundColor: COLORS.white,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  hourlyTime: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  hourlyTemp: {
    fontSize: 13.5,
    fontWeight: '900',
    color: COLORS.darkGreen,
  },
  hourlyRainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 2,
  },
  hourlyRainText: {
    fontSize: 9.5,
    color: '#0284C7',
    fontWeight: '700',
  },

  forecastSection: {
    marginTop: 10,
  },
  forecastRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: BORDER_RADIUS.lg,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  forecastDate: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
    width: 100,
  },
  forecastMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rainProbText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  forecastTemps: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
});

export default WeatherScreen;
