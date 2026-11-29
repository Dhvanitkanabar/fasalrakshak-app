import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
  Animated,
  Dimensions,
  Platform,
  Linking,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { useLanguage } from '../../contexts/LanguageContext';
import { diseaseService } from '../../services/diseaseService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const FRAME_SIZE = Math.min(SCREEN_WIDTH * 0.76, 280);

const CROP_HINTS = [
  'All Crops',
  'Tomato',
  'Potato',
  'Wheat',
  'Cotton',
  'Corn',
  'Apple',
  'Grape',
  'Rice',
  'Chili',
];

export const ScannerScreen = ({ navigation: propNavigation }) => {
  const router = useRouter();
  const navigation = propNavigation;
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const [isFocused, setIsFocused] = useState(true);

  useEffect(() => {
    if (navigation && typeof navigation.addListener === 'function') {
      const unsubFocus = navigation.addListener('focus', () => setIsFocused(true));
      const unsubBlur = navigation.addListener('blur', () => setIsFocused(false));
      return () => {
        if (typeof unsubFocus === 'function') unsubFocus();
        if (typeof unsubBlur === 'function') unsubBlur();
      };
    }
  }, [navigation]);

  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  const [capturedAsset, setCapturedAsset] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [facing, setFacing] = useState('back');
  const [torch, setTorch] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const scanBeamAnim = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let loop;
    if (isFocused && !capturedAsset) {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scanBeamAnim, {
            toValue: 1,
            duration: 2200,
            useNativeDriver: true,
          }),
          Animated.timing(scanBeamAnim, {
            toValue: 0,
            duration: 2200,
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
    }
    return () => {
      if (loop) loop.stop();
    };
  }, [isFocused, capturedAsset, scanBeamAnim]);

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.03,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [pulseAnim]);

  const handleCapturePhoto = async () => {
    if (!cameraRef.current || isCapturing) return;

    try {
      setIsCapturing(true);

      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 0.9, duration: 60, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 0, duration: 160, useNativeDriver: true }),
      ]).start();

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: false,
      });

      if (photo && photo.uri) {
        setCapturedAsset({
          uri: photo.uri,
          fileName: `leaf_${Date.now()}.jpg`,
          mimeType: 'image/jpeg',
          fileSize: photo.fileSize || null,
        });
      }
    } catch (err) {
      console.warn('Camera capture error:', err);
      Alert.alert(
        'Capture Notice / फोटो त्रुटि',
        'Could not capture leaf photo. Please hold steady and try again.'
      );
    } finally {
      setIsCapturing(false);
    }
  };

  const handlePickFromGallery = async () => {
    try {
      const response = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.85,
      });

      if (!response.canceled && response.assets && response.assets.length > 0) {
        const asset = response.assets[0];
        setCapturedAsset(asset);
      }
    } catch (err) {
      console.warn('Gallery pick error:', err);
      Alert.alert('Gallery Error', 'Failed to pick photo from gallery.');
    }
  };

  const toggleTorch = () => {
    setTorch((prev) => !prev);
  };

  const toggleFacing = () => {
    setFacing((prev) => (prev === 'back' ? 'front' : 'back'));
  };

  const handleCloseScanner = () => {
    if (navigation && typeof navigation.canGoBack === 'function' && navigation.canGoBack()) {
      navigation.goBack();
    } else if (navigation && typeof navigation.navigate === 'function') {
      navigation.navigate('Home');
    } else if (router) {
      router.navigate('/(drawer)/(tabs)');
    }
  };

  const openAppSettings = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  };

  const handleAnalyze = async () => {
    if (!capturedAsset || isAnalyzing) return;

    try {
      setIsAnalyzing(true);
      const cropParam = selectedCrop === 'All Crops' ? '' : selectedCrop;
      const prediction = await diseaseService.predictDisease(capturedAsset, cropParam);

      if (navigation && typeof navigation.navigate === 'function') {
        navigation.navigate('DiseaseResult', {
          result: prediction,
          imageUri: capturedAsset.uri,
        });
      } else if (router) {
        router.push({
          pathname: '/DiseaseResult',
          params: {
            result: JSON.stringify(prediction),
            imageUri: capturedAsset.uri,
          },
        });
      }
    } catch (err) {
      console.warn('Diagnosis failed:', err);
      Alert.alert(
        'Diagnosis Notice / निदान सूचना',
        err.message || 'Could not analyze leaf photo. Please verify image clarity and network connection.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Initializing Leaf Camera Engine...</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionSafeArea}>
        <View style={styles.permissionCard}>
          <View style={styles.permissionBadge}>
            <Ionicons name="camera" size={48} color={COLORS.primary} />
          </View>
          <Text style={styles.permissionTitle}>{t('cameraPermTitle')}</Text>
          <Text style={styles.permissionSubtitleHindi}>कैमरा अनुमति आवश्यक है</Text>
          <Text style={styles.permissionDesc}>{t('cameraPermDesc')}</Text>

          <View style={styles.permissionActionGroup}>
            <Button
              title={t('grantCameraPerm')}
              onPress={requestPermission}
              variant="primary"
              style={styles.permMainBtn}
              icon={<Ionicons name="shield-checkmark" size={18} color={COLORS.white} />}
            />

            <Button
              title={t('pickGallery')}
              onPress={handlePickFromGallery}
              variant="outline"
              style={styles.permSecondaryBtn}
              icon={<Ionicons name="images" size={18} color={COLORS.primary} />}
            />

            <TouchableOpacity
              onPress={openAppSettings}
              style={styles.settingsLinkBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="settings-outline" size={14} color={COLORS.secondaryText} />
              <Text style={styles.settingsLinkText}>Open App Settings</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (capturedAsset) {
    return (
      <SafeAreaView style={styles.previewSafeArea}>
        <ScrollView
          contentContainerStyle={styles.previewScroll}
          showsVerticalScrollIndicator={false}
        >
          
          <View style={styles.previewTopBar}>
            <TouchableOpacity
              style={styles.previewCloseBtn}
              onPress={() => setCapturedAsset(null)}
              activeOpacity={0.7}
              disabled={isAnalyzing}
            >
              <Ionicons name="arrow-back" size={22} color={COLORS.primaryText} />
            </TouchableOpacity>
            <Text style={styles.previewTitle}>{t('reviewPhoto')}</Text>
            <View style={{ width: 38 }} />
          </View>

          <View style={styles.previewFrame}>
            <Image
              source={{ uri: capturedAsset.uri }}
              style={styles.previewImage}
              resizeMode="cover"
            />
            {isAnalyzing && (
              <View style={styles.analyzingOverlay}>
                <View style={styles.analyzingPill}>
                  <ActivityIndicator size="small" color="#86EFAC" />
                  <Text style={styles.analyzingPillText}>AI Diagnosis Active</Text>
                </View>
                <Text style={styles.analyzingMainText}>{t('analyzingAiWait')}</Text>
                <Text style={styles.analyzingHindiText}>
                  47 फसल रोगों में त्वरित निदान किया जा रहा है...
                </Text>
              </View>
            )}
          </View>

          <Card style={styles.cropSelectorCard}>
            <View style={styles.cropCardHeader}>
              <Ionicons name="leaf" size={16} color={COLORS.primary} />
              <Text style={styles.cropSelectorTitle}>{t('cropOptional')}</Text>
            </View>
            <Text style={styles.cropSelectorSubtitle}>
              Specifying your crop improves AI classification accuracy.
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cropChipsRow}
            >
              {CROP_HINTS.map((c) => {
                const isSelected = selectedCrop === c || (!selectedCrop && c === 'All Crops');
                return (
                  <TouchableOpacity
                    key={c}
                    style={[styles.cropChip, isSelected && styles.cropChipActive]}
                    onPress={() => setSelectedCrop(c)}
                    activeOpacity={0.7}
                    disabled={isAnalyzing}
                  >
                    <Text
                      style={[styles.cropChipText, isSelected && styles.cropChipTextActive]}
                    >
                      {c}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Card>

          <View style={styles.previewActions}>
            <Button
              title={t('analyzeLeafAI')}
              onPress={handleAnalyze}
              variant="primary"
              loading={isAnalyzing}
              icon={<Ionicons name="sparkles" size={18} color={COLORS.white} />}
              style={styles.analyzeBtn}
            />

            <Button
              title={t('retakePhoto')}
              onPress={() => setCapturedAsset(null)}
              variant="outline"
              disabled={isAnalyzing}
              icon={<Ionicons name="camera-reverse" size={18} color={COLORS.primary} />}
              style={styles.retakeBtn}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const beamTranslateY = scanBeamAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, FRAME_SIZE - 4],
  });

  const bottomBarPadding = Math.max(insets.bottom + 16, 32);

  return (
    <View style={styles.cameraRoot}>
      
      {isFocused ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          enableTorch={torch}
          onCameraReady={() => setIsCameraReady(true)}
          mode="picture"
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }]} />
      )}

      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          styles.shutterFlash,
          { opacity: flashAnim },
        ]}
      />

      <SafeAreaView style={styles.overlayContainer} pointerEvents="box-none">
        
        <View style={styles.topControlBar}>
          <TouchableOpacity
            style={styles.circleControlBtn}
            onPress={handleCloseScanner}
            activeOpacity={0.7}
            accessibilityLabel="Close Scanner"
          >
            <Ionicons name="close" size={24} color={COLORS.white} />
          </TouchableOpacity>

          <View style={styles.topTitleBadge}>
            <View style={styles.activePulsingDot} />
            <Text style={styles.topTitleBadgeText}>MobileNet v3 AI Vision</Text>
          </View>

          <TouchableOpacity
            style={[styles.circleControlBtn, torch && styles.circleControlBtnActive]}
            onPress={toggleTorch}
            activeOpacity={0.7}
            accessibilityLabel="Toggle Torch"
          >
            <Ionicons
              name={torch ? 'flash' : 'flash-off'}
              size={20}
              color={torch ? '#FCD34D' : COLORS.white}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.centerViewport} pointerEvents="box-none">
          <Animated.View
            style={[
              styles.targetFrame,
              { width: FRAME_SIZE, height: FRAME_SIZE },
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            
            <View style={[styles.cornerBracket, styles.bracketTL]} />
            <View style={[styles.cornerBracket, styles.bracketTR]} />
            <View style={[styles.cornerBracket, styles.bracketBL]} />
            <View style={[styles.cornerBracket, styles.bracketBR]} />

            {isCameraReady && (
              <Animated.View
                style={[
                  styles.laserBeam,
                  { width: FRAME_SIZE - 8 },
                  { transform: [{ translateY: beamTranslateY }] },
                ]}
              />
            )}
          </Animated.View>

          <View style={styles.guidancePill}>
            <Ionicons name="scan-outline" size={14} color="#86EFAC" />
            <Text style={styles.guidanceText}>{t('alignLeaf')}</Text>
          </View>
        </View>

        <View style={[styles.bottomControlBar, { paddingBottom: bottomBarPadding }]}>
          
          <TouchableOpacity
            style={styles.sideActionBtn}
            onPress={handlePickFromGallery}
            activeOpacity={0.7}
            disabled={isCapturing}
            accessibilityLabel="Select from Gallery"
          >
            <View style={styles.sideActionIconCircle}>
              <Ionicons name="images" size={22} color={COLORS.white} />
            </View>
            <Text style={styles.sideActionLabel}>{t('pickGallery')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.shutterRing, isCapturing && styles.shutterRingCapturing]}
            onPress={handleCapturePhoto}
            activeOpacity={0.8}
            disabled={isCapturing}
            accessibilityLabel="Capture Leaf Photo"
          >
            <View style={styles.shutterCore} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sideActionBtn}
            onPress={toggleFacing}
            activeOpacity={0.7}
            disabled={isCapturing}
            accessibilityLabel="Flip Camera"
          >
            <View style={styles.sideActionIconCircle}>
              <Ionicons name="camera-reverse" size={22} color={COLORS.white} />
            </View>
            <Text style={styles.sideActionLabel}>{t('flipCamera')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  cameraRoot: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
  },
  shutterFlash: {
    backgroundColor: '#FFFFFF',
    zIndex: 99,
  },
  overlayContainer: {
    flex: 1,
    justifyContent: 'space-between',
    zIndex: 10,
  },

  topControlBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: Platform.OS === 'android' ? SPACING.md : SPACING.xs,
  },
  circleControlBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(10, 38, 26, 0.75)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleControlBtnActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.45)',
    borderColor: '#FCD34D',
  },
  topTitleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 38, 26, 0.85)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.4)',
    gap: 7,
  },
  activePulsingDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#4ADE80',
  },
  topTitleBadgeText: {
    color: '#D1FAE5',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  centerViewport: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetFrame: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cornerBracket: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderColor: '#4ADE80',
  },
  bracketTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 12,
  },
  bracketTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 12,
  },
  bracketBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 12,
  },
  bracketBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 12,
  },
  laserBeam: {
    position: 'absolute',
    top: 0,
    height: 2.5,
    backgroundColor: '#4ADE80',
    shadowColor: '#4ADE80',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 10,
    elevation: 6,
  },
  guidancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 38, 26, 0.85)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.full,
    marginTop: SPACING.md,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.3)',
  },
  guidanceText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },

  bottomControlBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    backgroundColor: 'rgba(8, 28, 19, 0.82)', 
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderTopColor: 'rgba(74, 222, 128, 0.2)',
  },
  sideActionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
  },
  sideActionIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  sideActionLabel: {
    color: '#D1FAE5',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
  shutterRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 4.5,
    borderColor: '#4ADE80',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(74, 222, 128, 0.2)',
    ...SHADOWS.glow,
  },
  shutterRingCapturing: {
    borderColor: '#86EFAC',
    transform: [{ scale: 0.94 }],
  },
  shutterCore: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: COLORS.white,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  permissionSafeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  permissionCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  permissionBadge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: '#86EFAC',
  },
  permissionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: COLORS.darkGreen,
    textAlign: 'center',
  },
  permissionSubtitleHindi: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 2,
  },
  permissionDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 18,
  },
  permissionActionGroup: {
    width: '100%',
    marginTop: SPACING.lg,
    gap: 10,
  },
  permMainBtn: {
    width: '100%',
  },
  permSecondaryBtn: {
    width: '100%',
  },
  settingsLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 5,
  },
  settingsLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondaryText,
    textDecorationLine: 'underline',
  },

  previewSafeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  previewScroll: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xxl,
  },
  previewTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  previewCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  previewTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  previewFrame: {
    height: 320,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    backgroundColor: '#000',
    marginVertical: SPACING.sm,
    position: 'relative',
    borderWidth: 1.5,
    borderColor: '#BBF7D0',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 38, 26, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  analyzingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(35, 139, 87, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    gap: 6,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  analyzingPillText: {
    color: '#86EFAC',
    fontSize: 11,
    fontWeight: '700',
  },
  analyzingMainText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    textAlign: 'center',
  },
  analyzingHindiText: {
    color: '#BBF7D0',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  cropSelectorCard: {
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    marginVertical: SPACING.xs,
  },
  cropCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  cropSelectorTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  cropSelectorSubtitle: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginBottom: SPACING.sm,
  },
  cropChipsRow: {
    gap: 8,
  },
  cropChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cropChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: '#4ADE80',
  },
  cropChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  cropChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  previewActions: {
    marginTop: SPACING.md,
    gap: 10,
  },
  analyzeBtn: {
    height: 50,
  },
  retakeBtn: {
    height: 46,
  },
});

export default ScannerScreen;
