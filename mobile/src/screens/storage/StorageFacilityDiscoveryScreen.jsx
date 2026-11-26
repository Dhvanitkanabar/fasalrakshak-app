import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { storageService } from '../../services/api';
import { GUJARAT_DISTRICTS } from '../../data/gujaratLocations';

const FACILITY_TYPES = [
  { id: 'ALL', labelEn: 'All Facilities', labelGu: 'બધા વેરહાઉસ', labelHi: 'सभी गोदाम' },
  { id: 'GSWC_WAREHOUSE', labelEn: 'GSWC (State)', labelGu: 'GSWC (રાજ્ય)', labelHi: 'GSWC (राज्य)' },
  { id: 'CWC_WAREHOUSE', labelEn: 'CWC (Central)', labelGu: 'CWC (કેન્દ્રીય)', labelHi: 'CWC (केंद्रीय)' },
  { id: 'APMC_GODOWN', labelEn: 'APMC Yard', labelGu: 'APMC ગોડાઉન', labelHi: 'APMC गोदाम' },
  { id: 'COLD_STORAGE', labelEn: 'Cold Storage', labelGu: 'કોલ્ડ સ્ટોરેજ', labelHi: 'कोल्ड स्टोरेज' },
];

export const StorageFacilityDiscoveryScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [selectedDistrict, setSelectedDistrict] = useState(user?.district || 'rajkot');
  const [selectedType, setSelectedType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [facilities, setFacilities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showDistrictModal, setShowDistrictModal] = useState(false);

  const fetchFacilities = useCallback(async () => {
    try {
      const params = {};
      if (selectedDistrict && selectedDistrict !== 'ALL') {
        params.district = selectedDistrict;
      }
      if (selectedType && selectedType !== 'ALL') {
        params.type = selectedType;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const res = await storageService.getFacilities(params);
      if (res && res.success) {
        setFacilities(res.facilities || []);
      }
    } catch (err) {
      console.warn('Facility discovery error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedDistrict, selectedType, searchQuery]);

  useEffect(() => {
    fetchFacilities();
  }, [fetchFacilities]);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchFacilities();
  };

  const handleCall = (phoneNumber) => {
    if (!phoneNumber) {
      Alert.alert(
        language === 'gu' ? 'સંપર્ક નંબર અપ્રાપ્ય' : language === 'hi' ? 'फोन नंबर उपलब्ध नहीं' : 'Phone Unavailable',
        language === 'gu' ? 'આ કેન્દ્ર માટે કોઈ ફોન નંબર મળ્યો નથી.' : 'No phone number available for this facility.'
      );
      return;
    }
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const getLocalizedName = (item) => {
    if (language === 'gu' && item.nameGu) return item.nameGu;
    if (language === 'hi' && item.nameHi) return item.nameHi;
    return item.name;
  };

  const getAgencyColor = (agency) => {
    switch (agency) {
      case 'GSWC':
        return COLORS.primary;
      case 'CWC':
        return '#0284c7';
      case 'APMC':
        return COLORS.secondary;
      default:
        return '#7c3aed';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>
            {language === 'gu' ? 'વેરહાઉસ અને કોલ્ડ સ્ટોરેજ' : language === 'hi' ? 'गोदाम एवं कोल्ड स्टोरेज' : 'Storage Facilities'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {language === 'gu' ? 'સરકારી અને માન્ય સંગ્રહાગાર' : language === 'hi' ? 'सत्यापित सरकारी व मंडी गोदाम' : 'GSWC, CWC & Licensed Godowns'}
          </Text>
        </View>
      </View>

      <View style={styles.filterSection}>
        
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder={
              language === 'gu' ? 'વેરહાઉસ અથવા તાલુકો શોધો...' : language === 'hi' ? 'गोदाम या तालुका खोजें...' : 'Search facility or taluka...'
            }
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={COLORS.textSecondary}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScrollView}>
          <TouchableOpacity
            style={[styles.districtPill, selectedDistrict === 'ALL' && styles.activePill]}
            onPress={() => setSelectedDistrict('ALL')}
          >
            <Ionicons name="map-outline" size={14} color={selectedDistrict === 'ALL' ? '#fff' : COLORS.text} />
            <Text style={[styles.pillText, selectedDistrict === 'ALL' && styles.activePillText]}>
              {language === 'gu' ? 'બધા જિલ્લા' : language === 'hi' ? 'सभी जिले' : 'All Gujarat'}
            </Text>
          </TouchableOpacity>

          {GUJARAT_DISTRICTS.map((dist) => (
            <TouchableOpacity
              key={dist.id}
              style={[styles.districtPill, selectedDistrict === dist.id && styles.activePill]}
              onPress={() => setSelectedDistrict(dist.id)}
            >
              <Text style={[styles.pillText, selectedDistrict === dist.id && styles.activePillText]}>
                {language === 'gu' ? dist.nameGu : language === 'hi' ? dist.nameHi : dist.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScrollViewSecondary}>
          {FACILITY_TYPES.map((type) => {
            const isSelected = selectedType === type.id;
            return (
              <TouchableOpacity
                key={type.id}
                style={[styles.typePill, isSelected && styles.activeTypePill]}
                onPress={() => setSelectedType(type.id)}
              >
                <Text style={[styles.typePillText, isSelected && styles.activeTypePillText]}>
                  {language === 'gu' ? type.labelGu : language === 'hi' ? type.labelHi : type.labelEn}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>
            {language === 'gu' ? 'સંગ્રહ સુવિધાઓ શોધી રહ્યા છીએ...' : language === 'hi' ? 'गोदाम खोजे जा रहे हैं...' : 'Discovering verified facilities...'}
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.contentContainer}
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        >
          
          <Card style={styles.verifiedNoticeCard}>
            <View style={styles.noticeHeader}>
              <Ionicons name="shield-checkmark" size={18} color={COLORS.primary} />
              <Text style={styles.noticeTitle}>
                {language === 'gu' ? 'સત્તાવાર વેરહાઉસ યાદી' : language === 'hi' ? 'सत्यापित भंडारण सूची' : 'Verified Facility Directory'}
              </Text>
            </View>
            <Text style={styles.noticeDesc}>
              {language === 'gu'
                ? 'આ યાદીમાં માત્ર GSWC, CWC અને લાઇસન્સ ધરાવતા APMC ગોડાઉનો સામેલ છે. માલ મોકલતા પહેલા ફોન કરીને જગ્યા ઉપલબ્ધતા ચકાસો.'
                : language === 'hi'
                ? 'इस सूची में केवल GSWC, CWC और लाइसेंस प्राप्त APMC गोदाम शामिल हैं। उपज भेजने से पहले फोन कर स्थान उपलब्धता जांचें।'
                : 'Contains verified public warehouses (GSWC, CWC) and licensed APMC godowns. Contact the facility to confirm bay availability before dispatching.'}
            </Text>
          </Card>

          <View style={styles.resultsHeader}>
            <Text style={styles.resultsCount}>
              {facilities.length}{' '}
              {language === 'gu' ? 'સંગ્રહાગારો ઉપલબ્ધ' : language === 'hi' ? 'गोदाम उपलब्ध' : 'facilities found'}
            </Text>
          </View>

          {facilities.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="business-outline" size={48} color={COLORS.textSecondary} />
              <Text style={styles.emptyTitle}>
                {language === 'gu' ? 'કોઈ સંગ્રહ કેન્દ્ર મળ્યું નથી' : language === 'hi' ? 'कोई गोदाम नहीं मिला' : 'No Facilities Found'}
              </Text>
              <Text style={styles.emptyDesc}>
                {language === 'gu'
                  ? 'પસંદ કરેલા જિલ્લા અથવા ફિલ્ટરમાં કોઈ કેન્દ્ર મળ્યું નથી. "બધા જિલ્લા" પસંદ કરીને જુઓ.'
                  : language === 'hi'
                  ? 'चयनित जिले में कोई गोदाम नहीं मिला। कृपया सभी जिले चुनकर देखें।'
                  : 'Try selecting "All Gujarat" or clearing the search query to see other available regional warehouses.'}
              </Text>
              <TouchableOpacity
                style={styles.resetFilterBtn}
                onPress={() => {
                  setSelectedDistrict('ALL');
                  setSelectedType('ALL');
                  setSearchQuery('');
                }}
              >
                <Text style={styles.resetFilterText}>
                  {language === 'gu' ? 'ફિલ્ટર રીસેટ કરો' : language === 'hi' ? 'फ़िल्टर हटाएं' : 'Reset Filters'}
                </Text>
              </TouchableOpacity>
            </Card>
          ) : (
            facilities.map((facility) => {
              const agencyColor = getAgencyColor(facility.operatingAgency);
              return (
                <Card key={facility._id || facility.facilityId} style={styles.facilityCard}>
                  
                  <View style={styles.facilityTopRow}>
                    <View style={styles.facilityTitleWrap}>
                      <Text style={styles.facilityName}>{getLocalizedName(facility)}</Text>
                      <View style={styles.badgeRow}>
                        <View style={[styles.agencyBadge, { backgroundColor: agencyColor + '18' }]}>
                          <Text style={[styles.agencyBadgeText, { color: agencyColor }]}>
                            {facility.operatingAgency || 'PUBLIC'}
                          </Text>
                        </View>
                        {facility.isWdraAccredited && (
                          <View style={styles.wdraBadge}>
                            <Ionicons name="ribbon-outline" size={12} color="#059669" />
                            <Text style={styles.wdraBadgeText}>WDRA</Text>
                          </View>
                        )}
                        {facility.facilityType === 'COLD_STORAGE' && (
                          <View style={styles.coldBadge}>
                            <Ionicons name="snow-outline" size={12} color="#0284c7" />
                            <Text style={styles.coldBadgeText}>
                              {language === 'gu' ? 'કોલ્ડ સ્ટોરેજ' : 'Cold Storage'}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                    {facility.distanceKm !== undefined && (
                      <View style={styles.distanceBadge}>
                        <Ionicons name="navigate-outline" size={12} color={COLORS.primary} />
                        <Text style={styles.distanceText}>{Math.round(facility.distanceKm)} km</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.addressRow}>
                    <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} style={{ marginTop: 2 }} />
                    <Text style={styles.addressText}>
                      {facility.address ? `${facility.address}, ` : ''}
                      {facility.taluka ? `${facility.taluka}, ` : ''}
                      {facility.district ? facility.district.toUpperCase() : ''}
                    </Text>
                  </View>

                  <View style={styles.metricsGrid}>
                    <View style={styles.metricItem}>
                      <Text style={styles.metricLabel}>
                        {language === 'gu' ? 'કુલ ક્ષમતા' : language === 'hi' ? 'कुल क्षमता' : 'Capacity'}
                      </Text>
                      <Text style={styles.metricValue}>
                        {facility.totalCapacityMt ? `${facility.totalCapacityMt.toLocaleString()} MT` : '—'}
                      </Text>
                    </View>
                    <View style={styles.metricItem}>
                      <Text style={styles.metricLabel}>
                        {language === 'gu' ? 'ઉપલબ્ધ જગ્યા' : language === 'hi' ? 'खाली जगह' : 'Available'}
                      </Text>
                      <Text style={[styles.metricValue, { color: COLORS.primary }]}>
                        {facility.availableCapacityMt ? `${facility.availableCapacityMt.toLocaleString()} MT` : 'Inquire'}
                      </Text>
                    </View>
                    <View style={styles.metricItem}>
                      <Text style={styles.metricLabel}>
                        {language === 'gu' ? 'માસિક ભાડું' : language === 'hi' ? 'मासिक किराया' : 'Tariff'}
                      </Text>
                      <Text style={styles.metricValue}>
                        {facility.verifiedMonthlyTariffPerQtl ? `₹${facility.verifiedMonthlyTariffPerQtl}/Qtl` : 'Standard'}
                      </Text>
                    </View>
                  </View>

                  {facility.acceptedCommodities && facility.acceptedCommodities.length > 0 && (
                    <View style={styles.commoditiesRow}>
                      <Text style={styles.commoditiesLabel}>
                        {language === 'gu' ? 'માન્ય પાક:' : language === 'hi' ? 'स्वीकृत फसलें:' : 'Crops:'}
                      </Text>
                      <View style={styles.cropPillsWrap}>
                        {facility.acceptedCommodities.slice(0, 5).map((crop, idx) => (
                          <View key={idx} style={styles.cropMiniPill}>
                            <Text style={styles.cropMiniPillText}>{crop}</Text>
                          </View>
                        ))}
                        {facility.acceptedCommodities.length > 5 && (
                          <Text style={styles.moreCropsText}>+{facility.acceptedCommodities.length - 5}</Text>
                        )}
                      </View>
                    </View>
                  )}

                  <View style={styles.actionButtonsRow}>
                    {facility.contactPhone ? (
                      <TouchableOpacity
                        style={styles.callButton}
                        onPress={() => handleCall(facility.contactPhone)}
                      >
                        <Ionicons name="call" size={16} color="#fff" />
                        <Text style={styles.callButtonText}>
                          {language === 'gu' ? 'ગોડાઉન મેનેજરને ફોન' : language === 'hi' ? 'प्रबंधक को कॉल करें' : 'Call Manager'}
                        </Text>
                      </TouchableOpacity>
                    ) : null}

                    <TouchableOpacity
                      style={styles.estimateFreightBtn}
                      onPress={() =>
                        navigation.navigate('TransportCostEstimator', {
                          destinationName: facility.name,
                          destinationDistrict: facility.district,
                          distanceKm: facility.distanceKm || 30,
                        })
                      }
                    >
                      <Ionicons name="car-outline" size={16} color={COLORS.primary} />
                      <Text style={styles.estimateFreightText}>
                        {language === 'gu' ? 'વાહન ભાડું ગણો' : language === 'hi' ? 'किराया निकालें' : 'Estimate Freight'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </Card>
              );
            })
          )}

          <View style={{ height: SPACING.xl }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: SPACING.xs,
    marginRight: SPACING.sm,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  filterSection: {
    backgroundColor: '#fff',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.sm,
    height: 40,
    marginBottom: SPACING.xs,
  },
  searchInput: {
    flex: 1,
    marginLeft: SPACING.xs,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
  },
  typeScrollView: {
    flexDirection: 'row',
    paddingVertical: SPACING.xs,
  },
  typeScrollViewSecondary: {
    flexDirection: 'row',
    paddingVertical: SPACING.xs,
  },
  districtPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    backgroundColor: '#f1f5f9',
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.xs,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activePill: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  pillText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 4,
  },
  activePillText: {
    color: '#fff',
  },
  typePill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.xs,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeTypePill: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  typePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  activeTypePillText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  contentContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  verifiedNoticeCard: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  noticeTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: '#166534',
    marginLeft: SPACING.xs,
  },
  noticeDesc: {
    fontSize: FONT_SIZES.xs,
    color: '#15803d',
    lineHeight: 18,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  resultsCount: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  emptyDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
    lineHeight: 18,
  },
  resetFilterBtn: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
  },
  resetFilterText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: FONT_SIZES.xs,
  },
  facilityCard: {
    marginBottom: SPACING.md,
    padding: SPACING.md,
  },
  facilityTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xs,
  },
  facilityTitleWrap: {
    flex: 1,
    marginRight: SPACING.xs,
  },
  facilityName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 6,
    gap: 6,
  },
  agencyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  agencyBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  wdraBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    gap: 3,
  },
  wdraBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  coldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    gap: 3,
  },
  coldBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0284c7',
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    gap: 3,
  },
  distanceText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  addressText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  metricsGrid: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  metricValue: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  commoditiesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    flexWrap: 'wrap',
  },
  commoditiesLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginRight: 6,
  },
  cropPillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  cropMiniPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  cropMiniPillText: {
    fontSize: 10,
    color: COLORS.text,
    textTransform: 'capitalize',
  },
  moreCropsText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    alignSelf: 'center',
    marginLeft: 2,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  callButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  callButtonText: {
    color: '#fff',
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  estimateFreightBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  estimateFreightText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
});

export default StorageFacilityDiscoveryScreen;
