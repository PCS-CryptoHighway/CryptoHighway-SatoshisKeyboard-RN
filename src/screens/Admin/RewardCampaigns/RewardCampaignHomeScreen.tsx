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
import { getRewardCampaigns } from '../../../services/admin/rewardCampaignManagement/rewardCampaignManagement.service';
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

const RewardCampaignHomeScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({ total: 0, active: 0 });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isFocused) return;

    let active = true;

    const loadSummary = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const campaigns = await getRewardCampaigns();
        if (!active) return;
        setCounts({
          total: campaigns.length,
          active: campaigns.filter(c => c.isActive).length,
        });
      } catch (error) {
        if (!active) return;
        setErrorMessage(
          resolveErrorMessage(error, 'Reward campaign summary could not be loaded.'),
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
        title="Reward Campaigns"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Reward Campaigns', body: 'Create and manage reward campaigns that distribute prizes to users based on tasks or registration order.' },
          { title: 'NEW_USER_DAILY', body: 'Users are automatically enrolled when they register. They complete daily tasks (login, apply signal, create orders) over multiple days to earn rewards.' },
          { title: 'FIRST_N_USERS', body: 'Instantly grants rewards to the first N registered users. Useful for launch promotions and early adopter incentives.' },
          { title: 'Reward Types', body: 'Campaigns can distribute USD (wallet credit), PCS, GOLD or ITEM rewards.' },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HeroCard
          title="Reward Campaigns"
          description="Manage promotional reward campaigns for user acquisition and engagement."
          theme={theme}
        >
          {loading ? (
            <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
          ) : (
            <View style={styles.metricsRow}>
              <MetricChip label="Total" value={String(counts.total)} theme={theme} />
              <MetricChip label="Active" value={String(counts.active)} theme={theme} />
            </View>
          )}
          {errorMessage ? (
            <Text style={[styles.errorText, { color: r('zarar', K.error) }]}>
              {errorMessage}
            </Text>
          ) : null}
        </HeroCard>

        <ActionCard
          title="All Campaigns"
          description="View, create and manage reward campaigns."
          eyebrow="CAMPAIGNS"
          accent={r('vurgu', K.cyan)}
          theme={theme}
          onPress={() => navigation.navigate('RewardCampaignList')}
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

export default RewardCampaignHomeScreen;
