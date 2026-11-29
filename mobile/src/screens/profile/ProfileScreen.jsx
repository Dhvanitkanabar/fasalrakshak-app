import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LanguageSelector from '../../components/common/LanguageSelector';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { getDistricts, getTalukasForDistrict } from '../../data/gujaratLocations';

export const ProfileScreen = ({ navigation: propNavigation }) => {
  const router = useRouter();
  const navigation = propNavigation || {
    navigate: (route, params) => {
      const target = '/' + route.replace(/^\//, '');
      if (params) router.push({ pathname: target, params });
      else router.push(target);
    },
  };
  const insets = useSafeAreaInsets();
  const {
    user,
    logout,
    updateUserProfile,
    addActiveCrop,
    deleteActiveCrop,
  } = useAuth();
  const { t, language } = useLanguage();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [isEditProfileVisible, setIsEditProfileVisible] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editVillage, setEditVillage] = useState(user?.village || '');
  const [editDistrict, setEditDistrict] = useState(user?.district || 'Ahmedabad');
  const [editTaluka, setEditTaluka] = useState(user?.taluka || '');
  const [editPincode, setEditPincode] = useState(user?.pincode || '');
  const [editLandSize, setEditLandSize] = useState(user?.landSize ? String(user.landSize) : '');
  const [editDeviceType, setEditDeviceType] = useState(user?.deviceType || 'smartphone');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [isAddCropVisible, setIsAddCropVisible] = useState(false);
  const [cropName, setCropName] = useState('');
  const [cropVariety, setCropVariety] = useState('');
  const [cropSowingDate, setCropSowingDate] = useState(new Date().toISOString().split('T')[0]);
  const [cropAcreage, setCropAcreage] = useState('');
  const [cropIrrigation, setCropIrrigation] = useState('drip');
  const [cropStage, setCropStage] = useState('vegetative');
  const [isSavingCrop, setIsSavingCrop] = useState(false);
  const [cropError, setCropError] = useState('');

  const districtsList = getDistricts(language);
  const talukasForSelectedDistrict = getTalukasForDistrict(editDistrict, language);

  const openEditProfile = () => {
    setEditName(user?.name || '');
    setEditVillage(user?.village || '');
    setEditDistrict(user?.district || 'Ahmedabad');
    setEditTaluka(user?.taluka || '');
    setEditPincode(user?.pincode || '');
    setEditLandSize(user?.landSize ? String(user.landSize) : '');
    setEditDeviceType(user?.deviceType || 'smartphone');
    setProfileError('');
    setIsEditProfileVisible(true);
  };

  const handleSaveProfile = async () => {
    setProfileError('');
    if (!editName.trim() || editName.trim().length < 2) {
      setProfileError('Please enter a valid full name (at least 2 letters)');
      return;
    }
    if (!editVillage.trim()) {
      setProfileError('Village name is required');
      return;
    }
    if (editPincode && !/^\d{6}$/.test(editPincode.trim())) {
      setProfileError('PIN code must be exactly 6 digits');
      return;
    }

    try {
      setIsSavingProfile(true);
      await updateUserProfile({
        name: editName.trim(),
        village: editVillage.trim(),
        district: editDistrict.trim(),
        taluka: editTaluka.trim(),
        pincode: editPincode.trim(),
        landSize: editLandSize.trim(),
        deviceType: editDeviceType,
      });
      setIsEditProfileVisible(false);
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveCrop = async () => {
    setCropError('');
    if (!cropName.trim()) {
      setCropError(t('cropName') + ' is required');
      return;
    }
    const parsedAcreage = Number(cropAcreage);
    if (isNaN(parsedAcreage) || parsedAcreage <= 0) {
      setCropError('Please enter valid acreage greater than 0');
      return;
    }
    if (!cropSowingDate) {
      setCropError('Sowing date is required');
      return;
    }

    const testDate = new Date(cropSowingDate);
    if (isNaN(testDate.getTime())) {
      setCropError('Please enter a valid date (YYYY-MM-DD)');
      return;
    }
    if (testDate > new Date(Date.now() + 24 * 60 * 60 * 1000)) {
      setCropError('Sowing date cannot be in the future');
      return;
    }

    try {
      setIsSavingCrop(true);
      await addActiveCrop({
        cropName: cropName.trim(),
        variety: cropVariety.trim(),
        sowingDate: testDate,
        acreage: parsedAcreage,
        irrigationType: cropIrrigation,
        estimatedStage: cropStage,
      });
      setCropName('');
      setCropVariety('');
      setCropAcreage('');
      setIsAddCropVisible(false);
    } catch (err) {
      setCropError(err.message || 'Failed to add crop');
    } finally {
      setIsSavingCrop(false);
    }
  };

  const handleDeleteCrop = (crop) => {
    Alert.alert(
      t('deleteCropConfirm'),
      `${t('deleteCropDesc')}\n(${crop.cropName} - ${crop.acreage} Acres)`,
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('removeFromWishlist') || 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteActiveCrop(crop.cropId || crop._id);
            } catch (e) {
              Alert.alert('Error', e.message || 'Could not remove crop');
            }
          },
        },
      ]
    );
  };

  const handleLogoutPress = () => {
    Alert.alert(
      t('logoutAction') + ' / लॉग आउट',
      t('logoutDesc'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('logoutAction'),
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoggingOut(true);
              await logout();
            } catch (err) {
              console.warn('Logout error:', err);
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const activeCrops = user?.activeCrops || [];
  const userComm = user?.communication || {};
  const userChannels = userComm?.channels || {};
  const consentedCount = [
    userChannels?.push?.enabled,
    userChannels?.whatsapp?.consented,
    userChannels?.sms?.consented,
    userChannels?.voice?.consented,
  ].filter(Boolean).length;

  const quickCropPicks = [
    { label: 'Cotton / કપાસ', name: 'Cotton' },
    { label: 'Groundnut / મગફળી', name: 'Groundnut' },
    { label: 'Wheat / ઘઉં', name: 'Wheat' },
    { label: 'Cumin / જીરું', name: 'Cumin' },
    { label: 'Castor / દિવેલા', name: 'Castor' },
    { label: 'Paddy / ડાંગર', name: 'Paddy' },
  ];

  const stageOptions = [
    { id: 'sowing', label: t('stageSowing') },
    { id: 'vegetative', label: t('stageVegetative') },
    { id: 'flowering', label: t('stageFlowering') },
    { id: 'fruiting', label: t('stageFruiting') },
    { id: 'maturity', label: t('stageMaturity') },
    { id: 'harvesting', label: t('stageHarvesting') },
  ];

  const irrigationOptions = [
    { id: 'drip', label: t('irrigationDrip') },
    { id: 'sprinkler', label: t('irrigationSprinkler') },
    { id: 'flood', label: t('irrigationFlood') },
    { id: 'rainfed', label: t('irrigationRainfed') },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Card style={styles.profileHeaderCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarLetter}>
              {user?.name ? user.name.charAt(0).toUpperCase() : '🌾'}
            </Text>
          </View>
          <Text style={styles.farmerName}>{user?.name || 'Kisan Sahayak'}</Text>
          <Text style={styles.farmerMobile}>📱 +91 {user?.mobile || '----------'}</Text>

          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={14} color="#059669" />
            <Text style={styles.verifiedText}>{t('verifiedFarmer')}</Text>
          </View>
        </Card>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>{t('farmDetails')}</Text>
          <TouchableOpacity style={styles.editLinkBtn} onPress={openEditProfile} activeOpacity={0.7}>
            <Ionicons name="create-outline" size={14} color={COLORS.primary} />
            <Text style={styles.editLinkText}>{t('editProfile')}</Text>
          </TouchableOpacity>
        </View>

        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.detailIconBox}>
              <Ionicons name="home-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.detailTextCol}>
              <Text style={styles.detailLabel}>Village / गाँव / ગામ</Text>
              <Text style={styles.detailValue}>{user?.village || 'Not specified'}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIconBox}>
              <Ionicons name="map-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.detailTextCol}>
              <Text style={styles.detailLabel}>Taluka & District / તાલુકો અને જિલ્લો</Text>
              <Text style={styles.detailValue}>
                {user?.taluka ? `${user.taluka}, ` : ''}{user?.district || 'Gujarat'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIconBox}>
              <Ionicons name="pin-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.detailTextCol}>
              <Text style={styles.detailLabel}>PIN Code & State / પિન કોડ અને રાજ્ય</Text>
              <Text style={styles.detailValue}>
                {user?.pincode ? `${user.pincode}, ` : ''}{user?.state || 'Gujarat, India'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIconBox}>
              <Ionicons name="pie-chart-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.detailTextCol}>
              <Text style={styles.detailLabel}>Land Holding / જમીનનું કદ</Text>
              <Text style={styles.detailValue}>
                {user?.landSize ? `${user.landSize} Acres` : 'Small / Marginal Farm'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <View style={styles.detailIconBox}>
              <Ionicons name="phone-portrait-outline" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.detailTextCol}>
              <Text style={styles.detailLabel}>Device Type / ફોન પ્રકાર</Text>
              <Text style={styles.detailValue}>
                {user?.deviceType === 'basic_phone'
                  ? t('deviceBasicPhone')
                  : user?.deviceType === 'shared_phone'
                  ? t('deviceSharedPhone')
                  : t('deviceSmartphone')}
              </Text>
            </View>
          </View>
        </Card>

        <View style={styles.sectionHeaderRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.sectionTitle}>{t('activeCropsTitle')}</Text>
            <View style={styles.countPill}>
              <Text style={styles.countPillText}>{activeCrops.length}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.addCropBtn}
            onPress={() => {
              setCropError('');
              setIsAddCropVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={16} color={COLORS.white} />
            <Text style={styles.addCropBtnText}>{t('addCropBtn')}</Text>
          </TouchableOpacity>
        </View>

        {activeCrops.length === 0 ? (
          <Card style={styles.emptyCropsCard}>
            <Ionicons name="leaf-outline" size={36} color="#A7F3D0" />
            <Text style={styles.emptyCropsTitle}>{t('noActiveCrops')}</Text>
            <TouchableOpacity
              style={styles.emptyCtaBtn}
              onPress={() => setIsAddCropVisible(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="add-circle-outline" size={16} color={COLORS.primaryDark} />
              <Text style={styles.emptyCtaText}>{t('addCropBtn')}</Text>
            </TouchableOpacity>
          </Card>
        ) : (
          <View style={styles.cropsList}>
            {activeCrops.map((crop) => (
              <Card key={crop.cropId || crop._id} style={styles.cropCard}>
                <View style={styles.cropCardHeader}>
                  <View style={styles.cropIconBox}>
                    <Ionicons name="leaf" size={18} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cropTitle}>{crop.cropName}</Text>
                    {crop.variety ? (
                      <Text style={styles.cropVariety}>
                        {t('variety')}: {crop.variety}
                      </Text>
                    ) : null}
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteCrop(crop)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>

                <View style={styles.cropBadgeRow}>
                  <View style={styles.cropPill}>
                    <Ionicons name="expand-outline" size={12} color={COLORS.primaryDark} />
                    <Text style={styles.cropPillText}>{crop.acreage} Acres</Text>
                  </View>
                  <View style={[styles.cropPill, { backgroundColor: '#FEF3C7' }]}>
                    <Ionicons name="trending-up-outline" size={12} color="#D97706" />
                    <Text style={[styles.cropPillText, { color: '#B45309' }]}>
                      {crop.estimatedStage || 'Vegetative'}
                    </Text>
                  </View>
                  {crop.irrigationType ? (
                    <View style={[styles.cropPill, { backgroundColor: '#E0F2FE' }]}>
                      <Ionicons name="water-outline" size={12} color="#0284C7" />
                      <Text style={[styles.cropPillText, { color: '#0369A1' }]}>
                        {crop.irrigationType}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {crop.sowingDate ? (
                  <Text style={styles.sowingDateText}>
                    🗓️ {t('sowingDate')}: {new Date(crop.sowingDate).toLocaleDateString()}
                  </Text>
                ) : null}

                <TouchableOpacity
                  style={styles.cropIntelligenceBtn}
                  onPress={() => navigation.navigate('CropIntelligence', { initialCropId: crop.cropId || crop._id })}
                  activeOpacity={0.8}
                >
                  <Ionicons name="shield-checkmark" size={14} color={COLORS.primary} />
                  <Text style={styles.cropIntelligenceBtnText}>{t('viewCropIntelligence')}</Text>
                  <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
                </TouchableOpacity>
              </Card>
            ))}
          </View>
        )}

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Farm Services & Subsidies</Text>
        </View>

        <Card style={{ padding: 0, overflow: 'hidden', marginBottom: SPACING.md }}>
          <TouchableOpacity
            style={styles.serviceItemRow}
            onPress={() => navigation.navigate('GovernmentSchemes')}
            activeOpacity={0.7}
          >
            <View style={[styles.serviceIconCircle, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="business" size={18} color="#1E40AF" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.serviceItemTitle}>{t('schemesPortalTitle')}</Text>
              <Text style={styles.serviceItemDesc}>PM-KISAN, i-Khedut, PMFBY & Subsidies</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
          </TouchableOpacity>

          <View style={styles.serviceDivider} />

          <TouchableOpacity
            style={styles.serviceItemRow}
            onPress={() => navigation.navigate('SavedSchemes')}
            activeOpacity={0.7}
          >
            <View style={[styles.serviceIconCircle, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="bookmark" size={18} color="#059669" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.serviceItemTitle}>{t('savedSchemesTitle')}</Text>
              <Text style={styles.serviceItemDesc}>Checklists, application notes & reference numbers</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
          </TouchableOpacity>

          <View style={styles.serviceDivider} />

          <TouchableOpacity
            style={styles.serviceItemRow}
            onPress={() => navigation.navigate('InputVerification')}
            activeOpacity={0.7}
          >
            <View style={[styles.serviceIconCircle, { backgroundColor: '#F0FDFA' }]}>
              <Ionicons name="shield-checkmark" size={18} color="#0D9488" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.serviceItemTitle}>{t('inputVerificationTitle')}</Text>
              <Text style={styles.serviceItemDesc}>Verify seeds, FCO fertilizers & CIBRC pesticides</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
          </TouchableOpacity>

          <View style={styles.serviceDivider} />

          <TouchableOpacity
            style={styles.serviceItemRow}
            onPress={() => navigation.navigate('MarketDashboard')}
            activeOpacity={0.7}
          >
            <View style={[styles.serviceIconCircle, { backgroundColor: '#F0FDF4' }]}>
              <Ionicons name="trending-up" size={18} color="#15803D" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.serviceItemTitle}>{t('mandiBhavTitle')}</Text>
              <Text style={styles.serviceItemDesc}>{t('mandiBhavSubtitle')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
          </TouchableOpacity>

          <View style={styles.serviceDivider} />

          <TouchableOpacity
            style={styles.serviceItemRow}
            onPress={() => navigation.navigate('MarketWatchlist')}
            activeOpacity={0.7}
          >
            <View style={[styles.serviceIconCircle, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="bookmark-outline" size={18} color="#2563EB" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.serviceItemTitle}>{t('watchlistTitle')}</Text>
              <Text style={styles.serviceItemDesc}>{t('watchlistSubtitle')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
          </TouchableOpacity>

          <View style={styles.serviceDivider} />

          <TouchableOpacity
            style={styles.serviceItemRow}
            onPress={() => navigation.navigate('StorageLogisticsDashboard')}
            activeOpacity={0.7}
          >
            <View style={[styles.serviceIconCircle, { backgroundColor: '#F0F9FF' }]}>
              <Ionicons name="cube-outline" size={18} color="#0284C7" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.serviceItemTitle}>{t('storageLogisticsTitle')}</Text>
              <Text style={styles.serviceItemDesc}>{t('storageLogisticsSubtitle')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
          </TouchableOpacity>
        </Card>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>{t('commSettingsTitle')}</Text>
        </View>

        <TouchableOpacity
          style={styles.commCard}
          onPress={() => navigation.navigate('CommunicationPreferences')}
          activeOpacity={0.8}
        >
          <View style={styles.commIconBox}>
            <Ionicons name="notifications-circle" size={24} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.commTitle}>{t('commSettingsTitle')}</Text>
            <Text style={styles.commDesc}>
              {userComm?.preferredPrimaryChannel?.toUpperCase() || 'PUSH'} • {consentedCount}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.commCard, { marginTop: 8 }]}
          onPress={() => navigation.navigate('NotificationCenter')}
          activeOpacity={0.8}
        >
          <View style={[styles.commIconBox, { backgroundColor: '#DCFCE7' }]}>
            <Ionicons name="notifications-outline" size={22} color="#15803D" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.commTitle}>{t('notificationCenterTitle')}</Text>
            <Text style={styles.commDesc}>{t('notificationCenterSubtitle')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.commCard, { marginTop: 8 }]}
          onPress={() => navigation.navigate('CommunicationHistory')}
          activeOpacity={0.8}
        >
          <View style={[styles.commIconBox, { backgroundColor: '#E0F2FE' }]}>
            <Ionicons name="time-outline" size={22} color="#0284C7" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.commTitle}>{t('commHistoryTitle')}</Text>
            <Text style={styles.commDesc}>{t('commHistorySubtitle')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.commCard, { marginTop: 8 }]}
          onPress={() => navigation.navigate('VoiceAssistant')}
          activeOpacity={0.8}
        >
          <View style={[styles.commIconBox, { backgroundColor: '#FEF3C7' }]}>
            <Ionicons name="mic-outline" size={22} color="#D97706" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.commTitle}>{t('voiceAssistantTitle')}</Text>
            <Text style={styles.commDesc}>{t('voiceAssistantSubtitle')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
        </TouchableOpacity>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>App Language / ભાષા પસંદગી</Text>
        </View>

        <Card style={styles.languageCard}>
          <View style={styles.prefRow}>
            <View style={styles.prefLeft}>
              <Ionicons name="language-outline" size={20} color={COLORS.primary} />
              <View>
                <Text style={styles.prefTitle}>Language / ભાષા / भाषा</Text>
                <Text style={styles.prefDesc}>English, Hindi, and Gujarati</Text>
              </View>
            </View>
            <LanguageSelector />
          </View>
        </Card>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>{t('helpCenter')}</Text>
        </View>

        <TouchableOpacity
          style={styles.helplineCard}
          onPress={() => Linking.openURL('tel:18001801551')}
          activeOpacity={0.8}
        >
          <View style={styles.helplineIconCircle}>
            <Ionicons name="call" size={22} color="#059669" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.helplineTitle}>Kisan Call Center (Toll-Free)</Text>
            <Text style={styles.helplineDesc}>1800-180-1551 (6:00 AM to 10:00 PM)</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#059669" />
        </TouchableOpacity>

        <View style={styles.actionSection}>
          <Button
            title={t('logoutAction')}
            onPress={handleLogoutPress}
            variant="outline"
            loading={isLoggingOut}
            icon={<Ionicons name="log-out-outline" size={18} color={COLORS.error} />}
            textStyle={{ color: COLORS.error }}
            style={styles.logoutBtn}
          />
        </View>

        <Text style={styles.versionText}>
          KisanDost Mobile v2.0.0
        </Text>
      </ScrollView>

      <Modal visible={isEditProfileVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('editProfile')}</Text>
              <TouchableOpacity onPress={() => setIsEditProfileVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.primaryText} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {profileError ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorText}>{profileError}</Text>
                </View>
              ) : null}

              <Text style={styles.inputLabel}>{t('fullName')}</Text>
              <TextInput
                style={styles.inputField}
                value={editName}
                onChangeText={setEditName}
                placeholder={t('fullNamePlaceholder')}
              />

              <Text style={styles.inputLabel}>{t('village')}</Text>
              <TextInput
                style={styles.inputField}
                value={editVillage}
                onChangeText={setEditVillage}
                placeholder={t('villagePlaceholder')}
              />

              <Text style={styles.inputLabel}>{t('district')} ({t('allGujaratDistricts')})</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {districtsList.map((d) => {
                  const distName = d.name || d.rawName || d.id;
                  const isSelected = (editDistrict || '').trim().toLowerCase() === distName.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={d.id}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      onPress={() => {
                        setEditDistrict(distName);
                        setEditTaluka('');
                      }}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {language === 'gu' ? (d.nameGu || distName) : language === 'hi' ? (d.nameHi || distName) : distName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={styles.inputLabel}>{t('taluka')}</Text>
              {talukasForSelectedDistrict.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                  {talukasForSelectedDistrict.map((tk) => {
                    const talukaName = tk.name || tk.rawName || tk.id;
                    const isSelected = (editTaluka || '').trim().toLowerCase() === talukaName.toLowerCase();
                    return (
                      <TouchableOpacity
                        key={tk.id}
                        style={[styles.chip, isSelected && styles.chipSelected]}
                        onPress={() => setEditTaluka(talukaName)}
                      >
                        <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                          {language === 'gu' ? (tk.nameGu || talukaName) : language === 'hi' ? (tk.nameHi || talukaName) : talukaName}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              ) : (
                <TextInput
                  style={styles.inputField}
                  value={editTaluka}
                  onChangeText={setEditTaluka}
                  placeholder={t('talukaPlaceholder')}
                />
              )}

              <Text style={styles.inputLabel}>{t('pincode')}</Text>
              <TextInput
                style={styles.inputField}
                value={editPincode}
                onChangeText={setEditPincode}
                placeholder={t('pincodePlaceholder')}
                keyboardType="numeric"
                maxLength={6}
              />

              <Text style={styles.inputLabel}>{t('landSize')}</Text>
              <TextInput
                style={styles.inputField}
                value={editLandSize}
                onChangeText={setEditLandSize}
                placeholder={t('landSizePlaceholder')}
                keyboardType="numeric"
              />

              <Text style={styles.inputLabel}>{t('deviceType')}</Text>
              <View style={styles.deviceTypeRow}>
                {['smartphone', 'basic_phone', 'shared_phone'].map((dev) => (
                  <TouchableOpacity
                    key={dev}
                    style={[styles.devChip, editDeviceType === dev && styles.devChipSelected]}
                    onPress={() => setEditDeviceType(dev)}
                  >
                    <Text style={[styles.devChipText, editDeviceType === dev && styles.devChipTextSelected]}>
                      {dev === 'basic_phone' ? 'Keypad' : dev === 'shared_phone' ? 'Shared' : 'Smart'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalBtnRow}>
              <Button
                title={t('saveChanges')}
                onPress={handleSaveProfile}
                loading={isSavingProfile}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={isAddCropVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('addNewCrop')}</Text>
              <TouchableOpacity onPress={() => setIsAddCropVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.primaryText} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {cropError ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorText}>{cropError}</Text>
                </View>
              ) : null}

              <Text style={styles.inputLabel}>{t('cropName')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {quickCropPicks.map((cp) => (
                  <TouchableOpacity
                    key={cp.name}
                    style={[styles.chip, cropName === cp.name && styles.chipSelected]}
                    onPress={() => setCropName(cp.name)}
                  >
                    <Text style={[styles.chipText, cropName === cp.name && styles.chipTextSelected]}>
                      {cp.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <TextInput
                style={styles.inputField}
                value={cropName}
                onChangeText={setCropName}
                placeholder={t('cropNamePlaceholder')}
              />

              <Text style={styles.inputLabel}>{t('variety')}</Text>
              <TextInput
                style={styles.inputField}
                value={cropVariety}
                onChangeText={setCropVariety}
                placeholder={t('varietyPlaceholder')}
              />

              <Text style={styles.inputLabel}>{t('acreage')}</Text>
              <TextInput
                style={styles.inputField}
                value={cropAcreage}
                onChangeText={setCropAcreage}
                placeholder={t('acreagePlaceholder')}
                keyboardType="numeric"
              />

              <Text style={styles.inputLabel}>{t('sowingDate')} (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.inputField}
                value={cropSowingDate}
                onChangeText={setCropSowingDate}
                placeholder="2026-10-15"
              />

              <Text style={styles.inputLabel}>{t('cropStage')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {stageOptions.map((stg) => (
                  <TouchableOpacity
                    key={stg.id}
                    style={[styles.chip, cropStage === stg.id && styles.chipSelected]}
                    onPress={() => setCropStage(stg.id)}
                  >
                    <Text style={[styles.chipText, cropStage === stg.id && styles.chipTextSelected]}>
                      {stg.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>{t('irrigationType')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {irrigationOptions.map((irr) => (
                  <TouchableOpacity
                    key={irr.id}
                    style={[styles.chip, cropIrrigation === irr.id && styles.chipSelected]}
                    onPress={() => setCropIrrigation(irr.id)}
                  >
                    <Text style={[styles.chipText, cropIrrigation === irr.id && styles.chipTextSelected]}>
                      {irr.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </ScrollView>

            <View style={styles.modalBtnRow}>
              <Button
                title={t('addNewCrop')}
                onPress={handleSaveCrop}
                loading={isSavingCrop}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  profileHeaderCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    marginVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    ...SHADOWS.card,
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: '#86EFAC',
  },
  avatarLetter: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  farmerName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  farmerMobile: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 2,
    fontWeight: '600',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    marginTop: SPACING.sm,
    gap: 5,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: 0.2,
  },
  countPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  countPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  editLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  detailsCard: {
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    marginVertical: 2,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  detailIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  detailTextCol: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 4,
  },
  addCropBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.md,
    gap: 4,
  },
  addCropBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
  },
  emptyCropsCard: {
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: '#F8FAFC',
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    marginVertical: 4,
  },
  emptyCropsTitle: {
    fontSize: 11,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 16,
  },
  emptyCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  emptyCtaText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  cropsList: {
    gap: 8,
    marginVertical: 4,
  },
  cropCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cropCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cropIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cropTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  cropVariety: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  cropBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  cropPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.sm,
  },
  cropPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  sowingDateText: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 6,
  },
  serviceItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  serviceIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceItemTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  serviceItemDesc: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  serviceDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginLeft: 56,
  },
  commCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginVertical: 8,
    gap: 12,
  },
  commIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  commDesc: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  languageCard: {
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  prefTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  prefDesc: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 1,
  },
  helplineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginVertical: 8,
    gap: 12,
  },
  helplineIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  helplineTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: '#065F46',
  },
  helplineDesc: {
    fontSize: 11,
    color: '#047857',
    marginTop: 1,
  },
  actionSection: {
    marginTop: SPACING.lg,
  },
  logoutBtn: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: SPACING.md,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  modalTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 8,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: 8,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '600',
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.secondaryText,
    marginTop: 8,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  inputField: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
  },
  chipsScroll: {
    marginVertical: 4,
  },
  chip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipSelected: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  chipText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#065F46',
    fontWeight: '800',
  },
  deviceTypeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  devChip: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  devChipSelected: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  devChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  devChipTextSelected: {
    color: '#065F46',
    fontWeight: '800',
  },
  modalBtnRow: {
    marginTop: SPACING.md,
  },
  cropIntelligenceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDF4',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  cropIntelligenceBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    flex: 1,
    marginLeft: 6,
  },
});

export default ProfileScreen;
