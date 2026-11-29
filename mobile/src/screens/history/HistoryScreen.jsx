import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useLanguage } from '../../contexts/LanguageContext';
import { diseaseService } from '../../services/diseaseService';

export const HistoryScreen = ({ navigation: propNavigation }) => {
  const router = useRouter();
  const navigation = propNavigation;
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const [scans, setScans] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); 
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchHistory = useCallback(async () => {
    try {
      setError('');
      const data = await diseaseService.getScanHistory();
      setScans(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn('Failed to fetch scan history:', err);
      setError('Could not load diagnosis history. Pull down to retry.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchHistory();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recent';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return 'Recent';
    }
  };

  const filteredScans = useMemo(() => {
    return scans.filter((scan) => {
      
      const q = searchQuery.toLowerCase().trim();
      const crop = (scan.cropName || scan.crop || '').toLowerCase();
      const disease = (scan.diseaseName || scan.disease || '').toLowerCase();
      const matchesSearch = !q || crop.includes(q) || disease.includes(q);

      if (!matchesSearch) return false;

      const isHealthy =
        scan.healthStatus?.toLowerCase() === 'healthy' ||
        disease.includes('healthy');
      const severity = (scan.severity || '').toLowerCase();

      if (activeFilter === 'healthy') return isHealthy;
      if (activeFilter === 'diseased') return !isHealthy;
      if (activeFilter === 'critical') return severity === 'critical' || severity === 'high';

      return true; 
    });
  }, [scans, searchQuery, activeFilter]);

  const handleScanCardPress = (item) => {
    const isHealthy =
      item.healthStatus?.toLowerCase() === 'healthy' ||
      item.diseaseName?.toLowerCase().includes('healthy');

    const result = {
      crop: item.cropName || item.crop || 'Crop',
      disease: item.diseaseName || item.disease || 'Diagnosis Record',
      confidence: item.confidencePercent || 95,
      severity: item.severity || 'Medium',
      healthStatus: isHealthy ? 'Healthy' : 'Diseased',
      treatment: item.treatments?.[0]?.detail || item.treatment || 'Consult local Krishi Vigyan Kendra (KVK).',
      prevention: item.preventionTips?.[0] || item.prevention || 'Maintain clean cultivation and sanitize pruning tools.',
      symptoms: item.symptoms || [],
      modelVersion: item.modelVersion || 'MobileNet v3 Agri',
    };

    navigation.navigate('DiseaseResult', {
      result,
      imageUri: item.imageUrl || null,
    });
  };

  const renderScanItem = ({ item }) => {
    const isHealthy =
      item.healthStatus?.toLowerCase() === 'healthy' ||
      item.diseaseName?.toLowerCase().includes('healthy');

    const severity = (item.severity || 'medium').toLowerCase();
    const severityBg =
      severity === 'critical' || severity === 'high'
        ? '#FEE2E2'
        : severity === 'medium'
        ? '#FEF3C7'
        : '#DCFCE7';
    const severityColor =
      severity === 'critical' || severity === 'high'
        ? '#DC2626'
        : severity === 'medium'
        ? '#D97706'
        : '#16A34A';

    const hasValidImage =
      item.imageUrl &&
      item.imageUrl.startsWith('http') &&
      !item.imageUrl.includes('placeholder') &&
      !item.imageUrl.includes('res.cloudinary.com/fasal');

    return (
      <TouchableOpacity
        style={styles.scanCard}
        onPress={() => handleScanCardPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeaderRow}>
          {hasValidImage ? (
            <Image source={{ uri: item.imageUrl }} style={styles.thumbnail} />
          ) : (
            <View style={styles.thumbnailPlaceholder}>
              <Text style={styles.thumbnailEmoji}>🌿</Text>
            </View>
          )}

          <View style={styles.headerInfoCol}>
            <View style={styles.topInfoRow}>
              <Text style={styles.cropName}>{item.cropName || 'Crop'}</Text>
              <Text style={styles.scanDate}>{formatDate(item.scannedAt || item.createdAt)}</Text>
            </View>

            <Text style={styles.diseaseName} numberOfLines={1}>
              {item.diseaseName}
            </Text>

            <View style={styles.badgeRow}>
              <View style={[styles.severityPill, { backgroundColor: severityBg }]}>
                <Text style={[styles.severityPillText, { color: severityColor }]}>
                  {isHealthy ? 'Healthy Plant' : `${item.severity || 'Medium'} Severity`}
                </Text>
              </View>

              <View style={styles.confidencePill}>
                <Ionicons name="sparkles" size={11} color={COLORS.primary} />
                <Text style={styles.confidenceText}>
                  {item.confidencePercent || 95}% Match
                </Text>
              </View>
            </View>
          </View>

          <Ionicons name="chevron-forward" size={18} color={COLORS.secondaryText} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('historyTitle')}</Text>
        <Text style={styles.headerSubtitleHindi}>निदान अभिलेखागार और इतिहास</Text>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.secondaryText} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchHistoryPlaceholder')}
            placeholderTextColor={COLORS.secondaryText}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.secondaryText} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filterBar}>
          {[
            { id: 'all', label: t('filterAll') },
            { id: 'healthy', label: t('filterHealthy') },
            { id: 'diseased', label: t('filterDiseased') },
            { id: 'critical', label: t('filterCritical') },
          ].map((f) => {
            const isActive = activeFilter === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setActiveFilter(f.id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[styles.filterChipText, isActive && styles.filterChipTextActive]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading scan history from cloud...</Text>
        </View>
      ) : error && scans.length === 0 ? (
        <View style={styles.centered}>
          <Ionicons name="cloud-offline-outline" size={48} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
          <Button
            title={t('retry')}
            onPress={fetchHistory}
            variant="outline"
            style={{ marginTop: 12 }}
          />
        </View>
      ) : filteredScans.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="leaf-outline" size={48} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>
            {searchQuery || activeFilter !== 'all' ? 'No matching scans found' : t('noScansYet')}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery || activeFilter !== 'all'
              ? 'Try modifying your search or clearing active filters.'
              : 'Scan your first leaf photo to archive diagnosis records here.'}
          </Text>
          <Button
            title={t('tabScan')}
            onPress={() => navigation.navigate('Scan')}
            variant="primary"
            style={{ marginTop: 16, paddingHorizontal: 24 }}
            icon={<Ionicons name="camera" size={18} color={COLORS.white} />}
          />
        </View>
      ) : (
        <FlatList
          data={filteredScans}
          renderItem={renderScanItem}
          keyExtractor={(item, index) => item._id || String(index)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
        />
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
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  headerSubtitleHindi: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.sm,
    gap: 8,
    ...SHADOWS.subtle,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZES.xs,
    color: COLORS.primaryText,
    paddingVertical: 0,
  },
  filterBar: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
    gap: 6,
    flexWrap: 'wrap',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: '#DCFCE7',
    borderColor: '#4ADE80',
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  filterChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 140, 
  },
  scanCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#E8F2EC',
    ...SHADOWS.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbnail: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.md,
    marginRight: 12,
  },
  thumbnailPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  thumbnailEmoji: {
    fontSize: 24,
  },
  headerInfoCol: {
    flex: 1,
  },
  topInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cropName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  scanDate: {
    fontSize: 10,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  diseaseName: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.darkGreen,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  severityPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  severityPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  confidencePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  confidenceText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 8,
  },
  errorText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.error,
    textAlign: 'center',
    marginTop: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    borderColor: '#86EFAC',
  },
  emptyTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primaryText,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
});

export default HistoryScreen;
