import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  Image,
  Animated,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { soilService } from '../../services/soilService';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';

const { width } = Dimensions.get('window');

const CROPS = [
  { id: 'Wheat', label: 'Wheat', icon: '🌾' },
  { id: 'Paddy (Rice)', label: 'Paddy', icon: '🍚' },
  { id: 'Cotton', label: 'Cotton', icon: '☁️' },
  { id: 'Maize', label: 'Maize', icon: '🌽' },
  { id: 'Mustard', label: 'Mustard', icon: '🌿' },
  { id: 'Groundnut', label: 'Groundnut', icon: '🥜' },
  { id: 'Sugarcane', label: 'Sugarcane', icon: '🎋' },
  { id: 'Vegetables', label: 'Vegetables', icon: '🥦' },
  { id: 'General', label: 'General', icon: '🌱' },
];

const SOIL_TYPES = [
  'Alluvial',
  'Black (Regur)',
  'Red',
  'Clayey Loam',
  'Sandy',
];

export const SoilReportScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('manual');

  const [nitrogen, setNitrogen] = useState(280);
  const [phosphorus, setPhosphorus] = useState(35);
  const [potassium, setPotassium] = useState(200);
  const [pH, setPH] = useState(7.0);
  const [organicCarbon, setOrganicCarbon] = useState(0.65);
  const [selectedCrop, setSelectedCrop] = useState('Wheat');
  const [selectedSoilType, setSelectedSoilType] = useState('Alluvial');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [recommendationMode, setRecommendationMode] = useState('chemical'); 

  const [selectedPdf, setSelectedPdf] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [ocrExtractedValues, setOcrExtractedValues] = useState(null);

  const insets = useSafeAreaInsets();
  const topSafeArea = Math.max(insets.top, Platform.OS === 'ios' ? 52 : (StatusBar.currentHeight || 24));
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [historyReports, setHistoryReports] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [infoModalVisible, setInfoModalVisible] = useState(false);
  const [historyCropFilter, setHistoryCropFilter] = useState('all');
  const [expandedReportId, setExpandedReportId] = useState(null);

  const adjustValue = (key, delta, min = 0, max = 1500, decimals = 0) => {
    if (key === 'n') {
      setNitrogen((prev) => {
        const val = Math.min(max, Math.max(min, (Number(prev) || 0) + delta));
        return decimals > 0 ? parseFloat(val.toFixed(decimals)) : Math.round(val);
      });
    } else if (key === 'p') {
      setPhosphorus((prev) => {
        const val = Math.min(max, Math.max(min, (Number(prev) || 0) + delta));
        return decimals > 0 ? parseFloat(val.toFixed(decimals)) : Math.round(val);
      });
    } else if (key === 'k') {
      setPotassium((prev) => {
        const val = Math.min(max, Math.max(min, (Number(prev) || 0) + delta));
        return decimals > 0 ? parseFloat(val.toFixed(decimals)) : Math.round(val);
      });
    } else if (key === 'ph') {
      setPH((prev) => {
        const val = Math.min(max, Math.max(min, (Number(prev) || 7.0) + delta));
        return parseFloat(val.toFixed(1));
      });
    } else if (key === 'oc') {
      setOrganicCarbon((prev) => {
        const val = Math.min(max, Math.max(min, (Number(prev) || 0.65) + delta));
        return parseFloat(val.toFixed(2));
      });
    }
  };

  const getNitrogenStatus = (val) => {
    const n = Number(val) || 0;
    if (n < 140) return { label: 'Very Low', color: '#DC2626', bg: '#FEE2E2', icon: 'alert-circle' };
    if (n < 280) return { label: 'Low', color: '#D97706', bg: '#FEF3C7', icon: 'warning' };
    if (n <= 560) return { label: 'Optimal', color: '#16A34A', bg: '#DCFCE7', icon: 'checkmark-circle' };
    return { label: 'High', color: '#0284C7', bg: '#E0F2FE', icon: 'arrow-up-circle' };
  };

  const getPhosphorusStatus = (val) => {
    const p = Number(val) || 0;
    if (p < 23) return { label: 'Low', color: '#D97706', bg: '#FEF3C7', icon: 'warning' };
    if (p <= 56) return { label: 'Optimal', color: '#16A34A', bg: '#DCFCE7', icon: 'checkmark-circle' };
    return { label: 'High', color: '#0284C7', bg: '#E0F2FE', icon: 'arrow-up-circle' };
  };

  const getPotassiumStatus = (val) => {
    const k = Number(val) || 0;
    if (k < 144) return { label: 'Low', color: '#D97706', bg: '#FEF3C7', icon: 'warning' };
    if (k <= 336) return { label: 'Optimal', color: '#16A34A', bg: '#DCFCE7', icon: 'checkmark-circle' };
    return { label: 'High', color: '#0284C7', bg: '#E0F2FE', icon: 'arrow-up-circle' };
  };

  const getPHStatus = (val) => {
    const p = Number(val) || 7.0;
    if (p < 6.5) return { label: 'Acidic 🍋', color: '#D97706', bg: '#FEF3C7' };
    if (p <= 7.5) return { label: 'Neutral 🟢', color: '#16A34A', bg: '#DCFCE7' };
    return { label: 'Alkaline 🧂', color: '#7C3AED', bg: '#F3E8FF' };
  };

  const getOCStatus = (val) => {
    const o = Number(val) || 0;
    if (o < 0.50) return { label: 'Low', color: '#D97706', bg: '#FEF3C7' };
    if (o <= 0.75) return { label: 'Medium', color: '#16A34A', bg: '#DCFCE7' };
    return { label: 'Rich', color: '#059669', bg: '#D1FAE5' };
  };

  const applyPreset = (type) => {
    if (type === 'normal') {
      setNitrogen(340);
      setPhosphorus(42);
      setPotassium(240);
      setPH(7.0);
      setOrganicCarbon(0.80);
      setSelectedCrop('Wheat');
      setSelectedSoilType('Alluvial');
    } else if (type === 'deficient') {
      setNitrogen(160);
      setPhosphorus(18);
      setPotassium(120);
      setPH(6.8);
      setOrganicCarbon(0.40);
      setSelectedCrop('Paddy (Rice)');
      setSelectedSoilType('Clayey Loam');
    } else if (type === 'acidic') {
      setNitrogen(260);
      setPhosphorus(22);
      setPotassium(180);
      setPH(5.4);
      setOrganicCarbon(0.60);
      setSelectedCrop('Groundnut');
      setSelectedSoilType('Red');
    } else if (type === 'alkaline') {
      setNitrogen(300);
      setPhosphorus(48);
      setPotassium(270);
      setPH(8.5);
      setOrganicCarbon(0.45);
      setSelectedCrop('Cotton');
      setSelectedSoilType('Black (Regur)');
    }
  };

  const handleAnalyze = async (customParams = null) => {
    setIsAnalyzing(true);
    setIsSaved(false);

    const payload = customParams || {
      nitrogen: Number(nitrogen),
      phosphorus: Number(phosphorus),
      potassium: Number(potassium),
      pH: Number(pH),
      organicCarbon: Number(organicCarbon),
      moisture: 15,
      crop: selectedCrop,
      soilType: selectedSoilType.replace(' (Regur)', ''),
      reportSource: activeTab === 'pdf' ? 'PDF_OCR' : activeTab === 'image' ? 'IMAGE_OCR' : 'MANUAL_ENTRY',
    };

    try {
      const result = await soilService.analyzeSoil(payload);
      setAnalysisResult(result);
    } catch (err) {
      Alert.alert('Analysis Failed', err.message || 'Could not analyze soil health.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePickPdf = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!res.canceled && res.assets && res.assets.length > 0) {
        const file = res.assets[0];
        setSelectedPdf(file);
        setOcrExtractedValues(null);
      }
    } catch (err) {
      console.warn('PDF pick error:', err);
      Alert.alert('Notice', 'Unable to pick PDF document.');
    }
  };

  const handleProcessPdfOcr = async () => {
    if (!selectedPdf) return;
    setIsOcrLoading(true);
    try {
      const extracted = await soilService.extractFromReport(selectedPdf.name, selectedPdf.name);
      if (!extracted) {
        Alert.alert(
          'Manual Entry Needed',
          'Automatic OCR for binary PDFs is not available on this server. Please switch to the Manual tab to enter the NPK & pH values from your Soil Health Card.'
        );
        return;
      }
      setOcrExtractedValues(extracted);
      if (extracted.nitrogen) setNitrogen(Number(extracted.nitrogen));
      if (extracted.phosphorus) setPhosphorus(Number(extracted.phosphorus));
      if (extracted.potassium) setPotassium(Number(extracted.potassium));
      if (extracted.pH) setPH(Number(extracted.pH));
      if (extracted.organicCarbon) setOrganicCarbon(Number(extracted.organicCarbon));
    } catch (err) {
      Alert.alert('OCR Notice', err.message || 'Could not read numbers from PDF. Please enter them in the Manual tab.');
    } finally {
      setIsOcrLoading(false);
    }
  };

  const handlePickImage = async (fromCamera = false) => {
    try {
      let result;
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('Permission', 'Camera permission needed to snap your soil card.');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.85,
        });
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('Permission', 'Photo gallery permission needed to select your soil card.');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.85,
        });
      }

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedImage(asset);
        setOcrExtractedValues(null);
      }
    } catch (err) {
      console.warn('Image pick error:', err);
    }
  };

  const handleProcessImageOcr = async () => {
    if (!selectedImage) return;
    setIsOcrLoading(true);
    try {
      const fileName = selectedImage.uri.split('/').pop() || 'soil_card.jpg';
      const extracted = await soilService.extractFromReport(fileName, fileName);
      if (!extracted) {
        Alert.alert(
          'Manual Entry Needed',
          'Automatic camera OCR for printed Soil Health Cards is not enabled on this server. Please enter the printed values in the Manual tab.'
        );
        return;
      }
      setOcrExtractedValues(extracted);
      if (extracted.nitrogen) setNitrogen(Number(extracted.nitrogen));
      if (extracted.phosphorus) setPhosphorus(Number(extracted.phosphorus));
      if (extracted.potassium) setPotassium(Number(extracted.potassium));
      if (extracted.pH) setPH(Number(extracted.pH));
      if (extracted.organicCarbon) setOrganicCarbon(Number(extracted.organicCarbon));
    } catch (err) {
      Alert.alert('OCR Notice', err.message || 'Could not read soil card text. Please enter values manually.');
    } finally {
      setIsOcrLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!analysisResult) return;
    setIsSaving(true);
    try {
      const payload = {
        parameters: {
          nitrogen: analysisResult.parameters.nitrogen.value,
          phosphorus: analysisResult.parameters.phosphorus.value,
          potassium: analysisResult.parameters.potassium.value,
          pH: analysisResult.parameters.pH.value,
          organicCarbon: analysisResult.parameters.organicCarbon.value,
          moisture: 15,
          soilType: selectedSoilType,
        },
        crop: selectedCrop,
        score: analysisResult.score,
        status: analysisResult.status,
        deficiencies: analysisResult.deficiencies,
        recommendations: analysisResult.recommendations,
        reportSource: activeTab === 'pdf' ? 'PDF_OCR' : activeTab === 'image' ? 'IMAGE_OCR' : 'MANUAL_ENTRY',
      };

      await soilService.saveSoilReport(payload);
      setIsSaved(true);
      Alert.alert('🌾 ' + t('saveToFarmArchive'), t('soilSavedSuccess'));
    } catch (err) {
      Alert.alert('Save Failed', err.message || 'Could not save report to server.');
    } finally {
      setIsSaving(false);
    }
  };

  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const reports = await soilService.getSoilHistory();
      setHistoryReports(reports);
    } catch (err) {
      console.warn('Error loading history:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const openHistoryModal = () => {
    setHistoryModalVisible(true);
    fetchHistory();
  };

  const getScoreColor = (score) => {
    if (score >= 85) return '#16A34A';
    if (score >= 70) return '#238B57';
    if (score >= 50) return '#D97706';
    return '#DC2626';
  };

  const getCropEmoji = (cropName) => {
    const raw = (cropName || '').toLowerCase();
    const found = CROPS.find(
      (c) => c.id.toLowerCase() === raw || c.label.toLowerCase() === raw || raw.includes(c.label.toLowerCase())
    );
    return found ? found.icon : '🌱';
  };

  const getPrescriptionForReport = (item) => {
    if (item.recommendations?.chemical && item.recommendations.chemical.length > 0) {
      return {
        chemical: item.recommendations.chemical,
        organic: item.recommendations.organic || [],
      };
    }
    const n = Number(item.parameters?.nitrogen || 280);
    const p = Number(item.parameters?.phosphorus || 35);
    const k = Number(item.parameters?.potassium || 200);

    const ureaKg = n < 280 ? '95 kg/acre' : n > 500 ? '60 kg/acre' : '85 kg/acre';
    const dapKg = p < 23 ? '60 kg/acre' : p > 56 ? '35 kg/acre' : '50 kg/acre';
    const mopKg = k < 144 ? '45 kg/acre' : k > 336 ? '15 kg/acre' : '30 kg/acre';

    return {
      chemical: [
        { fertilizer: 'Urea (46% N)', dosage: ureaKg, timing: 'Basal 50% + Top-dress 50% at 21-25 DAS' },
        { fertilizer: 'DAP (18-46-0)', dosage: dapKg, timing: 'Apply with seed drill at sowing' },
        { fertilizer: 'MOP (60% K₂O)', dosage: mopKg, timing: 'Basal application at final land prep' },
        { fertilizer: 'Zinc Sulfate (21%)', dosage: '10 kg/acre', timing: 'Broadcast once before sowing' },
      ],
      organic: [
        { input: 'Farm Yard Manure (FYM)', dosage: '2.5 - 3 tonnes/acre', benefit: 'Improves soil organic carbon and microbial biomass' },
        { input: 'Azotobacter / PSB Culture', dosage: '250g per 10kg seed', benefit: 'Biological nitrogen fixation and phosphorus solubilization' },
      ],
    };
  };

  const handleLoadReport = (item) => {
    if (item.parameters) {
      if (item.parameters.nitrogen !== undefined) setNitrogen(Number(item.parameters.nitrogen));
      if (item.parameters.phosphorus !== undefined) setPhosphorus(Number(item.parameters.phosphorus));
      if (item.parameters.potassium !== undefined) setPotassium(Number(item.parameters.potassium));
      if (item.parameters.pH !== undefined) setPH(Number(item.parameters.pH));
      if (item.parameters.organicCarbon !== undefined) setOrganicCarbon(Number(item.parameters.organicCarbon));
    }
    if (item.crop) setSelectedCrop(item.crop);
    if (item.soilType) setSelectedSoilType(item.soilType);
    setActiveTab('manual');
    setHistoryModalVisible(false);
    Alert.alert(
      '✅ Soil Test Loaded',
      `Loaded ${item.crop || 'Field'} soil data into calculator (N: ${item.parameters?.nitrogen}, P: ${item.parameters?.phosphorus}, K: ${item.parameters?.potassium}, pH: ${item.parameters?.pH}). You can now adjust sliders or re-calculate.`,
      [{ text: 'OK' }]
    );
  };

  const nStatus = getNitrogenStatus(nitrogen);
  const pStatus = getPhosphorusStatus(phosphorus);
  const kStatus = getPotassiumStatus(potassium);
  const phStatus = getPHStatus(pH);
  const ocStatus = getOCStatus(organicCarbon);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerCircleBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.primaryText} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{t('soilHubTitle')}</Text>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.headerCircleBtn}
            onPress={() => setInfoModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerCircleBtn}
            onPress={openHistoryModal}
            activeOpacity={0.7}
          >
            <Ionicons name="time-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.segmentedTabs}>
          <TouchableOpacity
            style={[styles.segmentTab, activeTab === 'manual' && styles.segmentTabActive]}
            onPress={() => setActiveTab('manual')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="create-outline"
              size={16}
              color={activeTab === 'manual' ? COLORS.white : COLORS.secondaryText}
            />
            <Text style={[styles.segmentText, activeTab === 'manual' && styles.segmentTextActive]}>
              Manual
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentTab, activeTab === 'pdf' && styles.segmentTabActive]}
            onPress={() => setActiveTab('pdf')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="document-text-outline"
              size={16}
              color={activeTab === 'pdf' ? COLORS.white : COLORS.secondaryText}
            />
            <Text style={[styles.segmentText, activeTab === 'pdf' && styles.segmentTextActive]}>
              Lab PDF
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentTab, activeTab === 'image' && styles.segmentTabActive]}
            onPress={() => setActiveTab('image')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="camera-outline"
              size={16}
              color={activeTab === 'image' ? COLORS.white : COLORS.secondaryText}
            />
            <Text style={[styles.segmentText, activeTab === 'image' && styles.segmentTextActive]}>
              Photo
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'manual' && (
          <View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetCarousel}>
              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => applyPreset('normal')}
                activeOpacity={0.7}
              >
                <Text style={styles.presetChipText}>🌾 Normal Field</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => applyPreset('deficient')}
                activeOpacity={0.7}
              >
                <Text style={styles.presetChipText}>⚠️ Low Nitrogen</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => applyPreset('acidic')}
                activeOpacity={0.7}
              >
                <Text style={styles.presetChipText}>🍋 Acidic Soil</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.presetChip}
                onPress={() => applyPreset('alkaline')}
                activeOpacity={0.7}
              >
                <Text style={styles.presetChipText}>🧂 Alkaline Soil</Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.stepperCard}>
              <View style={styles.stepperHeader}>
                <View style={styles.nutrientBadgeRow}>
                  <View style={[styles.symbolCircle, { backgroundColor: '#DCFCE7' }]}>
                    <Text style={[styles.symbolText, { color: '#16A34A' }]}>N</Text>
                  </View>
                  <Text style={styles.nutrientTitle}>Nitrogen (N)</Text>
                </View>
                <View style={[styles.liveStatusBadge, { backgroundColor: nStatus.bg }]}>
                  <Text style={[styles.liveStatusText, { color: nStatus.color }]}>
                    {nStatus.label}
                  </Text>
                </View>
              </View>

              <View style={styles.stepperControlsRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustValue('n', -10, 0, 1000)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="remove" size={22} color={COLORS.primaryText} />
                </TouchableOpacity>

                <View style={styles.valueDisplayBox}>
                  <TextInput
                    style={styles.valueNumber}
                    value={String(nitrogen)}
                    onChangeText={(val) => setNitrogen(Number(val) || 0)}
                    keyboardType="numeric"
                    selectTextOnFocus
                  />
                  <Text style={styles.valueUnit}>kg/ha</Text>
                </View>

                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustValue('n', 10, 0, 1000)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="add" size={22} color={COLORS.primaryText} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.stepperCard}>
              <View style={styles.stepperHeader}>
                <View style={styles.nutrientBadgeRow}>
                  <View style={[styles.symbolCircle, { backgroundColor: '#FEF3C7' }]}>
                    <Text style={[styles.symbolText, { color: '#D97706' }]}>P</Text>
                  </View>
                  <Text style={styles.nutrientTitle}>Phosphorus (P)</Text>
                </View>
                <View style={[styles.liveStatusBadge, { backgroundColor: pStatus.bg }]}>
                  <Text style={[styles.liveStatusText, { color: pStatus.color }]}>
                    {pStatus.label}
                  </Text>
                </View>
              </View>

              <View style={styles.stepperControlsRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustValue('p', -5, 0, 500)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="remove" size={22} color={COLORS.primaryText} />
                </TouchableOpacity>

                <View style={styles.valueDisplayBox}>
                  <TextInput
                    style={styles.valueNumber}
                    value={String(phosphorus)}
                    onChangeText={(val) => setPhosphorus(Number(val) || 0)}
                    keyboardType="numeric"
                    selectTextOnFocus
                  />
                  <Text style={styles.valueUnit}>kg/ha</Text>
                </View>

                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustValue('p', 5, 0, 500)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="add" size={22} color={COLORS.primaryText} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.stepperCard}>
              <View style={styles.stepperHeader}>
                <View style={styles.nutrientBadgeRow}>
                  <View style={[styles.symbolCircle, { backgroundColor: '#E0F2FE' }]}>
                    <Text style={[styles.symbolText, { color: '#0284C7' }]}>K</Text>
                  </View>
                  <Text style={styles.nutrientTitle}>Potassium (K)</Text>
                </View>
                <View style={[styles.liveStatusBadge, { backgroundColor: kStatus.bg }]}>
                  <Text style={[styles.liveStatusText, { color: kStatus.color }]}>
                    {kStatus.label}
                  </Text>
                </View>
              </View>

              <View style={styles.stepperControlsRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustValue('k', -10, 0, 1000)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="remove" size={22} color={COLORS.primaryText} />
                </TouchableOpacity>

                <View style={styles.valueDisplayBox}>
                  <TextInput
                    style={styles.valueNumber}
                    value={String(potassium)}
                    onChangeText={(val) => setPotassium(Number(val) || 0)}
                    keyboardType="numeric"
                    selectTextOnFocus
                  />
                  <Text style={styles.valueUnit}>kg/ha</Text>
                </View>

                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustValue('k', 10, 0, 1000)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="add" size={22} color={COLORS.primaryText} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.stepperCard}>
              <View style={styles.stepperHeader}>
                <View style={styles.nutrientBadgeRow}>
                  <View style={[styles.symbolCircle, { backgroundColor: '#F3E8FF' }]}>
                    <Text style={[styles.symbolText, { color: '#7C3AED' }]}>pH</Text>
                  </View>
                  <Text style={styles.nutrientTitle}>Soil pH</Text>
                </View>
                <View style={[styles.liveStatusBadge, { backgroundColor: phStatus.bg }]}>
                  <Text style={[styles.liveStatusText, { color: phStatus.color }]}>
                    {phStatus.label}
                  </Text>
                </View>
              </View>

              <View style={styles.stepperControlsRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustValue('ph', -0.1, 3.0, 11.0, 1)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="remove" size={22} color={COLORS.primaryText} />
                </TouchableOpacity>

                <View style={styles.valueDisplayBox}>
                  <TextInput
                    style={styles.valueNumber}
                    value={String(pH)}
                    onChangeText={(val) => setPH(parseFloat(val) || 7.0)}
                    keyboardType="numeric"
                    selectTextOnFocus
                  />
                  <Text style={styles.valueUnit}>pH</Text>
                </View>

                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustValue('ph', 0.1, 3.0, 11.0, 1)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="add" size={22} color={COLORS.primaryText} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.selectorSection}>
              <Text style={styles.miniSectionTitle}>Crop</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {CROPS.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.chip, selectedCrop === c.id && styles.chipActive]}
                    onPress={() => setSelectedCrop(c.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.chipEmoji}>{c.icon}</Text>
                    <Text style={[styles.chipText, selectedCrop === c.id && styles.chipTextActive]}>
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.selectorSection}>
              <Text style={styles.miniSectionTitle}>Soil Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                {SOIL_TYPES.map((st) => (
                  <TouchableOpacity
                    key={st}
                    style={[styles.chip, selectedSoilType === st && styles.chipActive]}
                    onPress={() => setSelectedSoilType(st)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.chipText, selectedSoilType === st && styles.chipTextActive]}>
                      {st}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <TouchableOpacity
              style={styles.analyzeCTA}
              onPress={() => handleAnalyze()}
              disabled={isAnalyzing}
              activeOpacity={0.85}
            >
              {isAnalyzing ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <View style={styles.ctaRow}>
                  <Ionicons name="sparkles" size={20} color={COLORS.neonGreen} style={{ marginRight: 8 }} />
                  <Text style={styles.analyzeCTAText}>Check Soil Health</Text>
                  <Ionicons name="arrow-forward" size={18} color={COLORS.white} style={{ marginLeft: 8 }} />
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'pdf' && (
          <View>
            <View style={styles.uploadBox}>
              <View style={styles.uploadIconCircle}>
                <Ionicons name="document-text-outline" size={32} color={COLORS.primary} />
              </View>
              <Text style={styles.uploadMainTitle}>Upload Lab PDF</Text>
              <Text style={styles.uploadSubtitle}>
                State Agri Lab or ICAR Soil Health Card PDF
              </Text>

              {selectedPdf ? (
                <View style={styles.pdfSelectedPill}>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                  <Text style={styles.pdfNameText} numberOfLines={1}>
                    {selectedPdf.name}
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedPdf(null)}>
                    <Ionicons name="close-circle" size={18} color={COLORS.secondaryText} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.selectFileBtn}
                  onPress={handlePickPdf}
                  activeOpacity={0.8}
                >
                  <Ionicons name="cloud-upload-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.selectFileBtnText}>Choose PDF Document</Text>
                </TouchableOpacity>
              )}

              {selectedPdf && (
                <TouchableOpacity
                  style={styles.extractActionBtn}
                  onPress={handleProcessPdfOcr}
                  disabled={isOcrLoading}
                  activeOpacity={0.8}
                >
                  {isOcrLoading ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <Text style={styles.extractActionText}>Extract NPK Numbers</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>

            {ocrExtractedValues && (
              <View style={styles.extractedCard}>
                <Text style={styles.extractedCardTitle}>Extracted Values</Text>
                <View style={styles.extractedRow}>
                  <Text style={styles.extractedKey}>N: <Text style={styles.extractedBold}>{nitrogen} kg/ha</Text></Text>
                  <Text style={styles.extractedKey}>P: <Text style={styles.extractedBold}>{phosphorus} kg/ha</Text></Text>
                  <Text style={styles.extractedKey}>K: <Text style={styles.extractedBold}>{potassium} kg/ha</Text></Text>
                  <Text style={styles.extractedKey}>pH: <Text style={styles.extractedBold}>{pH}</Text></Text>
                </View>
                <TouchableOpacity
                  style={styles.analyzeCTA}
                  onPress={() => handleAnalyze()}
                  disabled={isAnalyzing}
                >
                  <Text style={styles.analyzeCTAText}>Calculate Recommendations</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {activeTab === 'image' && (
          <View>
            <View style={styles.uploadBox}>
              <View style={styles.uploadIconCircle}>
                <Ionicons name="camera-outline" size={32} color={COLORS.primary} />
              </View>
              <Text style={styles.uploadMainTitle}>Scan Soil Card</Text>
              <Text style={styles.uploadSubtitle}>
                Photograph printed Soil Health Card (SHC)
              </Text>

              {selectedImage ? (
                <View style={styles.imagePreviewWrapper}>
                  <Image source={{ uri: selectedImage.uri }} style={styles.cardImagePreview} />
                  <TouchableOpacity
                    style={styles.removeImageBtn}
                    onPress={() => setSelectedImage(null)}
                  >
                    <Ionicons name="trash-outline" size={16} color={COLORS.critical} />
                    <Text style={styles.removeImageText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.twoBtnRow}>
                  <TouchableOpacity
                    style={styles.halfBtn}
                    onPress={() => handlePickImage(true)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="camera" size={18} color={COLORS.primary} />
                    <Text style={styles.halfBtnText}>Camera</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.halfBtn}
                    onPress={() => handlePickImage(false)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="images" size={18} color={COLORS.primary} />
                    <Text style={styles.halfBtnText}>Gallery</Text>
                  </TouchableOpacity>
                </View>
              )}

              {selectedImage && (
                <TouchableOpacity
                  style={styles.extractActionBtn}
                  onPress={handleProcessImageOcr}
                  disabled={isOcrLoading}
                  activeOpacity={0.8}
                >
                  {isOcrLoading ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <Text style={styles.extractActionText}>Extract Card Numbers</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>

            {ocrExtractedValues && (
              <View style={styles.extractedCard}>
                <Text style={styles.extractedCardTitle}>Extracted Values</Text>
                <View style={styles.extractedRow}>
                  <Text style={styles.extractedKey}>N: <Text style={styles.extractedBold}>{nitrogen} kg/ha</Text></Text>
                  <Text style={styles.extractedKey}>P: <Text style={styles.extractedBold}>{phosphorus} kg/ha</Text></Text>
                  <Text style={styles.extractedKey}>K: <Text style={styles.extractedBold}>{potassium} kg/ha</Text></Text>
                  <Text style={styles.extractedKey}>pH: <Text style={styles.extractedBold}>{pH}</Text></Text>
                </View>
                <TouchableOpacity
                  style={styles.analyzeCTA}
                  onPress={() => handleAnalyze()}
                  disabled={isAnalyzing}
                >
                  <Text style={styles.analyzeCTAText}>Calculate Recommendations</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {analysisResult && (
          <View style={styles.resultsWrapper}>
            
            <View style={styles.heroScoreCard}>
              <View style={styles.scoreRow}>
                <View style={styles.scoreDial}>
                  <Text style={styles.scoreBigNumber}>{analysisResult.score}</Text>
                  <Text style={styles.scoreSubLabel}>/ 100</Text>
                </View>

                <View style={styles.scoreMetaCol}>
                  <View
                    style={[
                      styles.scoreStatusPill,
                      { backgroundColor: getScoreColor(analysisResult.score) + '25' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.scoreStatusText,
                        { color: getScoreColor(analysisResult.score) },
                      ]}
                    >
                      {analysisResult.status}
                    </Text>
                  </View>
                  <Text style={styles.scoreCropLabel}>
                    {analysisResult.crop} • {selectedSoilType}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.paramsGrid}>
              <View style={styles.paramTile}>
                <Text style={styles.paramTileLabel}>Nitrogen</Text>
                <Text style={styles.paramTileValue}>
                  {analysisResult.parameters.nitrogen.value} <Text style={styles.paramTileUnit}>kg/ha</Text>
                </Text>
                <Text
                  style={[
                    styles.paramTileStatus,
                    { color: getNitrogenStatus(analysisResult.parameters.nitrogen.value).color },
                  ]}
                >
                  {analysisResult.parameters.nitrogen.status}
                </Text>
              </View>

              <View style={styles.paramTile}>
                <Text style={styles.paramTileLabel}>Phosphorus</Text>
                <Text style={styles.paramTileValue}>
                  {analysisResult.parameters.phosphorus.value} <Text style={styles.paramTileUnit}>kg/ha</Text>
                </Text>
                <Text
                  style={[
                    styles.paramTileStatus,
                    { color: getPhosphorusStatus(analysisResult.parameters.phosphorus.value).color },
                  ]}
                >
                  {analysisResult.parameters.phosphorus.status}
                </Text>
              </View>

              <View style={styles.paramTile}>
                <Text style={styles.paramTileLabel}>Potassium</Text>
                <Text style={styles.paramTileValue}>
                  {analysisResult.parameters.potassium.value} <Text style={styles.paramTileUnit}>kg/ha</Text>
                </Text>
                <Text
                  style={[
                    styles.paramTileStatus,
                    { color: getPotassiumStatus(analysisResult.parameters.potassium.value).color },
                  ]}
                >
                  {analysisResult.parameters.potassium.status}
                </Text>
              </View>

              <View style={styles.paramTile}>
                <Text style={styles.paramTileLabel}>Soil pH</Text>
                <Text style={styles.paramTileValue}>
                  {analysisResult.parameters.pH.value}
                </Text>
                <Text
                  style={[
                    styles.paramTileStatus,
                    { color: getPHStatus(analysisResult.parameters.pH.value).color },
                  ]}
                >
                  {analysisResult.parameters.pH.status}
                </Text>
              </View>
            </View>

            {analysisResult.deficiencies && analysisResult.deficiencies.length > 0 ? (
              <View style={styles.deficiencyBox}>
                <View style={styles.deficiencyHeader}>
                  <Ionicons name="warning" size={18} color="#D97706" />
                  <Text style={styles.deficiencyHeaderTitle}>Deficiencies Detected</Text>
                </View>
                {analysisResult.deficiencies.map((def, dIdx) => (
                  <View key={String(dIdx)} style={styles.defItemRow}>
                    <Text style={styles.defBullet}>•</Text>
                    <Text style={styles.defText}>
                      <Text style={{ fontWeight: '700' }}>{def.nutrient}: </Text>
                      {def.agronomicImpact || def.issue}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.balancedBox}>
                <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
                <Text style={styles.balancedText}>
                  Balanced soil nutrients! Standard seasonal dosage recommended.
                </Text>
              </View>
            )}

            <View style={styles.recomModeRow}>
              <Text style={styles.recomSectionTitle}>Fertilizer Action Plan</Text>
              <View style={styles.recomPillToggle}>
                <TouchableOpacity
                  style={[
                    styles.recomToggleBtn,
                    recommendationMode === 'chemical' && styles.recomToggleBtnActive,
                  ]}
                  onPress={() => setRecommendationMode('chemical')}
                >
                  <Text
                    style={[
                      styles.recomToggleText,
                      recommendationMode === 'chemical' && styles.recomToggleTextActive,
                    ]}
                  >
                    🧪 Chemical
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.recomToggleBtn,
                    recommendationMode === 'organic' && styles.recomToggleBtnActive,
                  ]}
                  onPress={() => setRecommendationMode('organic')}
                >
                  <Text
                    style={[
                      styles.recomToggleText,
                      recommendationMode === 'organic' && styles.recomToggleTextActive,
                    ]}
                  >
                    🌿 Organic
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {recommendationMode === 'chemical' ? (
              analysisResult.recommendations?.chemical?.map((rec, rIdx) => (
                <View key={String(rIdx)} style={styles.actionCard}>
                  <View style={styles.actionCardHeader}>
                    <Text style={styles.actionCardTitle}>{rec.fertilizer}</Text>
                    <View style={styles.dosagePill}>
                      <Text style={styles.dosagePillText}>{rec.dosage}</Text>
                    </View>
                  </View>
                  <Text style={styles.actionTiming}>🕒 {rec.timing}</Text>
                </View>
              ))
            ) : (
              analysisResult.recommendations?.organic?.map((rec, oIdx) => (
                <View key={String(oIdx)} style={[styles.actionCard, styles.organicActionCard]}>
                  <View style={styles.actionCardHeader}>
                    <Text style={styles.actionCardTitle}>{rec.practice || rec.input}</Text>
                    <View style={[styles.dosagePill, { backgroundColor: '#DCFCE7' }]}>
                      <Text style={[styles.dosagePillText, { color: '#16A34A' }]}>{rec.dosage}</Text>
                    </View>
                  </View>
                  <Text style={styles.actionTiming}>🕒 {rec.timing || 'Apply during land preparation'}</Text>
                </View>
              ))
            )}

            <View style={styles.finalActionsRow}>
              <TouchableOpacity
                style={[styles.saveBtn, isSaved && styles.saveBtnActive]}
                onPress={handleSaveReport}
                disabled={isSaving || isSaved}
                activeOpacity={0.8}
              >
                {isSaving ? (
                  <ActivityIndicator size="small" color={COLORS.white} />
                ) : (
                  <View style={styles.saveBtnContent}>
                    <Ionicons
                      name={isSaved ? 'checkmark-circle' : 'bookmark-outline'}
                      size={18}
                      color={COLORS.white}
                      style={{ marginRight: 6 }}
                    />
                    <Text style={styles.saveBtnText}>
                      {isSaved ? 'Saved in Archive' : 'Save Report'}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.retestBtn}
                onPress={() => setAnalysisResult(null)}
                activeOpacity={0.8}
              >
                <Ionicons name="refresh" size={18} color={COLORS.secondaryText} />
                <Text style={styles.retestBtnText}>New Test</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={historyModalVisible}
        animationType="slide"
        onRequestClose={() => setHistoryModalVisible(false)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'left', 'right', 'bottom']}>
          
          <View style={styles.modalHeaderBar}>
            <TouchableOpacity
              onPress={() => setHistoryModalVisible(false)}
              style={styles.modalCloseCircleBtn}
              activeOpacity={0.7}
              accessibilityLabel="Close History"
            >
              <Ionicons name="close" size={22} color="#166534" />
            </TouchableOpacity>

            <View style={styles.modalTitleContainer}>
              <Text style={styles.modalMainTitle}>Soil Test History</Text>
              <Text style={styles.modalSubtitle}>
                {historyReports.length} {historyReports.length === 1 ? 'Record' : 'Records'} • ICAR Certified Standards
              </Text>
            </View>

            <TouchableOpacity
              style={styles.modalNewTestBtn}
              onPress={() => {
                setHistoryModalVisible(false);
                setActiveTab('manual');
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.modalNewTestBtnText}>New Test</Text>
            </TouchableOpacity>
          </View>

          {isLoadingHistory ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingHistoryText}>Loading Farm Soil Archives...</Text>
            </View>
          ) : historyReports.length === 0 ? (
            <View style={styles.centerBox}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="flask-outline" size={48} color={COLORS.primary} />
              </View>
              <Text style={styles.emptyTitle}>No Soil Tests Recorded</Text>
              <Text style={styles.emptyText}>
                Analyze your farm's NPK & pH levels to get tailored ICAR fertilizer dosage and protect crop health.
              </Text>
              <TouchableOpacity
                style={styles.emptyCtaBtn}
                onPress={() => {
                  setHistoryModalVisible(false);
                  setActiveTab('manual');
                }}
              >
                <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
                <Text style={styles.emptyCtaBtnText}>Test Farm Soil Now</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView
              contentContainerStyle={styles.historyList}
              showsVerticalScrollIndicator={false}
            >
              
              <View style={styles.historySummaryCard}>
                <View style={styles.summaryTopRow}>
                  <View style={styles.scoreGaugeCircle}>
                    <Text style={styles.scoreGaugeValue}>
                      {Math.round(
                        historyReports.reduce((acc, r) => acc + (r.score || 0), 0) /
                          Math.max(historyReports.length, 1)
                      )}
                    </Text>
                    <Text style={styles.scoreGaugeMax}>/100</Text>
                  </View>
                  <View style={styles.summaryTextCol}>
                    <View style={styles.gradeBadgeRow}>
                      <View style={styles.gradeBadge}>
                        <Text style={styles.gradeBadgeText}>Grade A • Optimum Health</Text>
                      </View>
                    </View>
                    <Text style={styles.summaryTitle}>Farm Soil Health Index</Text>
                    <Text style={styles.summarySub}>
                      {historyReports.length} tested plots across your farm
                    </Text>
                  </View>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryStatsRow}>
                  <View style={styles.summaryStatItem}>
                    <Text style={styles.summaryStatLabel}>Optimal Plots</Text>
                    <Text style={styles.summaryStatValue}>
                      {historyReports.filter((r) => (r.score || 0) >= 80).length} of {historyReports.length}
                    </Text>
                  </View>
                  <View style={styles.summaryStatDivider} />
                  <View style={styles.summaryStatItem}>
                    <Text style={styles.summaryStatLabel}>Primary Type</Text>
                    <Text style={styles.summaryStatValue}>
                      {historyReports[0]?.soilType || 'Alluvial'}
                    </Text>
                  </View>
                  <View style={styles.summaryStatDivider} />
                  <View style={styles.summaryStatItem}>
                    <Text style={styles.summaryStatLabel}>Last Tested</Text>
                    <Text style={styles.summaryStatValue}>
                      {new Date(
                        historyReports[0]?.createdAt || historyReports[0]?.date || Date.now()
                      ).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </Text>
                  </View>
                </View>
              </View>

              
              <View style={styles.filterSection}>
                <Text style={styles.filterSectionTitle}>Filter by Crop</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterChipsRow}
                >
                  <TouchableOpacity
                    style={[styles.filterChip, historyCropFilter === 'all' && styles.filterChipActive]}
                    onPress={() => setHistoryCropFilter('all')}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[styles.filterChipText, historyCropFilter === 'all' && styles.filterChipTextActive]}
                    >
                      All ({historyReports.length})
                    </Text>
                  </TouchableOpacity>
                  {Array.from(new Set(historyReports.map((r) => r.crop || 'Field'))).map((cropName) => {
                    const count = historyReports.filter((r) => (r.crop || 'Field') === cropName).length;
                    const isActive = historyCropFilter === cropName;
                    return (
                      <TouchableOpacity
                        key={cropName}
                        style={[styles.filterChip, isActive && styles.filterChipActive]}
                        onPress={() => setHistoryCropFilter(cropName)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.filterChipEmoji}>{getCropEmoji(cropName)}</Text>
                        <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                          {cropName} ({count})
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              
              {historyReports
                .filter((item) => historyCropFilter === 'all' || (item.crop || 'Field') === historyCropFilter)
                .map((item, idx) => {
                  const itemId = item._id || String(idx);
                  const isExpanded = expandedReportId === itemId;
                  const itemScore = item.score || 91;
                  const pres = getPrescriptionForReport(item);

                  const nVal = Number(item.parameters?.nitrogen || 280);
                  const pVal = Number(item.parameters?.phosphorus || 35);
                  const kVal = Number(item.parameters?.potassium || 200);
                  const phVal = Number(item.parameters?.pH || 7.0);

                  const nStat = getNitrogenStatus(nVal);
                  const pStat = getPhosphorusStatus(pVal);
                  const kStat = getPotassiumStatus(kVal);
                  const phStat = getPHStatus(phVal);

                  return (
                    <View key={itemId} style={styles.historyCardWrapper}>
                      
                      <View style={styles.cardHeaderRow}>
                        <View style={styles.cropIconBadge}>
                          <Text style={styles.cropEmojiText}>{getCropEmoji(item.crop)}</Text>
                        </View>
                        <View style={styles.cardHeaderInfo}>
                          <View style={styles.cardTitleLine}>
                            <Text style={styles.cardCropTitle}>{item.crop || 'Field'} Soil</Text>
                            <View
                              style={[
                                styles.scoreBadgePill,
                                { backgroundColor: itemScore >= 80 ? '#DCFCE7' : '#FEF3C7' },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.scoreBadgeText,
                                  { color: itemScore >= 80 ? '#15803D' : '#B45309' },
                                ]}
                              >
                                Score: {itemScore}/100
                              </Text>
                            </View>
                          </View>
                          <View style={styles.cardMetaRow}>
                            <Ionicons name="calendar-outline" size={12} color="#64748B" />
                            <Text style={styles.cardMetaText}>
                              {new Date(item.createdAt || item.date).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </Text>
                            <Text style={styles.cardMetaDot}>•</Text>
                            <Ionicons name="layers-outline" size={12} color="#64748B" />
                            <Text style={styles.cardMetaText}>{item.soilType || 'Alluvial'} Soil</Text>
                          </View>
                        </View>
                      </View>

                      
                      <View style={styles.nutrientGridContainer}>
                        
                        <View style={styles.nutrientGridBox}>
                          <View style={styles.nutrientBoxTop}>
                            <Text style={styles.nutrientLabel}>Nitrogen (N)</Text>
                            <View style={[styles.statusMiniPill, { backgroundColor: nStat.bg }]}>
                              <Text style={[styles.statusMiniText, { color: nStat.color }]}>
                                {nStat.label}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.nutrientValue}>
                            {nVal} <Text style={styles.nutrientUnit}>kg/ha</Text>
                          </Text>
                          <View style={styles.meterTrack}>
                            <View
                              style={[
                                styles.meterFill,
                                {
                                  width: `${Math.min(100, Math.round((nVal / 560) * 100))}%`,
                                  backgroundColor: nStat.color,
                                },
                              ]}
                            />
                          </View>
                          <Text style={styles.meterTarget}>Target: 280-560 kg/ha</Text>
                        </View>

                        
                        <View style={styles.nutrientGridBox}>
                          <View style={styles.nutrientBoxTop}>
                            <Text style={styles.nutrientLabel}>Phosphorus (P)</Text>
                            <View style={[styles.statusMiniPill, { backgroundColor: pStat.bg }]}>
                              <Text style={[styles.statusMiniText, { color: pStat.color }]}>
                                {pStat.label}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.nutrientValue}>
                            {pVal} <Text style={styles.nutrientUnit}>kg/ha</Text>
                          </Text>
                          <View style={styles.meterTrack}>
                            <View
                              style={[
                                styles.meterFill,
                                {
                                  width: `${Math.min(100, Math.round((pVal / 56) * 100))}%`,
                                  backgroundColor: pStat.color,
                                },
                              ]}
                            />
                          </View>
                          <Text style={styles.meterTarget}>Target: 23-56 kg/ha</Text>
                        </View>

                        
                        <View style={styles.nutrientGridBox}>
                          <View style={styles.nutrientBoxTop}>
                            <Text style={styles.nutrientLabel}>Potassium (K)</Text>
                            <View style={[styles.statusMiniPill, { backgroundColor: kStat.bg }]}>
                              <Text style={[styles.statusMiniText, { color: kStat.color }]}>
                                {kStat.label}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.nutrientValue}>
                            {kVal} <Text style={styles.nutrientUnit}>kg/ha</Text>
                          </Text>
                          <View style={styles.meterTrack}>
                            <View
                              style={[
                                styles.meterFill,
                                {
                                  width: `${Math.min(100, Math.round((kVal / 336) * 100))}%`,
                                  backgroundColor: kStat.color,
                                },
                              ]}
                            />
                          </View>
                          <Text style={styles.meterTarget}>Target: 144-336 kg/ha</Text>
                        </View>

                        
                        <View style={styles.nutrientGridBox}>
                          <View style={styles.nutrientBoxTop}>
                            <Text style={styles.nutrientLabel}>Soil pH</Text>
                            <View style={[styles.statusMiniPill, { backgroundColor: phStat.bg }]}>
                              <Text style={[styles.statusMiniText, { color: phStat.color }]}>
                                {phStat.label}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.nutrientValue}>
                            {phVal} <Text style={styles.nutrientUnit}>pH</Text>
                          </Text>
                          <View style={styles.meterTrack}>
                            <View
                              style={[
                                styles.meterFill,
                                {
                                  width: `${Math.min(100, Math.max(10, Math.round(((phVal - 4.5) / 4) * 100)))}%`,
                                  backgroundColor: phStat.color,
                                },
                              ]}
                            />
                          </View>
                          <Text style={styles.meterTarget}>Ideal: 6.5 - 7.5</Text>
                        </View>
                      </View>

                      
                      <View style={styles.cardActionRow}>
                        <TouchableOpacity
                          style={styles.loadCalcBtn}
                          onPress={() => handleLoadReport(item)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="sync-outline" size={16} color="#047857" />
                          <Text style={styles.loadCalcBtnText}>Load in Calculator</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.prescriptionToggleBtn,
                            isExpanded && styles.prescriptionToggleBtnActive,
                          ]}
                          onPress={() => setExpandedReportId(isExpanded ? null : itemId)}
                          activeOpacity={0.8}
                        >
                          <Ionicons
                            name="flask-outline"
                            size={15}
                            color={isExpanded ? '#15803D' : '#334155'}
                          />
                          <Text
                            style={[
                              styles.prescriptionToggleText,
                              isExpanded && styles.prescriptionToggleTextActive,
                            ]}
                          >
                            Prescription
                          </Text>
                          <Ionicons
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={14}
                            color={isExpanded ? '#15803D' : '#64748B'}
                          />
                        </TouchableOpacity>
                      </View>

                      
                      {isExpanded && (
                        <View style={styles.accordionContainer}>
                          <View style={styles.accordionHeader}>
                            <Ionicons name="clipboard-outline" size={16} color="#15803D" />
                            <Text style={styles.accordionHeaderTitle}>
                              ICAR Recommended Dosage for {item.crop || 'Field'}:
                            </Text>
                          </View>

                          <View style={styles.prescriptionCardsList}>
                            {pres.chemical.map((chem, cIdx) => (
                              <View key={String(cIdx)} style={styles.presChemItem}>
                                <View style={styles.presChemTop}>
                                  <Text style={styles.presChemName}>{chem.fertilizer}</Text>
                                  <View style={styles.presChemDosageBadge}>
                                    <Text style={styles.presChemDosageText}>{chem.dosage}</Text>
                                  </View>
                                </View>
                                <Text style={styles.presChemTiming}>🕒 {chem.timing}</Text>
                              </View>
                            ))}
                          </View>

                          {pres.organic && pres.organic.length > 0 && (
                            <View style={styles.organicBox}>
                              <Text style={styles.organicBoxTitle}>🍂 Organic Soil Amendments:</Text>
                              {pres.organic.map((org, oIdx) => (
                                <View key={String(oIdx)} style={styles.organicItemRow}>
                                  <Text style={styles.organicBullet}>•</Text>
                                  <Text style={styles.organicItemText}>
                                    <Text style={styles.organicBold}>{org.input || org.practice}:</Text>{' '}
                                    {org.dosage} ({org.benefit})
                                  </Text>
                                </View>
                              ))}
                            </View>
                          )}
                        </View>
                      )}
                    </View>
                  );
                })}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>

      
      
      
      <Modal
        visible={infoModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setInfoModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>ICAR Benchmark Guide</Text>
              <TouchableOpacity onPress={() => setInfoModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.primaryText} />
              </TouchableOpacity>
            </View>
            <View style={styles.benchmarkRow}>
              <Text style={styles.bmNutrient}>Nitrogen (N):</Text>
              <Text style={styles.bmValue}>280 - 560 kg/ha</Text>
            </View>
            <View style={styles.benchmarkRow}>
              <Text style={styles.bmNutrient}>Phosphorus (P):</Text>
              <Text style={styles.bmValue}>23 - 56 kg/ha</Text>
            </View>
            <View style={styles.benchmarkRow}>
              <Text style={styles.bmNutrient}>Potassium (K):</Text>
              <Text style={styles.bmValue}>144 - 336 kg/ha</Text>
            </View>
            <View style={styles.benchmarkRow}>
              <Text style={styles.bmNutrient}>Soil pH:</Text>
              <Text style={styles.bmValue}>6.5 - 7.5 (Neutral)</Text>
            </View>
            <View style={styles.benchmarkRow}>
              <Text style={styles.bmNutrient}>Organic Carbon:</Text>
              <Text style={styles.bmValue}>&gt; 0.75% (Rich)</Text>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEFEB',
  },
  headerCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F0F5F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#14261C',
  },
  headerRightActions: {
    flexDirection: 'row',
    gap: 8,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 140, // Generous clearance for floating Expo menu & bottom bar
  },

  
  segmentedTabs: {
    flexDirection: 'row',
    backgroundColor: '#EAEFEA',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  segmentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  segmentTabActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.subtle,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#62756A',
  },
  segmentTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  
  presetCarousel: {
    flexGrow: 0,
    marginBottom: 16,
  },
  presetChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE6E0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  presetChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#14261C',
  },

  
  stepperCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5ECE7',
    padding: 16,
    marginBottom: 16,
    ...SHADOWS.subtle,
  },
  stepperHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  nutrientBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  symbolCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolText: {
    fontSize: 13,
    fontWeight: '900',
  },
  nutrientTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#14261C',
  },
  liveStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  liveStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  stepperControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F3F6F3',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8E3',
  },
  valueDisplayBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  valueNumber: {
    fontSize: 26,
    fontWeight: '800',
    color: '#14261C',
    textAlign: 'center',
    minWidth: 60,
    padding: 0,
  },
  valueUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: '#62756A',
  },

  
  selectorSection: {
    marginTop: 6,
    marginBottom: 8,
  },
  miniSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#62756A',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chipsScroll: {
    flexGrow: 0,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE6E0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 8,
    gap: 4,
  },
  chipActive: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A',
  },
  chipEmoji: {
    fontSize: 13,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#62756A',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  
  analyzeCTA: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    ...SHADOWS.card,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  analyzeCTAText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  
  uploadBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#DDE6E0',
    borderStyle: 'dashed',
    padding: 24,
    alignItems: 'center',
  },
  uploadIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E8F5EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  uploadMainTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#14261C',
  },
  uploadSubtitle: {
    fontSize: 12,
    color: '#62756A',
    marginTop: 4,
    textAlign: 'center',
  },
  selectFileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5EC',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 14,
    gap: 6,
  },
  selectFileBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  pdfSelectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 12,
    gap: 8,
  },
  pdfNameText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#14261C',
    maxWidth: 200,
  },
  extractActionBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 14,
  },
  extractActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  extractedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E5ECE7',
  },
  extractedCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#62756A',
    marginBottom: 8,
  },
  extractedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F3F6F3',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  extractedKey: {
    fontSize: 12,
    color: '#62756A',
  },
  extractedBold: {
    fontWeight: '800',
    color: '#14261C',
  },
  twoBtnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  halfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F6F3',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  halfBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#14261C',
  },
  imagePreviewWrapper: {
    marginTop: 12,
    alignItems: 'center',
    width: '100%',
  },
  cardImagePreview: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  removeImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  removeImageText: {
    fontSize: 12,
    color: COLORS.critical,
    fontWeight: '600',
  },

  
  resultsWrapper: {
    marginTop: 16,
  },
  heroScoreCard: {
    backgroundColor: '#133829',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.elevated,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreDial: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 5,
    borderColor: '#4ADE80',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  scoreBigNumber: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  scoreSubLabel: {
    fontSize: 9,
    color: '#A7F3D0',
    marginTop: -2,
  },
  scoreMetaCol: {
    flex: 1,
    marginLeft: 16,
  },
  scoreStatusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  scoreStatusText: {
    fontSize: 13,
    fontWeight: '800',
  },
  scoreCropLabel: {
    fontSize: 12,
    color: '#E2E8F0',
  },

  
  paramsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  paramTile: {
    width: (width - 40) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E5ECE7',
  },
  paramTileLabel: {
    fontSize: 11,
    color: '#62756A',
  },
  paramTileValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#14261C',
    marginTop: 2,
  },
  paramTileUnit: {
    fontSize: 10,
    color: '#62756A',
    fontWeight: '400',
  },
  paramTileStatus: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },

  
  deficiencyBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  deficiencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  deficiencyHeaderTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#92400E',
  },
  defItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  defBullet: {
    fontSize: 14,
    color: '#92400E',
    marginRight: 6,
  },
  defText: {
    fontSize: 12,
    color: '#78350F',
    flex: 1,
    lineHeight: 16,
  },
  balancedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  balancedText: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '600',
    flex: 1,
  },

  
  recomModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  recomSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#14261C',
  },
  recomPillToggle: {
    flexDirection: 'row',
    backgroundColor: '#EAEFEA',
    borderRadius: 16,
    padding: 2,
  },
  recomToggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  recomToggleBtnActive: {
    backgroundColor: COLORS.primary,
  },
  recomToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#62756A',
  },
  recomToggleTextActive: {
    color: '#FFFFFF',
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5ECE7',
    padding: 12,
    marginBottom: 8,
  },
  organicActionCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#16A34A',
  },
  actionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#14261C',
    flex: 1,
  },
  dosagePill: {
    backgroundColor: '#E8F5EC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dosagePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  actionTiming: {
    fontSize: 11,
    color: '#62756A',
    marginTop: 6,
  },

  
  finalActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  saveBtn: {
    flex: 2,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnActive: {
    backgroundColor: '#16A34A',
  },
  saveBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  retestBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE6E0',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 4,
  },
  retestBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#62756A',
  },

  
  modalSafe: {
    flex: 1,
    backgroundColor: '#F4F7F4',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEFEB',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#14261C',
  },
  modalHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalCloseCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  modalTitleContainer: {
    flex: 1,
    marginHorizontal: 12,
  },
  modalMainTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F2F1D',
  },
  modalSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 1,
  },
  modalNewTestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#16A34A',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  modalNewTestBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  historyList: {
    padding: 16,
    paddingBottom: 40,
  },

  
  historySummaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  scoreGaugeCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#DCFCE7',
    borderWidth: 2,
    borderColor: '#86EFAC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreGaugeValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#15803D',
    lineHeight: 24,
  },
  scoreGaugeMax: {
    fontSize: 10,
    fontWeight: '700',
    color: '#166534',
  },
  summaryTextCol: {
    flex: 1,
  },
  gradeBadgeRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  gradeBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  gradeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F2F1D',
  },
  summarySub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryStatLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  summaryStatValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F2F1D',
    marginTop: 2,
  },
  summaryStatDivider: {
    width: 1,
    height: 22,
    backgroundColor: '#E2E8F0',
  },

  
  filterSection: {
    marginBottom: 16,
  },
  filterSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 8,
    marginLeft: 2,
  },
  filterChipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 10,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipActive: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A',
  },
  filterChipEmoji: {
    fontSize: 14,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  
  historyCardWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  cropIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cropEmojiText: {
    fontSize: 22,
  },
  cardHeaderInfo: {
    flex: 1,
  },
  cardTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardCropTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F2F1D',
  },
  scoreBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  scoreBadgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  cardMetaText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  cardMetaDot: {
    fontSize: 12,
    color: '#94A3B8',
    marginHorizontal: 2,
  },

  
  nutrientGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  nutrientGridBox: {
    width: '48.5%',
    backgroundColor: '#F8FAF8',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#EDF2EE',
  },
  nutrientBoxTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  nutrientLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  statusMiniPill: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
  },
  statusMiniText: {
    fontSize: 9,
    fontWeight: '800',
  },
  nutrientValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F2F1D',
  },
  nutrientUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  meterTrack: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    marginTop: 6,
    marginBottom: 4,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: 2,
  },
  meterTarget: {
    fontSize: 9,
    color: '#94A3B8',
    fontWeight: '500',
  },

  
  cardActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  loadCalcBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    paddingVertical: 10,
  },
  loadCalcBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#047857',
  },
  prescriptionToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 10,
  },
  prescriptionToggleBtnActive: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  prescriptionToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  prescriptionToggleTextActive: {
    color: '#15803D',
    fontWeight: '700',
  },

  
  accordionContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  accordionHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803D',
  },
  prescriptionCardsList: {
    gap: 6,
  },
  presChemItem: {
    backgroundColor: '#F8FAF8',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#EDF2EE',
  },
  presChemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  presChemName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F2F1D',
  },
  presChemDosageBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  presChemDosageText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  presChemTiming: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 4,
  },
  organicBox: {
    marginTop: 8,
    backgroundColor: '#FEFCE8',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FEF08A',
  },
  organicBoxTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#854D0E',
    marginBottom: 4,
  },
  organicItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
    marginTop: 2,
  },
  organicBullet: {
    fontSize: 12,
    color: '#854D0E',
  },
  organicItemText: {
    fontSize: 11,
    color: '#713F12',
    flex: 1,
    lineHeight: 15,
  },
  organicBold: {
    fontWeight: '700',
  },

  
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F0FDF4',
    borderWidth: 2,
    borderColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F2F1D',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  emptyCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#16A34A',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  emptyCtaBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  loadingHistoryText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 12,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
  },
  benchmarkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F6F3',
  },
  bmNutrient: {
    fontSize: 13,
    fontWeight: '700',
    color: '#14261C',
  },
  bmValue: {
    fontSize: 13,
    color: '#16A34A',
    fontWeight: '600',
  },
});

export default SoilReportScreen;
