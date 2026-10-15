import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  Platform,
  RefreshControl,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import { buyukHarf } from '../../../sk/harf/harf';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { AdminHeader } from '../Caravan/CaravanAdminShared';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { getSignalHistory } from '../../../services/signal/signal.service';
import { ICurrentSignal } from '../../../services/signal/signal.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { oranMetni } from '../../../sk/sayi/sayi';

const PAGE_SIZE = 20;

const formatAdminDateTime = (value?: string) => {
  if (!value) return 'Not available';

  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const resolveErrorMessage = (error: unknown, fallback: string) => {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string' &&
    error.message.trim()
  ) {
    return error.message;
  }

  return fallback;
};

const SignalHistoryScreen = () => {
  const r = useRenk();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [items, setItems] = useState<ICurrentSignal[]>([]);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [initialLoading, setInitialLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const loadHistory = async (mode: 'initial' | 'refresh' | 'more') => {
    const nextCursor = mode === 'more' ? cursor : undefined;

    try {
      if (mode === 'initial') {
        setInitialLoading(true);
      }
      if (mode === 'refresh') {
        setRefreshing(true);
      }
      if (mode === 'more') {
        setLoadingMore(true);
      }

      const response = await getSignalHistory({
        cursor: nextCursor,
        limit: PAGE_SIZE,
      });

      setCursor(response.cursor);
      setErrorMessage(null);
      if (mode !== 'more') {
        setExpandedIds({});
      }
      setItems(previous =>
        mode === 'more' ? [...previous, ...response.data] : response.data,
      );
    } catch (error) {
      if (mode !== 'more') {
        setItems([]);
        setCursor(undefined);
        setExpandedIds({});
      }
      setErrorMessage(
        resolveErrorMessage(error, 'Failed to fetch signal history.'),
      );
    } finally {
      if (mode === 'initial') {
        setInitialLoading(false);
      }
      if (mode === 'refresh') {
        setRefreshing(false);
      }
      if (mode === 'more') {
        setLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadHistory('initial');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused]);

  const handleRefresh = () => {
    if (!refreshing) {
      loadHistory('refresh');
    }
  };

  const handleLoadMore = () => {
    if (loadingMore || initialLoading || refreshing || !cursor) {
      return;
    }

    loadHistory('more');
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds(previous => ({
      ...previous,
      [id]: !previous[id],
    }));
  };

  const summaryText = useMemo(() => {
    if (items.length === 0) {
      return 'No published signals found yet.';
    }

    return `${items.length} signal snapshots loaded${cursor ? ' with more available.' : '.'}`;
  }, [cursor, items.length]);

  const renderItem = ({ item }: ListRenderItemInfo<ICurrentSignal>) => {
    const expanded = Boolean(expandedIds[item.id]);

    return (
      <Pressable
        onPress={() => toggleExpanded(item.id)}
        style={[
          styles.historyCard,
          {
            backgroundColor: r('kart', K.cardBg),
            borderColor: r('vurgu', K.cyan20, 0.2),
          },
        ]}
      >
        <View style={styles.historyHeader}>
          <View style={styles.historyHeaderCopy}>
            <Text
              style={[styles.historyDate, { color: r('soluk', K.textMutedDark) }]}
            >
              {formatAdminDateTime(item.createdAt)}
            </Text>
            <Text
              style={[styles.historyTitle, { color: r('metin', K.white2) }]}
            >
              {item.currentMarket}
            </Text>
            <Text
              style={[
                styles.historySubtitle,
                { color: r('metinYumusak', K.textMutedDark) },
              ]}
            >
              {item.truePositionLabel || 'No label'} · {item.marketTrend}
            </Text>
          </View>
          <View
            style={[
              styles.historyBadge,
              { backgroundColor: r('vurgu', K.primaryDark, 0.2) },
            ]}
          >
            <Text
              style={[styles.historyBadgeText, { color: r('vurgu', K.cyan) }]}
            >
              {expanded ? 'HIDE' : 'OPEN'}
            </Text>
          </View>
        </View>

        <View style={styles.metricRow}>
          <HistoryMetric label="Trend" value={String(item.trendValue)} />
          <HistoryMetric
            label="MTPI"
            value={`${item.mediumTermProbability} (${item.mtpiValue})`}
          />
          <HistoryMetric
            label="LTPI"
            value={`${item.longTermProbability} (${item.ltpiValue})`}
          />
        </View>

        <View style={styles.assetRow}>
          {item.assets.map(asset => (
            <View
              key={asset.id}
              style={[
                styles.assetPill,
                { backgroundColor: r('girdi', K.surface2) },
              ]}
            >
              <Text
                style={[styles.assetPillText, { color: r('metin', K.white2) }]}
              >
                {asset.symbol.toUpperCase()} {oranMetni(asset.percentage, 'en')}
              </Text>
            </View>
          ))}
        </View>

        {expanded ? (
          <View
            style={[
              styles.expandedPanel,
              { borderTopColor: r('cizgi', K.surfaceDark4) },
            ]}
          >
            <Text
              style={[styles.expandedLabel, { color: r('soluk', K.textMutedDark) }]}
            >
              {buyukHarf('Description', 'kod')}
            </Text>
            <Text
              style={[
                styles.expandedDescription,
                { color: r('metin', K.white2) },
              ]}
            >
              {item.description}
            </Text>
            <Text
              style={[styles.expandedMeta, { color: r('soluk', K.textMutedDark) }]}
            >
              Signal ID {item.id}
            </Text>
          </View>
        ) : null}
      </Pressable>
    );
  };

  const renderEmptyState = () => {
    if (initialLoading) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={r('vurgu', K.cyan)} />
          <Text style={[styles.emptyTitle, { color: r('metin', K.white2) }]}>
            Loading history
          </Text>
          <Text style={[styles.emptyText, { color: r('metinYumusak', K.textMutedDark) }]}>
            Pulling historical signals from the backend timeline.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text style={[styles.emptyTitle, { color: r('metin', K.white2) }]}>
          Signal history is empty
        </Text>
        <Text style={[styles.emptyText, { color: r('metinYumusak', K.textMutedDark) }]}>
          {errorMessage ?? 'Publish signals to start building the admin audit trail.'}
        </Text>
      </View>
    );
  };

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      <AdminHeader
        title="Signal History"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Signal History', body: 'This screen lists all previously published signals in chronological order.' },
          { title: 'Reviewing Past Signals', body: 'Tap any signal to view its full details including asset allocations and timestamps.' },
        ]}
      />

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.35}
        ListHeaderComponent={
          <View
            style={[
              styles.heroCard,
              {
                backgroundColor: r('kart', K.cardBg),
                borderColor: r('vurgu', K.cyan20, 0.2),
              },
            ]}
          >
            <Text style={[styles.heroTitle, { color: r('metin', K.white2) }]}>
              Signal History
            </Text>
            <Text
              style={[
                styles.heroDescription,
                { color: r('metinYumusak', K.textMutedDark) },
              ]}
            >
              Review previously created signals. Pull to refresh or scroll to load more.
            </Text>
            <Text style={[styles.summaryText, { color: r('soluk', K.textMutedDark) }]}>
              {summaryText}
            </Text>
            {errorMessage ? (
              <Text style={[styles.errorText, { color: r('zarar', K.error) }]}>
                {errorMessage}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={renderEmptyState()}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={r('vurgu', K.cyan)}
          />
        }
      />
    </View>
  );
};

type HistoryMetricProps = {
  label: string;
  value: string;
};

const HistoryMetric = ({ label, value }: HistoryMetricProps) => {
  const r = useRenk();

  return (
    <View
      style={[
        styles.metricCard,
        {
          backgroundColor: r('girdi', K.surface2),
          borderColor: r('cizgi', K.white10),
        },
      ]}
    >
      <Text style={[styles.metricLabel, { color: r('soluk', K.textMutedDark) }]}>
        {label}
      </Text>
      <Text style={[styles.metricValue, { color: r('metin', K.white2) }]}>
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  assetPill: {
    borderRadius: 999,
    marginRight: horizontalScale(8),
    marginTop: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  assetPillText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
  },
  assetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: verticalScale(14),
  },
  container: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(48),
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginTop: verticalScale(10),
    textAlign: 'center',
  },
  emptyTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
    marginTop: verticalScale(16),
  },
  errorText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    marginTop: verticalScale(12),
  },
  expandedDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginTop: verticalScale(8),
  },
  expandedLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    letterSpacing: 0.3,
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
  },
  expandedMeta: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    marginTop: verticalScale(14),
  },
  expandedPanel: {
    borderTopWidth: 1,
    marginTop: verticalScale(18),
    paddingTop: verticalScale(16),
  },
  footerLoader: {
    paddingBottom: verticalScale(28),
    paddingTop: verticalScale(10),
  },
  header: {
    paddingHorizontal: horizontalScale(12),
    paddingTop: verticalScale(Platform.OS === 'android' ? 34 : 52),
  },
  heroCard: {
    borderRadius: moderateScale(28),
    borderWidth: 1,
    marginBottom: verticalScale(18),
    padding: horizontalScale(20),
  },
  heroDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginTop: verticalScale(10),
  },
  heroTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(24),
    marginTop: verticalScale(14),
  },
  historyBadge: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  historyBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    letterSpacing: 0.3,
  },
  historyCard: {
    borderRadius: moderateScale(24),
    borderWidth: 1,
    marginBottom: verticalScale(14),
    padding: horizontalScale(18),
  },
  historyDate: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
  historyHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  historyHeaderCopy: {
    flex: 1,
    paddingRight: horizontalScale(12),
  },
  historySubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    marginTop: verticalScale(8),
  },
  historyTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(19),
    marginTop: verticalScale(10),
  },
  listContent: {
    paddingBottom: verticalScale(36),
    paddingHorizontal: horizontalScale(20),
  },
  metricCard: {
    borderRadius: moderateScale(18),
    borderWidth: 1,
    flex: 1,
    minHeight: verticalScale(82),
    padding: horizontalScale(12),
  },
  metricLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
  },
  metricRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    marginTop: verticalScale(18),
  },
  metricValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
    marginTop: verticalScale(8),
  },
  summaryText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    marginTop: verticalScale(16),
  },
});

export default SignalHistoryScreen;
