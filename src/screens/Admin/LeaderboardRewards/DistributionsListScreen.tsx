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
import { getDistributions } from '../../../services/admin/leaderboardManagement/leaderboardManagement.service';
import { AdminRewardDistribution } from '../../../services/admin/leaderboardManagement/leaderboardManagement.types';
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

const getStatusColors = (status: string, r: RenkFn) => {
  if (status === 'COMPLETED') {
    return {
      backgroundColor: r('vurgu', K.primaryDark, 0.2),
      textColor: r('vurgu', K.cyan),
    };
  }
  if (status === 'FAILED') {
    return {
      backgroundColor: r('zarar', K.errorOpacity, 0.4),
      textColor: r('zarar', K.error),
    };
  }

  return {
    backgroundColor: r('girdi', K.white10),
    textColor: r('soluk', K.textMutedDark),
  };
};

const DistributionsListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [distributions, setDistributions] = useState<AdminRewardDistribution[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDistributions = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getDistributions();
      setDistributions(response);
      setErrorMessage(null);
    } catch (error) {
      setDistributions([]);
      setErrorMessage(
        resolveErrorMessage(error, 'Distributions could not be loaded.'),
      );
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDistributions('initial');
    }, []),
  );

  const renderItem = ({ item }: ListRenderItemInfo<AdminRewardDistribution>) => {
    const statusColors = getStatusColors(item.status, r);
    const meta = item.meta as { distributedCount?: number; totalUsers?: number } | null;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              {item.leaderboardId}
            </Text>
            <Text style={[styles.cardSubtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
              {item.periodType}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColors.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColors.textColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <MetricChip
            label="Period Start"
            value={formatAdminDateTime(item.periodStart)}
            theme={theme}
          />
          <MetricChip
            label="Processed"
            value={formatAdminDateTime(item.processedAt || item.createdAt)}
            theme={theme}
          />
          {meta?.distributedCount !== undefined ? (
            <MetricChip
              label="Rewarded"
              value={String(meta.distributedCount)}
              theme={theme}
            />
          ) : null}
          {meta?.totalUsers !== undefined ? (
            <MetricChip
              label="Total Users"
              value={String(meta.totalUsers)}
              theme={theme}
            />
          ) : null}
        </View>
      </View>
    );
  };

  const completedCount = distributions.filter(d => d.status === 'COMPLETED').length;

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Distribution History"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Distribution History', body: 'Log of all reward distributions that have been processed.' },
          { title: 'Status', body: 'COMPLETED means rewards were successfully granted. FAILED indicates an error occurred during processing.' },
          { title: 'Metadata', body: 'Each distribution shows how many users were rewarded and the total eligible users for that period.' },
        ]}
      />

      <FlatList
        data={distributions}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadDistributions('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="Distribution history"
              description="Review past reward distributions triggered automatically or manually."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip
                  label="Total"
                  value={String(distributions.length)}
                  theme={theme}
                />
                <MetricChip
                  label="Completed"
                  value={String(completedCount)}
                  theme={theme}
                />
              </View>
            </HeroCard>

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading distributions"
                description="Distribution records are being fetched."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Distributions unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && distributions.length === 0 ? (
              <StateCard
                theme={theme}
                title="No distributions yet"
                description="Reward distributions will appear here after they are triggered."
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
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
    textTransform: 'capitalize',
  },
  cardSubtitle: {
    marginTop: verticalScale(6),
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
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
  footerSpacing: {
    height: verticalScale(24),
  },
}));

export default DistributionsListScreen;
