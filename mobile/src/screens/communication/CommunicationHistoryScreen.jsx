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
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../constants/theme';
import Card from '../../components/common/Card';
import { communicationService } from '../../services/api';
import { useLanguage } from '../../contexts/LanguageContext';

export const CommunicationHistoryScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('deliveries');
  const [deliveries, setDeliveries] = useState([]);
  const [consentHistory, setConsentHistory] = useState([]);
  const [providers, setProviders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [historyRes, consentRes, providerRes] = await Promise.all([
        communicationService.getHistory({ limit: 40 }),
        communicationService.getConsents(),
        communicationService.getProvidersStatus(),
      ]);
      setDeliveries(Array.isArray(historyRes?.deliveries) ? historyRes.deliveries : []);
      setConsentHistory(Array.isArray(consentRes?.consentHistory) ? consentRes.consentHistory : []);
      setProviders(providerRes?.providers || null);
    } catch (_err) {
      
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const renderStatusText = (status) => {
    if (status === 'PENDING_PROVIDER_CONFIG') return t('statusPendingConfig');
    if (status === 'ACCEPTED' || status === 'SENT') return t('statusAccepted');
    if (status === 'DELIVERED' || status === 'READ') return t('statusDelivered');
    if (['FAILED', 'UNDELIVERED', 'REJECTED', 'DEAD_LETTER'].includes(status)) return t('statusFailed');
    return status;
  };

  const anyUnconfigured =
    providers &&
    (!providers.whatsapp?.configured || !providers.sms?.configured || !providers.voice?.configured);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primaryText} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{t('commHistoryTitle')}</Text>
          <Text style={styles.headerSubtitle}>{t('commHistorySubtitle')}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            colors={[COLORS.primary]}
          />
        }
      >
        
        {providers && (
          <Card style={styles.providerCard}>
            <Text style={styles.providerTitle}>{t('providerStatusHeading')}</Text>
            <View style={styles.providerBadgesRow}>
              {['whatsapp', 'sms', 'voice'].map((key) => {
                const cfg = providers[key] || {};
                return (
                  <View
                    key={key}
                    style={[
                      styles.provBadge,
                      cfg.configured ? styles.provReady : styles.provPending,
                    ]}
                  >
                    <Text style={styles.provBadgeText}>
                      {key.toUpperCase()}: {cfg.modeLabel || (cfg.configured ? 'LIVE' : 'UNCONFIGURED')}
                    </Text>
                  </View>
                );
              })}
            </View>
            {anyUnconfigured && (
              <Text style={styles.provNotice}>{t('pendingProviderConfigNotice')}</Text>
            )}
          </Card>
        )}

        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'deliveries' && styles.tabBtnActive]}
            onPress={() => setActiveTab('deliveries')}
          >
            <Text style={[styles.tabText, activeTab === 'deliveries' && styles.tabTextActive]}>
              {t('historyTabDeliveries')} ({deliveries.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'consents' && styles.tabBtnActive]}
            onPress={() => setActiveTab('consents')}
          >
            <Text style={[styles.tabText, activeTab === 'consents' && styles.tabTextActive]}>
              {t('historyTabConsents')} ({consentHistory.length})
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : activeTab === 'deliveries' ? (
          deliveries.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>{t('noCommHistory')}</Text>
            </Card>
          ) : (
            deliveries.map((item) => (
              <Card key={String(item._id)} style={styles.logCard}>
                <View style={styles.logHeaderRow}>
                  <Text style={styles.logChannel}>
                    {String(item.channel || '').toUpperCase()} • {item.provider}
                  </Text>
                  <Text style={styles.logDate}>
                    {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
                  </Text>
                </View>
                <Text style={styles.logStatus}>{renderStatusText(item.deliveryStatus)}</Text>
                <Text style={styles.logMeta}>
                  {item.templateKey || ''} • {item.recipientMasked || ''} • {t('attemptCountLabel')}:{' '}
                  {item.attemptCount || 0}
                </Text>
                {Boolean(item.failureReason) && (
                  <Text style={styles.errorReason}>{item.failureReason}</Text>
                )}
              </Card>
            ))
          )
        ) : consentHistory.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t('noCommHistory')}</Text>
          </Card>
        ) : (
          consentHistory.map((c) => {
            const granted = c.consentStatus === 'GRANTED' && c.isActive;
            return (
              <Card key={String(c._id)} style={styles.logCard}>
                <View style={styles.logHeaderRow}>
                  <Text style={styles.logChannel}>
                    {String(c.channel || '').toUpperCase()} ({c.purpose})
                  </Text>
                  <View style={[styles.consentPill, granted ? styles.consentOn : styles.consentOff]}>
                    <Text style={styles.consentPillText}>{c.consentStatus}</Text>
                  </View>
                </View>
                <Text style={styles.logMeta}>
                  {c.consentVersion} • {c.consentSource}
                </Text>
                <Text style={styles.logDate}>
                  {c.consentTimestamp ? new Date(c.consentTimestamp).toLocaleString() : ''}
                </Text>
              </Card>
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
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.secondaryText,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
  },
  providerCard: {
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    backgroundColor: '#F8FAFC',
  },
  providerTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
    marginBottom: 8,
  },
  providerBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  provBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  provReady: {
    backgroundColor: '#DCFCE7',
  },
  provPending: {
    backgroundColor: '#FEF3C7',
  },
  provBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  provNotice: {
    fontSize: 11,
    color: '#92400E',
    marginTop: 8,
    lineHeight: 16,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.darkGreen,
    borderColor: COLORS.darkGreen,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  centerBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyCard: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    textAlign: 'center',
  },
  logCard: {
    padding: SPACING.md,
    marginBottom: SPACING.xs,
  },
  logHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logChannel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  logDate: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  logStatus: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.darkGreen,
    marginTop: 4,
  },
  logMeta: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  errorReason: {
    fontSize: 11,
    color: '#B91C1C',
    marginTop: 4,
  },
  consentPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  consentOn: {
    backgroundColor: '#DCFCE7',
  },
  consentOff: {
    backgroundColor: '#FEE2E2',
  },
  consentPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
});

export default CommunicationHistoryScreen;
