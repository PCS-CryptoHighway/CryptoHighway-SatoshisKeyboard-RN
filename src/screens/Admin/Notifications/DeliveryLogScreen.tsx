import React, { useCallback, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk, type RenkFn } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { getDeliveries } from '../../../services/admin/notificationManagement/notificationManagement.service';
import { AdminNotificationDelivery } from '../../../services/admin/notificationManagement/notificationManagement.types';
import {
  AdminHeader,
  HeroCard,
  MetricChip,
  StateCard,
  formatAdminDateTime,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const getDeliveryStatusColors = (status: string, r: RenkFn) => {
  if (status === 'SENT' || status === 'DELIVERED') {
    return { backgroundColor: r('vurgu', K.primaryDark, 0.2), textColor: r('vurgu', K.cyan) };
  }
  if (status === 'FAILED') {
    return { backgroundColor: r('zarar', K.errorOpacity, 0.4), textColor: r('zarar', K.error) };
  }
  if (status === 'SENDING') {
    return { backgroundColor: r('amber', K.primaryDark, 0.2), textColor: r('amber', K.secondary) };
  }
  return { backgroundColor: r('girdi', K.white10), textColor: r('soluk', K.textMutedDark) };
};

const DeliveryLogScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [deliveries, setDeliveries] = useState<AdminNotificationDelivery[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDeliveries = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getDeliveries();
      setDeliveries(response);
      setErrorMessage(null);
    } catch (error) {
      setDeliveries([]);
      setErrorMessage(resolveErrorMessage(error, 'Deliveries could not be loaded.'));
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDeliveries('initial');
    }, []),
  );

  const renderItem = ({ item }: ListRenderItemInfo<AdminNotificationDelivery>) => {
    const statusColors = getDeliveryStatusColors(item.status, r);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text
              style={[styles.cardTitle, { color: r('metin', K.white2) }]}
              numberOfLines={1}
            >
              {item.title}
            </Text>
            <Text
              style={[styles.cardSubtitle, { color: r('metinYumusak', K.textMutedDark) }]}
              numberOfLines={2}
            >
              {item.body}
            </Text>
          </View>
          <View
            style={[styles.statusBadge, { backgroundColor: statusColors.backgroundColor }]}
          >
            <Text style={[styles.statusText, { color: statusColors.textColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          {item.topic ? (
            <MetricChip label="Topic" value={item.topic} theme={theme} />
          ) : null}
          {item.locale ? (
            <MetricChip label="Locale" value={item.locale} theme={theme} />
          ) : null}
          <MetricChip
            label="Queued"
            value={formatAdminDateTime(item.queuedAt)}
            theme={theme}
          />
          {item.sentAt ? (
            <MetricChip
              label="Sent"
              value={formatAdminDateTime(item.sentAt)}
              theme={theme}
            />
          ) : null}
          {item.deliveredAt ? (
            <MetricChip
              label="Delivered"
              value={formatAdminDateTime(item.deliveredAt)}
              theme={theme}
            />
          ) : null}
          {item.openedAt ? (
            <MetricChip
              label="Opened"
              value={formatAdminDateTime(item.openedAt)}
              theme={theme}
            />
          ) : null}
        </View>

        {item.errorMessage ? (
          <Text
            style={[styles.errorText, { color: r('zarar', K.error) }]}
            numberOfLines={2}
          >
            {item.errorCode ? `[${item.errorCode}] ` : ''}{item.errorMessage}
          </Text>
        ) : null}
      </View>
    );
  };

  const sentCount = deliveries.filter(d => d.status === 'SENT' || d.status === 'DELIVERED').length;
  const failedCount = deliveries.filter(d => d.status === 'FAILED').length;

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Delivery Log"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Delivery Log', body: 'Every push notification delivery is logged here with full status tracking.' },
          { title: 'Status Flow', body: 'QUEUED → SENDING → SENT → DELIVERED. Failed deliveries show error details.' },
          { title: 'Tracking', body: 'Each delivery tracks when it was queued, sent, delivered and opened by the user.' },
          { title: 'Troubleshooting', body: 'Check error codes and messages for failed deliveries to diagnose push notification issues.' },
        ]}
      />

      <FlatList
        data={deliveries}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadDeliveries('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="Delivery log"
              description="Track every notification delivery across all campaigns and system events."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip label="Total" value={String(deliveries.length)} theme={theme} />
                <MetricChip label="Sent" value={String(sentCount)} theme={theme} />
                <MetricChip label="Failed" value={String(failedCount)} theme={theme} />
              </View>
            </HeroCard>

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading deliveries"
                description="Delivery records are being fetched."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Deliveries unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && deliveries.length === 0 ? (
              <StateCard
                theme={theme}
                title="No deliveries yet"
                description="Notification deliveries will appear here after campaigns are executed."
              />
            ) : null}
          </View>
        }
        ListFooterComponent={<View style={styles.footerSpacing} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: { flex: 1 },
  listContent: { paddingBottom: verticalScale(32) },
  content: {
    paddingHorizontal: horizontalScale(20),
    gap: verticalScale(16),
  },
  heroMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginTop: verticalScale(16),
  },
  card: {
    marginHorizontal: horizontalScale(20),
    marginTop: verticalScale(14),
    padding: horizontalScale(18),
    borderRadius: moderateScale(22),
    backgroundColor: r('kart', K.cardBg),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
    gap: verticalScale(12),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: horizontalScale(12),
  },
  cardCopy: { flex: 1 },
  cardTitle: {
    fontSize: moderateScale(16),
    fontFamily: 'Inter-Bold',
  },
  cardSubtitle: {
    marginTop: verticalScale(4),
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Regular',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  statusText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Bold',
    letterSpacing: 0.3,
  },
  errorText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
  },
  footerSpacing: {
    height: verticalScale(24),
  },
}));

export default DeliveryLogScreen;
