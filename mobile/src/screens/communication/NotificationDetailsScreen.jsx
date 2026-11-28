import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../constants/theme';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { communicationService } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

export const NotificationDetailsScreen = ({ navigation, route }) => {
  const { notificationId, initialEvent } = route?.params || {};
  const { t, language } = useLanguage();

  const [event, setEvent] = useState(initialEvent || null);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingRead, setMarkingRead] = useState(false);

  const loadDetails = async () => {
    if (!notificationId) {
      setLoading(false);
      return;
    }
    try {
      const res = await communicationService.getNotificationById(notificationId);
      if (res?.notification) {
        setEvent(res.notification);
        setDeliveries(Array.isArray(res.deliveries) ? res.deliveries : []);
      }
    } catch (_err) {
      
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [notificationId]);

  const handleMarkRead = async () => {
    if (!event?._id) return;
    setMarkingRead(true);
    try {
      const res = await communicationService.markNotificationRead(event._id);
      if (res?.notification) {
        setEvent(res.notification);
      }
    } catch (_err) {
      
    } finally {
      setMarkingRead(false);
    }
  };

  const handleOpenDeepLink = () => {
    const screen = event?.deepLink?.screen;
    if (!screen) return;
    try {
      navigation.navigate(screen, event.deepLink?.params || {});
    } catch (_err) {
      navigation.navigate('MainTabs');
    }
  };

  const resolveDeliveryStatusLabel = (status) => {
    switch (status) {
      case 'PENDING_PROVIDER_CONFIG':
        return t('statusPendingConfig');
      case 'ACCEPTED':
      case 'SENT':
        return t('statusAccepted');
      case 'DELIVERED':
      case 'READ':
        return t('statusDelivered');
      case 'FAILED':
      case 'UNDELIVERED':
      case 'REJECTED':
      case 'DEAD_LETTER':
        return t('statusFailed');
      default:
        return status || 'QUEUED';
    }
  };

  const locMap = event?.localizedContent || {};
  const content = locMap[language] || locMap[event?.preferredLanguage] || locMap.en || locMap.gu || locMap.hi || {};
  const sourceCitation = event?.metadata?.sourceCitation || event?.sourceModule || '';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primaryText} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{t('notificationDetailsTitle')}</Text>
          {Boolean(event?.severity) && (
            <Text style={styles.headerSub}>{event.severity}</Text>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading && !event ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <>
            <Card style={styles.mainCard}>
              <View style={styles.metaTopRow}>
                <Text style={styles.categoryTag}>{event?.category || event?.sourceModule}</Text>
                <Text style={styles.readTag}>
                  {event?.isRead ? t('readStatusLabel') : t('unreadBadgeLabel')}
                </Text>
              </View>

              <Text style={styles.titleText}>{content.title || event?.eventType}</Text>
              <Text style={styles.bodyText}>{content.body || content.shortSummary || ''}</Text>

              {Boolean(sourceCitation) && (
                <View style={styles.sourceBox}>
                  <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.darkGreen} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sourceTitle}>{t('sourceProvenanceLabel')}</Text>
                    <Text style={styles.sourceDesc}>
                      {typeof sourceCitation === 'string'
                        ? sourceCitation
                        : JSON.stringify(sourceCitation)}
                    </Text>
                  </View>
                </View>
              )}

              <View style={styles.actionBtnCol}>
                {!event?.isRead && (
                  <Button
                    title={t('markReadBtn')}
                    onPress={handleMarkRead}
                    loading={markingRead}
                    variant="outline"
                  />
                )}
                {Boolean(event?.deepLink?.screen) && (
                  <Button
                    title={t('openRelevantModule')}
                    onPress={handleOpenDeepLink}
                    style={{ backgroundColor: COLORS.primary }}
                  />
                )}
              </View>
            </Card>

            <Text style={styles.sectionHeading}>{t('deliveryStatusHeading')}</Text>
            <Card style={styles.deliveryCard}>
              {deliveries.length === 0 ? (
                <Text style={styles.emptyDeliveryText}>{t('noDeliveryRecords')}</Text>
              ) : (
                deliveries.map((del, idx) => (
                  <View
                    key={String(del._id || idx)}
                    style={[styles.deliveryItem, idx > 0 && styles.deliveryItemBorder]}
                  >
                    <View style={styles.delRowTop}>
                      <Text style={styles.delChannel}>
                        {String(del.channel || '').toUpperCase()} ({del.provider})
                      </Text>
                      {del.fallbackFromDeliveryId && (
                        <View style={styles.fallbackPill}>
                          <Text style={styles.fallbackPillText}>{t('fallbackBadge')}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.delStatus}>{resolveDeliveryStatusLabel(del.deliveryStatus)}</Text>
                    <Text style={styles.delMeta}>
                      {del.language?.toUpperCase()} • {del.recipientMasked || ''} • {t('attemptCountLabel')}:{' '}
                      {del.attemptCount || 0}
                    </Text>
                    {Boolean(del.failureReason) && (
                      <Text style={styles.failureReason}>{del.failureReason}</Text>
                    )}
                  </View>
                ))
              )}
            </Card>
          </>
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
    gap: 10,
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  headerSub: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.darkGreen,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
  },
  centerBox: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  mainCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  metaTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.darkGreen,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  readTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  titleText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginBottom: 8,
  },
  bodyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primaryText,
    lineHeight: 22,
  },
  sourceBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: SPACING.md,
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  sourceTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065F46',
  },
  sourceDesc: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
  },
  actionBtnCol: {
    marginTop: SPACING.md,
    gap: 10,
  },
  sectionHeading: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.darkGreen,
    marginBottom: 6,
  },
  deliveryCard: {
    padding: SPACING.md,
  },
  emptyDeliveryText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
  },
  deliveryItem: {
    paddingVertical: 8,
  },
  deliveryItemBorder: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 6,
    paddingTop: 10,
  },
  delRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  delChannel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  fallbackPill: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  fallbackPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1E40AF',
  },
  delStatus: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.darkGreen,
    marginTop: 3,
  },
  delMeta: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  failureReason: {
    fontSize: 11,
    color: '#B91C1C',
    marginTop: 4,
  },
});

export default NotificationDetailsScreen;
