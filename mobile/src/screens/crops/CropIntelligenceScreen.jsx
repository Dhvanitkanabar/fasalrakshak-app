import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { cropIntelligenceService } from '../../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const CropIntelligenceScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [intelligenceData, setIntelligenceData] = useState(null);
  const [selectedCropIndex, setSelectedCropIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [isStageModalVisible, setIsStageModalVisible] = useState(false);
  const [isUpdatingStage, setIsUpdatingStage] = useState(false);

  const loadIntelligence = useCallback(async () => {
    try {
      setError('');
      const data = await cropIntelligenceService.getIntelligence(user?.lat, user?.lon);
      if (data && data.success) {
        setIntelligenceData(data);
      } else {
        setError(data?.message || 'Could not load crop intelligence data.');
      }
    } catch (err) {
      console.warn('Crop intelligence fetch error:', err.message);
      setError(err.message || 'Network error fetching crop intelligence');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadIntelligence();
  }, [loadIntelligence]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadIntelligence();
  };

  const handleConfirmStage = async (stageId) => {
    const activeCrop = intelligenceData?.crops?.[selectedCropIndex];
    if (!activeCrop) return;

    try {
      setIsUpdatingStage(true);
      const res = await cropIntelligenceService.confirmStage(activeCrop.cropId, stageId);
      if (res && res.success) {
        setIsStageModalVisible(false);
        
        await loadIntelligence();
      } else {
        Alert.alert('Error', res?.message || 'Failed to update growth stage');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Error updating stage');
    } finally {
      setIsUpdatingStage(false);
    }
  };

  const crops = intelligenceData?.crops || [];
  const selectedCrop = crops[selectedCropIndex] || null;

  const getLocalized = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[language] || obj.en || Object.values(obj)[0] || '';
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primaryDark} />
        </TouchableOpacity>
        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>
            {language === 'gu' ? 'પાક જોખમ અને વૃદ્ધિ બુદ્ધિમત્તા' : language === 'hi' ? 'फसल जोखिम एवं विकास ट्रैकिंग' : 'Crop Risk Intelligence'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {intelligenceData?.location?.taluka ? `${intelligenceData.location.taluka}, ` : ''}
            {intelligenceData?.location?.district || user?.district || 'Gujarat'}
          </Text>
        </View>
        <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
          <Ionicons name="refresh" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>
            {language === 'gu' ? 'હવામાન અને પાક જોખમનું વિશ્લેષણ થઈ રહ્યું છે...' : language === 'hi' ? 'मौसम और फसल जोखिम का विश्लेषण हो रहा है...' : 'Evaluating weather-based crop risks...'}
          </Text>
        </View>
      ) : error && !intelligenceData ? (
        <View style={styles.errorContainer}>
          <Ionicons name="cloud-offline-outline" size={48} color={COLORS.error} />
          <Text style={styles.errorTitle}>
            {language === 'gu' ? 'ડેટા લોડ થઈ શક્યો નથી' : language === 'hi' ? 'डेटा लोड नहीं हो सका' : 'Unable to Load Intelligence'}
          </Text>
          <Text style={styles.errorDesc}>{error}</Text>
          <Button title="Retry" onPress={loadIntelligence} style={{ marginTop: 12 }} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        >
          
          {crops.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="leaf-outline" size={42} color={COLORS.primary} />
              <Text style={styles.emptyTitle}>
                {language === 'gu' ? 'કોઈ સક્રિય પાક ઉમેરેલ નથી' : language === 'hi' ? 'कोई सक्रिय फसल नहीं जोड़ी गई' : 'No Active Crops Registered'}
              </Text>
              <Text style={styles.emptyDesc}>
                {language === 'gu'
                  ? 'તમારા ખેતરમાં વાવેલ પાક પ્રોફાઇલમાંથી ઉમેરો જેથી હવામાન જોખમ અને યુનિવર્સિટી સલાહ મળી શકે.'
                  : language === 'hi'
                  ? 'अपनी प्रोफ़ाइल में फसल जोड़ें ताकि मौसम आधारित जोखिम और विश्वविद्यालय की सलाह मिल सके।'
                  : 'Add your sown crops in your Profile to unlock hyperlocal weather risk alerts and university advisories.'}
              </Text>
              <Button
                title={language === 'gu' ? '+ પાક ઉમેરો' : language === 'hi' ? '+ फसल जोड़ें' : '+ Add Field Crop'}
                onPress={() => navigation.navigate('Profile')}
                style={{ marginTop: 14 }}
              />
            </Card>
          ) : (
            <>
              
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cropTabsContainer}>
                {crops.map((crop, index) => {
                  const isSelected = index === selectedCropIndex;
                  return (
                    <TouchableOpacity
                      key={crop.cropId}
                      style={[styles.cropTab, isSelected && styles.cropTabSelected]}
                      onPress={() => setSelectedCropIndex(index)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name="leaf"
                        size={16}
                        color={isSelected ? COLORS.white : COLORS.primary}
                        style={{ marginRight: 6 }}
                      />
                      <Text style={[styles.cropTabText, isSelected && styles.cropTabTextSelected]}>
                        {crop.cropName}
                      </Text>
                      {crop.risks && crop.risks.length > 0 ? (
                        <View style={[styles.riskDot, isSelected && { backgroundColor: '#FEE2E2' }]}>
                          <Text style={[styles.riskDotText, isSelected && { color: COLORS.critical }]}>
                            {crop.risks.length}
                          </Text>
                        </View>
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {selectedCrop ? (
                <Card style={styles.cropDetailCard}>
                  <View style={styles.cropCardTopRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cropHeading}>{selectedCrop.cropName}</Text>
                      {selectedCrop.variety ? (
                        <Text style={styles.varietyText}>
                          {language === 'gu' ? 'જાત' : language === 'hi' ? 'किस्म' : 'Variety'}: {selectedCrop.variety}
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.dasBadge}>
                      <Text style={styles.dasNumber}>{selectedCrop.daysAfterSowing}</Text>
                      <Text style={styles.dasLabel}>DAS (દિવસો)</Text>
                    </View>
                  </View>

                  <View style={styles.metaRow}>
                    <View style={styles.metaPill}>
                      <Ionicons name="expand-outline" size={12} color={COLORS.primaryDark} />
                      <Text style={styles.metaPillText}>{selectedCrop.acreage} Acres</Text>
                    </View>
                    {selectedCrop.irrigationType ? (
                      <View style={[styles.metaPill, { backgroundColor: '#E0F2FE' }]}>
                        <Ionicons name="water-outline" size={12} color="#0284C7" />
                        <Text style={[styles.metaPillText, { color: '#0369A1' }]}>
                          {selectedCrop.irrigationType}
                        </Text>
                      </View>
                    ) : null}
                    {selectedCrop.sowingDate ? (
                      <View style={[styles.metaPill, { backgroundColor: '#F3F4F6' }]}>
                        <Ionicons name="calendar-outline" size={12} color={COLORS.secondaryText} />
                        <Text style={[styles.metaPillText, { color: COLORS.secondaryText }]}>
                          {new Date(selectedCrop.sowingDate).toLocaleDateString()}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {selectedCrop.isGenericFallback ? (
                    <View style={styles.genericFallbackNotice}>
                      <Ionicons name="information-circle-outline" size={14} color="#D97706" />
                      <Text style={styles.genericFallbackNoticeText}>
                        {language === 'gu'
                          ? 'સામાન્ય કૃષિ મોડલ (યુનિવર્સિટી ચોક્કસ કેલેન્ડર અનરજિસ્ટર્ડ)'
                          : language === 'hi'
                          ? 'सामान्य कृषि मॉडल (विश्वविद्यालय विशिष्ट कैलेंडर अपंजीकृत)'
                          : 'Generic stage model. Specific university crop calendar not registered.'}
                      </Text>
                    </View>
                  ) : null}

                  {selectedCrop.isFutureSowingDate ? (
                    <View style={[styles.genericFallbackNotice, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                      <Ionicons name="time-outline" size={14} color="#2563EB" />
                      <Text style={[styles.genericFallbackNoticeText, { color: '#1E40AF' }]}>
                        {language === 'gu'
                          ? 'વાવણી પૂર્વે: વાવણી તારીખ ભવિષ્યમાં છે. વૃદ્ધિ ટ્રેકિંગ વાવણી તારીખથી સક્રિય થશે.'
                          : language === 'hi'
                          ? 'बुवाई पूर्व: बुवाई की तारीख भविष्य में है। वृद्धि ट्रैकिंग बुवाई तिथि से सक्रिय होगी।'
                          : 'Pre-Sowing: Sowing date is in the future. Growth tracking activates on sowing date.'}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.stageSection}>
                    <View style={styles.stageHeaderRow}>
                      <View>
                        <Text style={styles.stageSectionLabel}>
                          {language === 'gu' ? 'વર્તમાન વૃદ્ધિ અવસ્થા' : language === 'hi' ? 'वर्तमान विकास अवस्था' : 'Current Growth Stage'}
                        </Text>
                        <Text style={styles.stageCurrentTitle}>
                          {selectedCrop.effectiveStage ? getLocalized(selectedCrop.effectiveStage.name) : 'Vegetative'}
                          {selectedCrop.farmerConfirmedStage ? (
                            <Text style={styles.confirmedTag}> (Farmer Confirmed)</Text>
                          ) : (
                            <Text style={styles.estimatedTag}> (Estimated from Sowing)</Text>
                          )}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.confirmStageBtn}
                        onPress={() => setIsStageModalVisible(true)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="checkbox-outline" size={14} color={COLORS.primary} />
                        <Text style={styles.confirmStageBtnText}>
                          {language === 'gu' ? 'અવસ્થા બદલો' : language === 'hi' ? 'अवस्था बदलें' : 'Change Stage'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.progressBarTrack}>
                      <View style={[styles.progressBarFill, { width: `${selectedCrop.stageProgressPercent || 30}%` }]} />
                    </View>
                    <Text style={styles.progressSubtext}>
                      {selectedCrop.daysAfterSowing} of ~{selectedCrop.totalDurationDays || 150} Days ({selectedCrop.stageProgressPercent || 0}% Cycle Complete)
                    </Text>

                    <View style={styles.stagesTimeline}>
                      {(selectedCrop.allStages || []).map((stage, sIdx) => {
                        const isCurrent = stage.isCurrent;
                        const isCompleted = stage.isCompleted;
                        return (
                          <View key={stage.id} style={styles.timelineItem}>
                            <View
                              style={[
                                styles.timelineDot,
                                isCompleted && styles.timelineDotCompleted,
                                isCurrent && styles.timelineDotCurrent,
                              ]}
                            >
                              {isCompleted ? (
                                <Ionicons name="checkmark" size={10} color={COLORS.white} />
                              ) : isCurrent ? (
                                <View style={styles.timelineDotInner} />
                              ) : null}
                            </View>
                            <View style={styles.timelineContent}>
                              <Text style={[styles.timelineStageName, isCurrent && styles.timelineStageCurrent]}>
                                {getLocalized(stage.nameGu || stage.name)}
                              </Text>
                              <Text style={styles.timelineDays}>
                                {stage.startDay}–{stage.endDay} DAS
                              </Text>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                </Card>
              ) : null}

              {intelligenceData?.weatherSummary ? (
                <Card style={styles.weatherCard}>
                  <View style={styles.weatherCardHeader}>
                    <View style={styles.weatherIconBox}>
                      <Ionicons name="cloudy-night" size={20} color="#0284C7" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Text style={styles.weatherTitle}>
                          {language === 'gu' ? 'સ્થાનિક હવામાન અવલોકન' : language === 'hi' ? 'स्थानीय मौसम स्थिति' : 'Hyperlocal Weather Observation'}
                        </Text>
                        <View style={[
                          styles.weatherStatusBadge,
                          intelligenceData.weatherSummary.offline
                            ? styles.weatherStatusOffline
                            : intelligenceData.weatherSummary.fromCache
                            ? styles.weatherStatusCached
                            : styles.weatherStatusLive,
                        ]}>
                          <Text style={[
                            styles.weatherStatusText,
                            intelligenceData.weatherSummary.offline
                              ? styles.weatherStatusTextOffline
                              : intelligenceData.weatherSummary.fromCache
                              ? styles.weatherStatusTextCached
                              : styles.weatherStatusTextLive,
                          ]}>
                            {intelligenceData.weatherSummary.offline
                              ? 'Offline'
                              : intelligenceData.weatherSummary.fromCache
                              ? 'Cached'
                              : 'Live'}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.weatherSource}>
                        {intelligenceData.weatherSummary.source}
                        {intelligenceData.weatherSummary.observationTimestamp
                          ? ` • Obs: ${new Date(intelligenceData.weatherSummary.observationTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : ''}
                      </Text>
                      {intelligenceData.weatherSummary.forecastPeriod?.label ? (
                        <Text style={styles.forecastPeriodText}>
                          📅 {language === 'gu' ? 'આગાહી સમયગાળો' : language === 'hi' ? 'पूर्वानुमान अवधि' : 'Forecast'}: {intelligenceData.weatherSummary.forecastPeriod.label}
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  <View style={styles.weatherGrid}>
                    <View style={styles.weatherStatCol}>
                      <Text style={styles.weatherStatValue}>
                        {typeof intelligenceData.weatherSummary.currentTemp === 'number'
                          ? `${intelligenceData.weatherSummary.currentTemp}°C`
                          : '--'}
                      </Text>
                      <Text style={styles.weatherStatLabel}>{language === 'gu' ? 'તાપમાન' : language === 'hi' ? 'तापमान' : 'Temperature'}</Text>
                    </View>
                    <View style={styles.weatherStatDivider} />
                    <View style={styles.weatherStatCol}>
                      <Text style={styles.weatherStatValue}>
                        {typeof intelligenceData.weatherSummary.currentHumidity === 'number'
                          ? `${intelligenceData.weatherSummary.currentHumidity}%`
                          : '--'}
                      </Text>
                      <Text style={styles.weatherStatLabel}>{language === 'gu' ? 'ભેજ' : language === 'hi' ? 'आर्द्रता' : 'Humidity'}</Text>
                    </View>
                    <View style={styles.weatherStatDivider} />
                    <View style={styles.weatherStatCol}>
                      <Text style={styles.weatherStatValue}>
                        {typeof intelligenceData.weatherSummary.windSpeed === 'number'
                          ? `${intelligenceData.weatherSummary.windSpeed} km/h`
                          : '--'}
                      </Text>
                      <Text style={styles.weatherStatLabel}>{language === 'gu' ? 'પવન' : language === 'hi' ? 'हवा' : 'Wind'}</Text>
                    </View>
                    <View style={styles.weatherStatDivider} />
                    <View style={styles.weatherStatCol}>
                      <Text style={styles.weatherStatValue}>
                        {typeof intelligenceData.weatherSummary.forecast48h?.totalPrecipitation === 'number'
                          ? `${intelligenceData.weatherSummary.forecast48h.totalPrecipitation.toFixed(1)} mm`
                          : '--'}
                      </Text>
                      <Text style={styles.weatherStatLabel}>{language === 'gu' ? 'વરસાદ (૪૮ક)' : language === 'hi' ? 'बारिश (48घं)' : 'Rain (48h)'}</Text>
                    </View>
                  </View>
                </Card>
              ) : null}

              <View style={styles.sectionHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="warning-outline" size={20} color={COLORS.critical} />
                  <Text style={styles.sectionHeading}>
                    {language === 'gu' ? 'હવામાન આધારિત પાક જોખમો' : language === 'hi' ? 'मौसम आधारित फसल जोखिम' : 'Weather-Based Crop Risks'}
                  </Text>
                </View>
                <View style={styles.badgePill}>
                  <Text style={styles.badgePillText}>{selectedCrop?.risks?.length || 0}</Text>
                </View>
              </View>

              {(!selectedCrop?.risks || selectedCrop.risks.length === 0) ? (
                <Card style={styles.noRiskCard}>
                  <Ionicons name="checkmark-circle-outline" size={32} color={COLORS.success} />
                  <Text style={styles.noRiskTitle}>
                    {language === 'gu' ? 'હાલમાં કોઈ ગંભીર હવામાન જોખમ નથી' : language === 'hi' ? 'वर्तमान में कोई गंभीर मौसम जोखिम नहीं' : 'No Critical Weather Risks Detected'}
                  </Text>
                  <Text style={styles.noRiskDesc}>
                    {language === 'gu'
                      ? 'આગામી ૪૮ કલાકનું હવામાન તમારા પાકની વર્તમાન અવસ્થા માટે અનુકૂળ છે.'
                      : language === 'hi'
                      ? 'अगले 48 घंटों का मौसम आपकी फसल की वर्तमान अवस्था के लिए अनुकूल है।'
                      : 'Forecast weather conditions for the next 48 hours are within safe agronomic parameters for this stage.'}
                  </Text>
                </Card>
              ) : (
                selectedCrop.risks.map((risk, rIdx) => {
                  const isCritical = risk.riskLevel === 'critical';
                  const isHigh = risk.riskLevel === 'high';
                  const isModerate = risk.riskLevel === 'moderate';

                  return (
                    <Card
                      key={rIdx}
                      style={[
                        styles.riskCard,
                        isCritical && styles.riskCardCritical,
                        isHigh && styles.riskCardHigh,
                      ]}
                    >
                      
                      <View style={styles.riskHeaderRow}>
                        <View style={[
                          styles.levelBadge,
                          isCritical ? styles.levelCritical : isHigh ? styles.levelHigh : isModerate ? styles.levelModerate : styles.levelLow,
                        ]}>
                          <Text style={[
                            styles.levelBadgeText,
                            isCritical ? styles.levelTextCritical : isHigh ? styles.levelTextHigh : isModerate ? styles.levelTextModerate : styles.levelTextLow,
                          ]}>
                            {risk.riskLevel.toUpperCase()} RISK
                          </Text>
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          {risk.verificationStatus ? (
                            <View style={[
                              styles.verificationBadge,
                              risk.verificationStatus === 'VERIFIED' ? styles.verVerified : styles.verPartial,
                            ]}>
                              <Text style={[
                                styles.verificationText,
                                risk.verificationStatus === 'VERIFIED' ? styles.verTextVerified : styles.verTextPartial,
                              ]}>
                                {risk.verificationStatus === 'VERIFIED' ? '✓ VERIFIED' : '⚡ EMPIRICAL'}
                              </Text>
                            </View>
                          ) : null}
                          <View style={styles.classificationTag}>
                            <Text style={styles.classificationText}>
                              {risk.classification}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <Text style={styles.riskCardTitle}>{getLocalized(risk.riskTitle)}</Text>

                      <Text style={styles.riskExplanation}>{getLocalized(risk.explanation)}</Text>

                      {risk.weatherObservations ? (
                        <View style={styles.observationsBox}>
                          <Ionicons name="speedometer-outline" size={14} color={COLORS.secondaryText} />
                          <Text style={styles.observationsText}>
                            {Object.entries(risk.weatherObservations)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(' • ')}
                          </Text>
                        </View>
                      ) : null}

                      {risk.recommendedAction ? (
                        <View style={styles.actionBox}>
                          <Text style={styles.actionBoxLabel}>
                            🌾 {language === 'gu' ? 'ભલામણ કરેલ પગલાં' : language === 'hi' ? 'अनुशंसित कदम' : 'Recommended Next Step'}:
                          </Text>
                          <Text style={styles.actionBoxText}>{getLocalized(risk.recommendedAction)}</Text>
                        </View>
                      ) : null}

                      <View style={styles.riskFooter}>
                        <Text style={styles.riskSourceText}>
                          📚 {risk.source} ({risk.sourceDate})
                        </Text>
                        <Text style={styles.riskTimeText}>
                          Updated: {new Date(risk.evaluationTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                      </View>
                    </Card>
                  );
                })
              )}

              <View style={styles.sectionHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="school-outline" size={20} color={COLORS.primary} />
                  <Text style={styles.sectionHeading}>
                    {language === 'gu' ? 'કૃષિ યુનિવર્સિટી સંશોધન સલાહ' : language === 'hi' ? 'कृषि विश्वविद्यालय अनुसंधान सलाह' : 'University & KVK Research Advisories'}
                  </Text>
                </View>
              </View>

              {(!selectedCrop?.advisories || selectedCrop.advisories.length === 0) ? (
                <Card style={styles.noRiskCard}>
                  <Text style={styles.noRiskDesc}>
                    No specific advisories currently registered for this stage. Refer to seasonal package of practices.
                  </Text>
                </Card>
              ) : (
                selectedCrop.advisories.map((adv) => (
                  <Card key={adv.id} style={styles.advisoryCard}>
                    <View style={styles.advisoryTopRow}>
                      <View style={styles.sourceTag}>
                        <Ionicons name="ribbon-outline" size={12} color="#059669" />
                        <Text style={styles.sourceTagText}>{adv.sourceOrganization}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        {adv.verificationStatus ? (
                          <View style={[styles.verificationBadge, styles.verVerified]}>
                            <Text style={[styles.verificationText, styles.verTextVerified]}>
                              ✓ {adv.verificationStatus}
                            </Text>
                          </View>
                        ) : null}
                        {adv.publicationDate ? (
                          <Text style={styles.advisoryDate}>{adv.publicationDate}</Text>
                        ) : null}
                      </View>
                    </View>

                    <Text style={styles.advisoryTitle}>{getLocalized(adv.title)}</Text>
                    <Text style={styles.advisoryContent}>{getLocalized(adv.content)}</Text>

                    <View style={styles.advisoryFooter}>
                      <Text style={styles.advisoryRefText}>
                        Ref: {adv.publicationReference}
                      </Text>
                      <Text style={styles.advisoryVerifiedText}>
                        Verified: {adv.lastVerifiedDate}
                      </Text>
                    </View>
                  </Card>
                ))
              )}

              <Card style={styles.scannerCtaCard}>
                <View style={styles.scannerCtaLeft}>
                  <Ionicons name="scan-circle" size={36} color={COLORS.primary} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.scannerCtaTitle}>
                      {language === 'gu' ? 'પાનના રોગ માટે AI સ્કેનર' : language === 'hi' ? 'पत्ती रोग के लिए AI स्कैनर' : 'Scan Leaf for AI Diagnosis'}
                    </Text>
                    <Text style={styles.scannerCtaDesc}>
                      {language === 'gu'
                        ? 'રોગિષ્ઠ પાનનો ફોટો પાડી ૪૭ પ્રકારના પાક રોગનું ત્વરિત વિશ્લેષણ મેળવો.'
                        : language === 'hi'
                        ? 'पत्ती की तस्वीर खींचकर 47 फसल रोगों का त्वरित AI विश्लेषण पाएं।'
                        : 'Take photo of leaf symptoms for real-time AI disease pattern analysis.'}
                    </Text>
                  </View>
                </View>
                <Button
                  title={language === 'gu' ? 'હમણાં સ્કેન કરો' : language === 'hi' ? 'अभी स्कैन करें' : 'Scan Leaf'}
                  onPress={() => navigation.navigate('ScannerModal', { initialCrop: selectedCrop?.cropName })}
                  style={{ marginTop: 10 }}
                />
              </Card>
            </>
          )}
        </ScrollView>
      )}

      <Modal visible={isStageModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {language === 'gu' ? 'વાસ્તવિક વૃદ્ધિ અવસ્થા પસંદ કરો' : language === 'hi' ? 'वास्तविक विकास अवस्था चुनें' : 'Confirm Growth Stage'}
              </Text>
              <TouchableOpacity onPress={() => setIsStageModalVisible(false)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close" size={24} color={COLORS.secondaryText} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalNotice}>
              {language === 'gu'
                ? 'તમે ક્ષેત્રમાં અવલોકન કરેલ સાચી અવસ્થા પસંદ કરો. સિસ્ટમની અંદાજિત અવસ્થા સુરક્ષિત રહેશે.'
                : language === 'hi'
                ? 'खेत में देखी गई वास्तविक अवस्था चुनें। सिस्टम का अनुमान सुरक्षित रहेगा।'
                : 'Select the actual stage observed in your field. Both estimated and confirmed stages are preserved.'}
            </Text>

            <ScrollView style={{ maxHeight: 350 }}>
              {(selectedCrop?.allStages || []).map((stage) => {
                const isSelected = selectedCrop?.farmerConfirmedStage === stage.id || selectedCrop?.effectiveStage?.id === stage.id;
                return (
                  <TouchableOpacity
                    key={stage.id}
                    style={[styles.stageOptionItem, isSelected && styles.stageOptionSelected]}
                    onPress={() => handleConfirmStage(stage.id)}
                    disabled={isUpdatingStage}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.stageOptionName, isSelected && styles.stageOptionNameSelected]}>
                        {getLocalized(stage.nameGu || stage.name)}
                      </Text>
                      <Text style={styles.stageOptionDays}>
                        {stage.startDay}–{stage.endDay} DAS • {stage.description}
                      </Text>
                    </View>
                    {isSelected ? <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} /> : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {isUpdatingStage ? (
              <ActivityIndicator style={{ marginTop: 12 }} size="small" color={COLORS.primary} />
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default CropIntelligenceScreen;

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
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    padding: 6,
    marginRight: SPACING.xs,
  },
  headerTitleBox: {
    flex: 1,
  },
  headerTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  refreshBtn: {
    padding: 8,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 130, 
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    marginTop: 12,
    fontSize: FONT_SIZES.sm,
    color: COLORS.secondaryText,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  errorTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginTop: 12,
  },
  errorDesc: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 6,
  },
  emptyCard: {
    alignItems: 'center',
    padding: SPACING.xl,
    marginTop: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginTop: 12,
  },
  emptyDesc: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  cropTabsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  cropTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cropTabSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  cropTabText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  cropTabTextSelected: {
    color: COLORS.white,
  },
  riskDot: {
    marginLeft: 6,
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  riskDotText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.critical,
  },
  cropDetailCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cropCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cropHeading: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  varietyText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  dasBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  dasNumber: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: '#B45309',
  },
  dasLabel: {
    fontSize: 10,
    color: '#92400E',
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
    marginBottom: 14,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  metaPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  stageSection: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  stageHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  stageSectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondaryText,
    textTransform: 'uppercase',
  },
  stageCurrentTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginTop: 2,
  },
  confirmedTag: {
    fontSize: 11,
    fontWeight: '600',
    color: '#059669',
  },
  estimatedTag: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
  },
  confirmStageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.sm,
  },
  confirmStageBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  progressSubtext: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 4,
  },
  stagesTimeline: {
    marginTop: 12,
    borderLeftWidth: 2,
    borderLeftColor: '#E2E8F0',
    marginLeft: 6,
    paddingLeft: 12,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -19,
    marginRight: 8,
    marginTop: 2,
  },
  timelineDotCompleted: {
    backgroundColor: COLORS.primary,
  },
  timelineDotCurrent: {
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: '#D97706',
  },
  timelineDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D97706',
  },
  timelineContent: {
    flex: 1,
  },
  timelineStageName: {
    fontSize: 12,
    color: COLORS.secondaryText,
  },
  timelineStageCurrent: {
    fontWeight: '700',
    color: '#B45309',
  },
  timelineDays: {
    fontSize: 10,
    color: '#94A3B8',
  },
  weatherCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  weatherCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  weatherIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  weatherTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  weatherSource: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  weatherGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: BORDER_RADIUS.md,
  },
  weatherStatCol: {
    alignItems: 'center',
    flex: 1,
  },
  weatherStatDivider: {
    width: 1,
    height: '80%',
    backgroundColor: '#CBD5E1',
  },
  weatherStatValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  weatherStatLabel: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  sectionHeading: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  badgePill: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.critical,
  },
  noRiskCard: {
    alignItems: 'center',
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  noRiskTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.success,
    marginTop: 6,
  },
  noRiskDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  riskCard: {
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  riskCardHigh: {
    borderLeftColor: '#EA580C',
  },
  riskCardCritical: {
    borderLeftColor: '#DC2626',
    backgroundColor: '#FFFDFD',
  },
  riskHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  levelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  levelCritical: { backgroundColor: '#FEE2E2' },
  levelHigh: { backgroundColor: '#FFEDD5' },
  levelModerate: { backgroundColor: '#FEF3C7' },
  levelLow: { backgroundColor: '#DCFCE7' },
  levelBadgeText: { fontSize: 10, fontWeight: '800' },
  levelTextCritical: { color: '#991B1B' },
  levelTextHigh: { color: '#C2410C' },
  levelTextModerate: { color: '#B45309' },
  levelTextLow: { color: '#166534' },
  classificationTag: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  classificationText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  riskCardTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginBottom: 6,
  },
  riskExplanation: {
    fontSize: 12,
    color: COLORS.secondaryText,
    lineHeight: 18,
    marginBottom: 8,
  },
  observationsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  observationsText: {
    fontSize: 10.5,
    color: '#475569',
  },
  actionBox: {
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: 12,
  },
  actionBoxLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#065F46',
    marginBottom: 4,
  },
  actionBoxText: {
    fontSize: 11.5,
    color: '#047857',
    lineHeight: 17,
  },
  riskFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
    marginTop: 6,
  },
  riskSourceText: {
    fontSize: 10,
    color: '#64748B',
  },
  riskTimeText: {
    fontSize: 9.5,
    color: '#94A3B8',
    marginTop: 2,
  },
  advisoryCard: {
    padding: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  advisoryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sourceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sourceTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  advisoryDate: {
    fontSize: 10,
    color: '#94A3B8',
  },
  advisoryTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginBottom: 6,
  },
  advisoryContent: {
    fontSize: 12,
    color: COLORS.secondaryText,
    lineHeight: 18,
    marginBottom: 8,
  },
  advisoryFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 6,
    marginTop: 4,
  },
  advisoryRefText: {
    fontSize: 9,
    color: '#64748B',
  },
  advisoryVerifiedText: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 2,
  },
  scannerCtaCard: {
    padding: SPACING.md,
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  scannerCtaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scannerCtaTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  scannerCtaDesc: {
    fontSize: 11,
    color: '#166534',
    marginTop: 2,
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  modalNotice: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginBottom: 14,
    lineHeight: 16,
  },
  stageOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#F8FAFC',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stageOptionSelected: {
    backgroundColor: '#ECFDF5',
    borderColor: COLORS.primary,
  },
  stageOptionName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primaryText,
  },
  stageOptionNameSelected: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  stageOptionDays: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  weatherStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  weatherStatusLive: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  weatherStatusCached: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  weatherStatusOffline: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  weatherStatusText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  weatherStatusTextLive: {
    color: '#065F46',
  },
  weatherStatusTextCached: {
    color: '#92400E',
  },
  weatherStatusTextOffline: {
    color: '#991B1B',
  },
  forecastPeriodText: {
    fontSize: 11,
    color: '#0369A1',
    fontWeight: '600',
    marginTop: 3,
  },
  verificationBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  verVerified: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  verPartial: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  verificationText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  verTextVerified: {
    color: '#065F46',
  },
  verTextPartial: {
    color: '#92400E',
  },
  genericFallbackNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  genericFallbackNoticeText: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
    flex: 1,
  },
});
