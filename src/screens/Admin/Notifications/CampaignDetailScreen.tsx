import React, { useCallback, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk, type RenkFn } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  getCampaignById,
  getCampaignRuns,
} from '../../../services/admin/notificationManagement/notificationManagement.service';
import {
  AdminCampaignRun,
  AdminNotificationCampaign,
} from '../../../services/admin/notificationManagement/notificationManagement.types';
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

const getRunStatusColors = (status: string, r: RenkFn) => {
  if (status === 'COMPLETED') {
    return { backgroundColor: r('vurgu', K.primaryDark, 0.2), textColor: r('vurgu', K.cyan) };
  }
  if (status === 'FAILED') {
    return { backgroundColor: r('zarar', K.errorOpacity, 0.4), textColor: r('zarar', K.error) };
  }
  if (status === 'RUNNING') {
    return { backgroundColor: r('amber', K.primaryDark, 0.2), textColor: r('amber', K.secondary) };
  }
  return { backgroundColor: r('girdi', K.white10), textColor: r('soluk', K.textMutedDark) };
};

const CampaignDetailScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const campaignId: string = route.params?.campaignId;

  const [campaign, setCampaign] = useState<AdminNotificationCampaign | null>(null);
  const [runs, setRuns] = useState<AdminCampaignRun[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);

      const [campaignData, runsData] = await Promise.all([
        getCampaignById(campaignId),
        getCampaignRuns(),
      ]);

      setCampaign(campaignData);
      setRuns(runsData.filter(run => run.campaignId === campaignId));
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(resolveErrorMessage(error, 'Campaign details could not be loaded.'));
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData('initial');
    }, [campaignId]),
  );

  const renderRun = ({ item }: ListRenderItemInfo<AdminCampaignRun>) => {
    const statusColors = getRunStatusColors(item.status, r);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              Run
            </Text>
            <Text style={[styles.cardSubtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
              Planned: {formatAdminDateTime(item.plannedAt)}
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
          {item.targetCount !== null ? (
            <MetricChip label="Target" value={String(item.targetCount)} theme={theme} />
          ) : null}
          {item.sentCount !== null ? (
            <MetricChip label="Sent" value={String(item.sentCount)} theme={theme} />
          ) : null}
          {item.successCount !== null ? (
            <MetricChip label="Success" value={String(item.successCount)} theme={theme} />
          ) : null}
          {item.failCount !== null ? (
            <MetricChip label="Failed" value={String(item.failCount)} theme={theme} />
          ) : null}
          {item.startedAt ? (
            <MetricChip label="Started" value={formatAdminDateTime(item.startedAt)} theme={theme} />
          ) : null}
          {item.completedAt ? (
            <MetricChip label="Completed" value={formatAdminDateTime(item.completedAt)} theme={theme} />
          ) : null}
        </View>

        {item.lastError ? (
          <Text style={[styles.errorText, { color: r('zarar', K.error) }]} numberOfLines={3}>
            {item.lastError}
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Campaign Details"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Campaign Details', body: 'View campaign configuration and execution history.' },
          { title: 'Runs', body: 'Each execution creates a run record with target count, sent/success/fail metrics and timing.' },
          { title: 'Errors', body: 'If a run failed, the error message is displayed below the run metrics.' },
        ]}
      />

      <FlatList
        data={runs}
        keyExtractor={item => item.id}
        renderItem={renderRun}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadData('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            {campaign ? (
              <HeroCard
                title={campaign.name}
                description={`${campaign.type} campaign • ${campaign.status}`}
                theme={theme}
              >
                <View style={styles.heroMetrics}>
                  <MetricChip label="Type" value={campaign.type} theme={theme} />
                  <MetricChip label="Status" value={campaign.status} theme={theme} />
                  <MetricChip
                    label="Topics"
                    value={campaign.includeTopics.join(', ') || 'All'}
                    theme={theme}
                  />
                  <MetricChip
                    label="Created"
                    value={formatAdminDateTime(campaign.createdAt)}
                    theme={theme}
                  />
                  {campaign.scheduledAt ? (
                    <MetricChip
                      label="Scheduled"
                      value={formatAdminDateTime(campaign.scheduledAt)}
                      theme={theme}
                    />
                  ) : null}
                  {campaign.cron ? (
                    <MetricChip label="CRON" value={campaign.cron} theme={theme} />
                  ) : null}
                  {campaign.titleOverride ? (
                    <MetricChip label="Title" value={campaign.titleOverride} theme={theme} />
                  ) : null}
                  {campaign.lastError ? (
                    <MetricChip label="Last Error" value={campaign.lastError} theme={theme} />
                  ) : null}
                </View>
              </HeroCard>
            ) : null}

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading details"
                description="Campaign data is being fetched."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Details unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && runs.length === 0 ? (
              <StateCard
                theme={theme}
                title="No runs yet"
                description="This campaign has not been executed. Execute it to see run history."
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
  errorText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
  },
  footerSpacing: {
    height: verticalScale(24),
  },
}));

export default CampaignDetailScreen;
