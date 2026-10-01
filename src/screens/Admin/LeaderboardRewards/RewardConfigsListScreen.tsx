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
import { getRewardConfigs } from '../../../services/admin/leaderboardManagement/leaderboardManagement.service';
import { AdminRewardConfig } from '../../../services/admin/leaderboardManagement/leaderboardManagement.types';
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

const getActiveColors = (isActive: boolean, r: RenkFn) => {
  if (isActive) {
    return {
      backgroundColor: r('vurgu', K.primaryDark, 0.2),
      textColor: r('vurgu', K.cyan),
    };
  }

  return {
    backgroundColor: r('girdi', K.white10),
    textColor: r('soluk', K.textMutedDark),
  };
};

const RewardConfigsListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [configs, setConfigs] = useState<AdminRewardConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadConfigs = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getRewardConfigs();
      setConfigs(response);
      setErrorMessage(null);
    } catch (error) {
      setConfigs([]);
      setErrorMessage(resolveErrorMessage(error, 'Reward configs could not be loaded.'));
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadConfigs('initial');
    }, []),
  );

  const renderItem = ({ item }: ListRenderItemInfo<AdminRewardConfig>) => {
    const activeColors = getActiveColors(item.isActive, r);
    const tierCount = item.tiers?.length ?? 0;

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
              { backgroundColor: activeColors.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: activeColors.textColor }]}>
              {item.isActive ? 'ACTIVE' : 'INACTIVE'}
            </Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <MetricChip label="Tiers" value={String(tierCount)} theme={theme} />
          <MetricChip
            label="Updated"
            value={formatAdminDateTime(item.updatedAt)}
            theme={theme}
          />
        </View>

        {tierCount > 0 ? (
          <View style={styles.tierPreview}>
            {item.tiers.slice(0, 3).map((tier, idx) => (
              <Text
                key={idx}
                style={[styles.tierText, { color: r('soluk', K.textMutedDark) }]}
              >
                Rank {tier.minRank}-{tier.maxRank}:{' '}
                {(tier.rewards as Array<{ type: string; amount: number }>)
                  .map(reward => `${reward.amount} ${reward.type}`)
                  .join(', ')}
              </Text>
            ))}
            {tierCount > 3 ? (
              <Text style={[styles.tierText, { color: r('soluk', K.textMutedDark) }]}>
                +{tierCount - 3} more tier(s)
              </Text>
            ) : null}
          </View>
        ) : null}

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() =>
              navigation.navigate('RewardConfigForm', {
                mode: 'edit',
                configId: item.id,
              })
            }
            style={[styles.actionButton, { borderColor: r('cizgi', K.white10) }]}
          >
            <Text style={[styles.actionText, { color: r('metin', K.white2) }]}>
              Edit
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const activeCount = configs.filter(c => c.isActive).length;

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Reward Configs"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Reward Configs', body: 'Each config maps a leaderboard + period combination to reward tiers.' },
          { title: 'Tiers', body: 'Tiers define rank ranges (e.g. 1-3, 4-10) and what rewards each range receives.' },
          { title: 'Active vs Inactive', body: 'Only active configs are used for automatic reward distribution. Inactive configs are preserved but skipped.' },
          { title: 'One Per Combo', body: 'Only one config can exist per leaderboard + period combination (e.g. minerift + DAILY).' },
        ]}
      />

      <FlatList
        data={configs}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadConfigs('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="Reward configurations"
              description="Define which rewards are distributed to leaderboard winners by rank range."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip label="Total" value={String(configs.length)} theme={theme} />
                <MetricChip label="Active" value={String(activeCount)} theme={theme} />
              </View>
            </HeroCard>

            <Button
              label="Create Config"
              onPress={() =>
                navigation.navigate('RewardConfigForm', { mode: 'create' })
              }
              style={[styles.primaryButton]}
            />

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading configs"
                description="Reward configurations are being fetched."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Configs unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && configs.length === 0 ? (
              <StateCard
                theme={theme}
                title="No configs yet"
                description="Create the first reward configuration to enable leaderboard rewards."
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
  tierPreview: {
    gap: verticalScale(4),
  },
  tierText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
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

export default RewardConfigsListScreen;
