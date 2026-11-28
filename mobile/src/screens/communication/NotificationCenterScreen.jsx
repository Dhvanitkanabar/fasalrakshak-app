import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { communicationService } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

let inMemoryCachedNotifications = [];

const SEVERITY_COLORS = {
  CRITICAL: { bg: '#FEE2E2', border: '#FCA5A5', text: '#991B1B' },
  HIGH: { bg: '#FFEDD5', border: '#FDBA74', text: '#9A3412' },
  MEDIUM: { bg: '#FEF3C7', border: '#FDE68A', text: '#92400E' },
  LOW: { bg: '#E0F2FE', border: '#BAE6FD', text: '#075985' },
  INFORMATIONAL: { bg: '#F1F5F9', border: '#CBD5E1', text: '#334155' },
};

export const NotificationCenterScreen = ({ navigation }) => {
  const { t, language } = useLanguage();
  const [notifications, setNotifications] = useState(inMemoryCachedNotifications);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const categories = [
    { key: 'all', labelKey: 'allCategories' },
    { key: 'weatherAlerts', labelKey: 'catWeatherAlerts' },
    { key: 'pestDiseaseAlerts', labelKey: 'catPestAlerts' },
    { key: 'mandiPriceAlerts', labelKey: 'catMandiAlerts' },
    { key: 'govtSchemesAlerts', labelKey: 'catSchemeAlerts' },
    { key: 'inputVerificationAlerts', labelKey: 'catInputAlerts' },
    { key: 'storageAlerts', labelKey: 'catStorageAlerts' },
  ];

  const getSeverityLabel = (sev) => {
    switch (sev) {
      case 'CRITICAL':
        return t('severityCritical');
      case 'HIGH':
        return t('severityHigh');
      case 'MEDIUM':
        return t('severityMedium');
      case 'LOW':
        return t('severityLow');
      default:
        return t('severityInfo');
    }
  };

  const fetchNotifications = useCallback(async () => {
    try {
      setErrorMsg('');
      const params = { limit: 30 };
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (unreadOnly) params.unreadOnly = true;

      const data = await communicationService.getNotifications(params);
      const list = Array.isArray(data?.notifications) ? data.notifications : [];
      setNotifications(list);
      setUnreadCount(Number(data?.unreadCount || 0));
      setOfflineFallback(false);
      if (selectedCategory === 'all' && !unreadOnly) {
        inMemoryCachedNotifications = list;
      }
    } catch (err) {
      setOfflineFallback(true);
      setErrorMsg(err?.response?.data?.message || err?.message || '');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory, unreadOnly]);

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [fetchNotifications])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const handleEvaluateAlerts = async () => {
    setEvaluating(true);
    setErrorMsg('');
    try {
      await communicationService.evaluateNotifications();
      await fetchNotifications();
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err?.message || t('offlineRetryBanner'));
    } finally {
      setEvaluating(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await communicationService.markAllRead();
      await fetchNotifications();
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err?.message || '');
    }
  };

  const resolveLocalizedContent = (item) => {
    const loc = item?.localizedContent || {};
    const entry = loc[language] || loc[item?.preferredLanguage] || loc.en || loc.gu || loc.hi || {};
    return {
      title: entry.title || item?.eventType || 'Alert',
      body: entry.shortSummary || entry.body || '',
    };
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          accessibilityLabel={t('back')}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.primaryText} />
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {t('notificationCenterTitle')}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {t('notificationCenterSubtitle')}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.headerActionIcon}
          onPress={() => navigation.navigate('CommunicationHistory')}
          accessibilityLabel={t('commHistoryTitle')}
        >
          <Ionicons name="time-outline" size={20} color={COLORS.darkGreen} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.headerActionIcon}
          onPress={() => navigation.navigate('VoiceAssistant')}
          accessibilityLabel={t('voiceAssistantTitle')}
        >
          <Ionicons name="mic-outline" size={20} color={COLORS.darkGreen} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.headerActionIcon}
          onPress={() => navigation.navigate('CommunicationPreferences')}
          accessibilityLabel={t('commSettingsTitle')}
        >
          <Ionicons name="settings-outline" size={20} color={COLORS.darkGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[COLORS.primary]} />
        }
      >
        
        <Card style={styles.actionCard}>
          <View style={styles.actionTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.unreadSummaryText}>
                {unreadCount} {t('unreadBadgeLabel')}
              </Text>
            </View>
            {unreadCount > 0 && (
              <TouchableOpacity onPress={handleMarkAllRead} style={styles.markAllPill}>
                <Ionicons name="checkmark-done-outline" size={14} color={COLORS.darkGreen} />
                <Text style={styles.markAllPillText}>{t('markAllAsRead')}</Text>
              </TouchableOpacity>
            )}
          </View>

          <Button
            title={evaluating ? t('evaluatingAlerts') : t('evaluateAlertsNow')}
            onPress={handleEvaluateAlerts}
            loading={evaluating}
            style={styles.evalBtn}
          />
        </Card>

        {(offlineFallback || Boolean(errorMsg)) && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline-outline" size={16} color="#92400E" />
            <Text style={styles.offlineBannerText}>
              {offlineFallback ? t('offlineRetryBanner') : errorMsg}
            </Text>
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          <TouchableOpacity
            style={[styles.chip, unreadOnly && styles.chipActive]}
            onPress={() => setUnreadOnly((prev) => !prev)}
          >
            <Text style={[styles.chipText, unreadOnly && styles.chipTextActive]}>
              {t('unreadOnlyFilter')}
            </Text>
          </TouchableOpacity>

          {categories.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedCategory(cat.key)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {t(cat.labelKey)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.centerStateBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : notifications.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="notifications-off-outline" size={38} color={COLORS.secondaryText} />
            <Text style={styles.emptyText}>{t('noNotificationsYet')}</Text>
          </Card>
        ) : (
          notifications.map((item) => {
            const sevStyle = SEVERITY_COLORS[item.severity] || SEVERITY_COLORS.INFORMATIONAL;
            const localized = resolveLocalizedContent(item);
            const ts = item.eventTimestamp ? new Date(item.eventTimestamp).toLocaleString() : '';

            return (
              <TouchableOpacity
                key={String(item._id)}
                style={[
                  styles.notifCard,
                  !item.isRead && styles.notifCardUnread,
                  SHADOWS.small,
                ]}
                onPress={() =>
                  navigation.navigate('NotificationDetails', {
                    notificationId: item._id,
                    initialEvent: item,
                  })
                }
                activeOpacity={0.85}
              >
                <View style={styles.notifTopRow}>
                  <View
                    style={[
                      styles.sevBadge,
                      { backgroundColor: sevStyle.bg, borderColor: sevStyle.border },
                    ]}
                  >
                    <Text style={[styles.sevBadgeText, { color: sevStyle.text }]}>
                      {getSeverityLabel(item.severity)}
                    </Text>
                  </View>

                  {!item.isRead ? (
                    <View style={styles.unreadPill}>
                      <View style={styles.unreadDot} />
                      <Text style={styles.unreadPillText}>{t('unreadBadgeLabel')}</Text>
                    </View>
                  ) : (
                    <Text style={styles.readText}>{t('readStatusLabel')}</Text>
                  )}
                </View>

                <Text style={styles.notifTitle}>{localized.title}</Text>
                {Boolean(localized.body) && (
                  <Text style={styles.notifBody} numberOfLines={3}>
                    {localized.body}
                  </Text>
                )}

                <View style={styles.notifFooterRow}>
                  <Text style={styles.notifMetaText}>
                    {item.cropOrCommodity ? `${item.cropOrCommodity} • ` : ''}
                    {ts}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.secondaryText} />
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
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
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.secondaryText,
  },
  headerActionIcon: {
    padding: 7,
    borderRadius: 18,
    backgroundColor: '#F0FDF4',
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: 40,
  },
  actionCard: {
    marginBottom: SPACING.sm,
    padding: SPACING.md,
  },
  actionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  unreadSummaryText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },
  markAllPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
  },
  markAllPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.darkGreen,
  },
  evalBtn: {
    backgroundColor: COLORS.primary,
    marginTop: 4,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 10,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  offlineBannerText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
  },
  chipsScroll: {
    paddingVertical: 6,
    gap: 8,
    marginBottom: SPACING.xs,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.darkGreen,
    borderColor: COLORS.darkGreen,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  centerStateBox: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
    gap: 10,
    marginTop: SPACING.sm,
  },
  emptyText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    textAlign: 'center',
    lineHeight: 18,
  },
  notifCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  notifCardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    backgroundColor: '#FAFFFC',
  },
  notifTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sevBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  sevBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  unreadPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  unreadPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  readText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  notifTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginBottom: 4,
  },
  notifBody: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    lineHeight: 18,
  },
  notifFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  notifMetaText: {
    fontSize: 11,
    color: COLORS.secondaryText,
  },
});

export default NotificationCenterScreen;
