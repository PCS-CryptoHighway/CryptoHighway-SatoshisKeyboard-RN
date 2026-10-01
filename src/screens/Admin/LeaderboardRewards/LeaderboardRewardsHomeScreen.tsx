import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  getRewardConfigs,
  getDistributions,
} from '../../../services/admin/leaderboardManagement/leaderboardManagement.service';
import {
  AdminHeader,
  ActionCard,
  HeroCard,
  MetricChip,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  verticalScale,
} from '../../../utils/metrics';

const LeaderboardRewardsHomeScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({ configs: 0, distributions: 0 });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isFocused) return;

    let active = true;

    const loadSummary = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const [configs, distributions] = await Promise.all([
          getRewardConfigs(),
          getDistributions(),
        ]);
        if (!active) return;
        setCounts({
          configs: configs.length,
          distributions: distributions.length,
        });
      } catch (error) {
        if (!active) return;
        setErrorMessage(
          resolveErrorMessage(error, 'Leaderboard summary could not be loaded.'),
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSummary();
    return () => {
      active = false;
    };
  }, [isFocused]);

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Leaderboard & Rewards"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Leaderboard & Rewards', body: 'Configure reward tiers for game leaderboards and manage reward distributions.' },
          { title: 'Reward Configs', body: 'Define what rewards players receive based on their leaderboard rank. Each config targets a specific leaderboard and period type.' },
          { title: 'Distributions', body: 'View the history of reward distributions - both automatic (scheduled) and manual triggers.' },
          { title: 'Manual Distribution', body: 'Trigger a reward distribution for a specific leaderboard period when automatic distribution was missed or needs to be re-run.' },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HeroCard
          title="Leaderboard & Rewards"
          description="Configure reward tiers for leaderboards, distribute rewards manually and review distribution history."
          theme={theme}
        >
          {loading ? (
            <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
          ) : (
            <View style={styles.metricsRow}>
              <MetricChip
                label="Configs"
                value={String(counts.configs)}
                theme={theme}
              />
              <MetricChip
                label="Distributions"
                value={String(counts.distributions)}
                theme={theme}
              />
            </View>
          )}
          {errorMessage ? (
            <Text style={[styles.errorText, { color: r('zarar', K.error) }]}>
              {errorMessage}
            </Text>
          ) : null}
        </HeroCard>

        <ActionCard
          title="Reward Configs"
          description="Define reward tiers per leaderboard and period type."
          eyebrow="CONFIGS"
          accent={r('vurgu', K.cyan)}
          theme={theme}
          onPress={() => navigation.navigate('RewardConfigsList')}
        />
        <ActionCard
          title="Distribution History"
          description="View past reward distributions and their results."
          eyebrow="HISTORY"
          accent={r('amber', K.secondary)}
          theme={theme}
          onPress={() => navigation.navigate('DistributionsList')}
        />
        <ActionCard
          title="Manual Distribution"
          description="Trigger reward distribution for a specific leaderboard period."
          eyebrow="DISTRIBUTE"
          accent={r('kazanc', K.success)}
          theme={theme}
          onPress={() => navigation.navigate('ManualDistribution')}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  errorText: {
    fontFamily: 'Inter-SemiBold',
    marginTop: verticalScale(12),
  },
  metricsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    flexWrap: 'wrap',
  },
});

export default LeaderboardRewardsHomeScreen;
