import React, { useCallback, useState } from 'react';
import {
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
import { getRewardCampaigns } from '../../../services/admin/rewardCampaignManagement/rewardCampaignManagement.service';
import { AdminRewardCampaign } from '../../../services/admin/rewardCampaignManagement/rewardCampaignManagement.types';
import {
  AdminHeader,
  HeroCard,
  MetricChip,
  StateCard,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const getActiveColors = (isActive: boolean, r: RenkFn) => {
  if (isActive) {
    return { backgroundColor: r('vurgu', K.primaryDark, 0.2), textColor: r('vurgu', K.cyan) };
  }
  return { backgroundColor: r('girdi', K.white10), textColor: r('soluk', K.textMutedDark) };
};

const formatType = (type: string) => {
  if (type === 'NEW_USER_DAILY') return 'New User Daily';
  if (type === 'FIRST_N_USERS') return 'First N Users';
  return type;
};

const RewardCampaignListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [campaigns, setCampaigns] = useState<AdminRewardCampaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCampaigns = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getRewardCampaigns();
      setCampaigns(response);
      setErrorMessage(null);
    } catch (error) {
      setCampaigns([]);
      setErrorMessage(resolveErrorMessage(error, 'Reward campaigns could not be loaded.'));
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

  const renderItem = ({ item }: ListRenderItemInfo<AdminRewardCampaign>) => {
    const activeColors = getActiveColors(item.isActive, r);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              {item.name}
            </Text>
            <Text style={[styles.cardSubtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
              {formatType(item.type)}
            </Text>
          </View>
          <View
            style={[styles.statusBadge, { backgroundColor: activeColors.backgroundColor }]}
          >
            <Text style={[styles.statusText, { color: activeColors.textColor }]}>
              {item.isActive ? 'ACTIVE' : 'INACTIVE'}
            </Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          {item.type === 'NEW_USER_DAILY' ? (
            <MetricChip label="Days" value={String(item.durationDays)} theme={theme} />
          ) : null}
          {item.maxParticipants !== null ? (
            <MetricChip label="Max Users" value={String(item.maxParticipants)} theme={theme} />
          ) : null}
          <MetricChip
            label="Participants"
            value={String(item.currentParticipants)}
            theme={theme}
          />
          <MetricChip
            label="Total USD"
            value={`$${item.totalPotentialRewardUsd}`}
            theme={theme}
          />
        </View>

        {item.description ? (
          <Text
            style={[styles.descriptionText, { color: r('metinYumusak', K.textMutedDark) }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        ) : null}

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() =>
              navigation.navigate('RewardCampaignForm', {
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
          <Pressable
            onPress={() =>
              navigation.navigate('RewardCampaignDetail', { campaignId: item.id })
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

  const activeCount = campaigns.filter(c => c.isActive).length;

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Campaigns"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Campaign List', body: 'All reward campaigns with status, participants and reward totals.' },
          { title: 'Active vs Inactive', body: 'Only active campaigns enroll new users. Inactive campaigns preserve data but stop enrollment.' },
          { title: 'Participants', body: 'Shows how many users have been enrolled or received rewards from this campaign.' },
          { title: 'Total USD', body: 'The total potential reward value across all participants and daily tasks.' },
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
              title="Reward campaigns"
              description="Promotional campaigns that distribute rewards to users based on tasks or registration."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip label="Total" value={String(campaigns.length)} theme={theme} />
                <MetricChip label="Active" value={String(activeCount)} theme={theme} />
              </View>
            </HeroCard>

            <Button
              label="Create Campaign"
              onPress={() => navigation.navigate('RewardCampaignForm', { mode: 'create' })}
              style={[styles.primaryButton]}
            />

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading campaigns"
                description="Reward campaigns are being fetched."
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
                description="Create your first reward campaign to start incentivizing users."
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
  descriptionText: {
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

export default RewardCampaignListScreen;
