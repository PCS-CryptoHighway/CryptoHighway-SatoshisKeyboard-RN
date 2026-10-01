import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  ListRenderItemInfo,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk, type RenkFn } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  executeCampaign,
  getCampaigns,
} from '../../../services/admin/notificationManagement/notificationManagement.service';
import { AdminNotificationCampaign } from '../../../services/admin/notificationManagement/notificationManagement.types';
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
    return { backgroundColor: r('vurgu', K.primaryDark, 0.2), textColor: r('vurgu', K.cyan) };
  }
  if (status === 'FAILED' || status === 'CANCELLED') {
    return { backgroundColor: r('zarar', K.errorOpacity, 0.4), textColor: r('zarar', K.error) };
  }
  if (status === 'RUNNING') {
    return { backgroundColor: r('amber', K.primaryDark, 0.2), textColor: r('amber', K.secondary) };
  }
  if (status === 'SCHEDULED') {
    return { backgroundColor: r('girdi', K.white10), textColor: r('vurgu', K.cyan) };
  }

  return { backgroundColor: r('girdi', K.white10), textColor: r('soluk', K.textMutedDark) };
};

const CampaignListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [campaigns, setCampaigns] = useState<AdminNotificationCampaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCampaigns = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getCampaigns();
      setCampaigns(response);
      setErrorMessage(null);
    } catch (error) {
      setCampaigns([]);
      setErrorMessage(resolveErrorMessage(error, 'Campaigns could not be loaded.'));
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCampaigns('initial');
    }, []),
  );

  const handleExecute = (campaign: AdminNotificationCampaign) => {
    Alert.alert(
      'Execute Campaign',
      `This will immediately send notifications for "${campaign.name}" to the target audience. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Execute',
          style: 'destructive',
          onPress: async () => {
            try {
              await executeCampaign(campaign.id);
              Alert.alert('Success', 'Campaign execution started.');
              loadCampaigns('refresh');
            } catch (error) {
              Alert.alert(
                'Execution Failed',
                resolveErrorMessage(error, 'Campaign could not be executed.'),
              );
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: ListRenderItemInfo<AdminNotificationCampaign>) => {
    const statusColors = getStatusColors(item.status, r);
    const canExecute = item.status === 'SCHEDULED' || item.status === 'DRAFT';
    const canEdit = item.status === 'DRAFT' || item.status === 'SCHEDULED';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              {item.name}
            </Text>
            <Text style={[styles.cardSubtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
              {item.type}{item.cron ? ` • ${item.cron}` : ''}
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
          {item.titleOverride ? (
            <MetricChip
              label="Title"
              value={item.titleOverride.length > 20 ? item.titleOverride.slice(0, 20) + '…' : item.titleOverride}
              theme={theme}
            />
          ) : null}
          <MetricChip
            label="Topics"
            value={item.includeTopics.length > 0 ? item.includeTopics.join(', ') : 'All'}
            theme={theme}
          />
          <MetricChip
            label="Created"
            value={formatAdminDateTime(item.createdAt)}
            theme={theme}
          />
          {item.scheduledAt ? (
            <MetricChip
              label="Scheduled"
              value={formatAdminDateTime(item.scheduledAt)}
              theme={theme}
            />
          ) : null}
        </View>

        <View style={styles.actionsRow}>
          {canEdit ? (
            <Pressable
              onPress={() =>
                navigation.navigate('CampaignForm', {
                  mode: 'edit',
                  campaignId: item.id,
                })
              }
              style={[styles.actionButton, { borderColor: r('cizgi', K.white10) }]}
            >
              <Text style={[styles.actionText, { color: r('metin', K.white2) }]}>
                Edit
              </Text>
            </Pressable>
          ) : null}
          {canExecute ? (
            <Pressable
              onPress={() => handleExecute(item)}
              style={[styles.actionButton, { borderColor: r('vurgu', K.cyan), backgroundColor: r('vurgu', K.primaryDark, 0.2) }]}
            >
              <Text style={[styles.actionText, { color: r('vurgu', K.cyan) }]}>
                Execute
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() =>
              navigation.navigate('CampaignDetail', { campaignId: item.id })
            }
            style={[styles.actionButton, { borderColor: r('cizgi', K.white10) }]}
          >
            <Text style={[styles.actionText, { color: r('metin', K.white2) }]}>
              Details
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const scheduledCount = campaigns.filter(c => c.status === 'SCHEDULED').length;

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Campaigns"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Campaigns', body: 'Push notification campaigns allow you to send targeted messages to user segments.' },
          { title: 'Types', body: 'ONE_OFF campaigns send once. RECURRING campaigns repeat based on a CRON schedule.' },
          { title: 'Status Flow', body: 'DRAFT → SCHEDULED → RUNNING → COMPLETED. Failed campaigns can be retried.' },
          { title: 'Execution', body: 'Execute a campaign to immediately send notifications. Only SCHEDULED or DRAFT campaigns can be executed.' },
          { title: 'Topics', body: 'Campaigns target users who have subscribed to specific notification topics (SYSTEM, MARKETING, etc.).' },
        ]}
      />

      <FlatList
        data={campaigns}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadCampaigns('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="Notification campaigns"
              description="Send targeted push notifications to your users with one-off or recurring campaigns."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip label="Total" value={String(campaigns.length)} theme={theme} />
                <MetricChip label="Scheduled" value={String(scheduledCount)} theme={theme} />
              </View>
            </HeroCard>

            <Button
              label="Create Campaign"
              onPress={() => navigation.navigate('CampaignForm', { mode: 'create' })}
              style={[styles.primaryButton]}
            />

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading campaigns"
                description="Campaigns are being fetched."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Campaigns unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && campaigns.length === 0 ? (
              <StateCard
                theme={theme}
                title="No campaigns yet"
                description="Create your first notification campaign to start reaching users."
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
  primaryButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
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
  actionsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: moderateScale(16),
    paddingVertical: verticalScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: r('girdi', K.surface2),
  },
  actionText: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Bold',
  },
  footerSpacing: {
    height: verticalScale(24),
  },
}));

export default CampaignListScreen;
