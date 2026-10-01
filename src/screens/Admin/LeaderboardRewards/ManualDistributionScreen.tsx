import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { triggerManualDistribution } from '../../../services/admin/leaderboardManagement/leaderboardManagement.service';
import { LeaderboardPeriodType } from '../../../services/admin/leaderboardManagement/leaderboardManagement.types';
import {
  AdminHeader,
  HeroCard,
  InputField,
  SectionCard,
  SelectField,
  SelectionModal,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const LEADERBOARD_OPTIONS = [
  { id: 'minerift', title: 'MineRift', subtitle: 'Mining game leaderboard.' },
  { id: 'fightarena', title: 'Fight Arena', subtitle: 'PvP combat leaderboard.' },
  { id: 'mergefall', title: 'MergeFall', subtitle: 'Merge puzzle leaderboard.' },
  { id: 'market', title: 'Market', subtitle: 'Trading PnL leaderboard.' },
  { id: 'lfa', title: 'LFA', subtitle: 'LFA game leaderboard.' },
];

const PERIOD_OPTIONS = [
  { id: 'DAILY', title: 'Daily', subtitle: 'Distribute for a daily period.' },
  { id: 'WEEKLY', title: 'Weekly', subtitle: 'Distribute for a weekly period.' },
  { id: 'MONTHLY', title: 'Monthly', subtitle: 'Distribute for a monthly period.' },
];

const ManualDistributionScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();

  const [leaderboardId, setLeaderboardId] = useState('');
  const [periodType, setPeriodType] = useState<LeaderboardPeriodType>('DAILY');
  const [offsetDays, setOffsetDays] = useState('1');
  const [submitting, setSubmitting] = useState(false);

  const [leaderboardModalVisible, setLeaderboardModalVisible] = useState(false);
  const [periodModalVisible, setPeriodModalVisible] = useState(false);

  const leaderboardLabel = useMemo(
    () =>
      LEADERBOARD_OPTIONS.find(o => o.id === leaderboardId)?.title ||
      'Select leaderboard',
    [leaderboardId],
  );

  const periodLabel = useMemo(
    () => PERIOD_OPTIONS.find(o => o.id === periodType)?.title || 'Select period',
    [periodType],
  );

  const handleDistribute = async () => {
    if (!leaderboardId) {
      Alert.alert('Validation Error', 'Leaderboard is required.');
      return;
    }

    const offset = Number(offsetDays);
    if (!offset || offset < 1) {
      Alert.alert('Validation Error', 'Offset days must be at least 1.');
      return;
    }

    Alert.alert(
      'Confirm Distribution',
      `This will distribute rewards for ${leaderboardLabel} (${periodLabel}) with offset ${offset} day(s). Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Distribute',
          onPress: async () => {
            try {
              setSubmitting(true);
              const result = await triggerManualDistribution({
                leaderboardId,
                periodType,
                offsetDays: offset,
              });

              const statusMsg =
                result.status === 'COMPLETED'
                  ? `Distribution completed. ${result.distributedCount ?? 0} user(s) rewarded.`
                  : `Distribution result: ${result.status}`;

              Alert.alert('Distribution Result', statusMsg, [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error) {
              Alert.alert(
                'Distribution Failed',
                resolveErrorMessage(error, 'Manual distribution could not be completed.'),
              );
            } finally {
              setSubmitting(false);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Manual Distribution"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Manual Distribution', body: 'Manually trigger reward distribution for a completed leaderboard period.' },
          { title: 'Offset Days', body: 'How many days back to look. 1 means yesterday (the most recently completed period). Use 2 for two days ago, etc.' },
          { title: 'Safety', body: 'The system prevents duplicate distributions. If rewards were already distributed for a period, it will be skipped.' },
          { title: 'When to use', body: 'Use this when automatic distribution was missed, or when you need to manually trigger rewards after a config change.' },
        ]}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <HeroCard
            title="Manual reward distribution"
            description="Trigger reward distribution for a specific leaderboard period. Offset days determines how many days back to look (1 = yesterday's completed period)."
            theme={theme}
          />

          <SectionCard
            title="Distribution Parameters"
            subtitle="Select the leaderboard, period and offset."
            theme={theme}
          >
            <SelectField
              label="Leaderboard"
              value={leaderboardLabel}
              placeholder="Select leaderboard"
              theme={theme}
              onPress={() => setLeaderboardModalVisible(true)}
            />
            <SelectField
              label="Period Type"
              value={periodLabel}
              placeholder="Select period"
              theme={theme}
              onPress={() => setPeriodModalVisible(true)}
            />
            <InputField
              label="Offset Days"
              value={offsetDays}
              onChangeText={v => setOffsetDays(v.replace(/[^0-9]/g, ''))}
              placeholder="1"
              keyboardType="numeric"
              theme={theme}
            />
          </SectionCard>

          <Button
            label="Distribute Rewards"
            onPress={handleDistribute}
            loading={submitting}
            style={[styles.primaryButton]}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={leaderboardModalVisible}
        title="Select Leaderboard"
        options={LEADERBOARD_OPTIONS}
        selectedId={leaderboardId}
        onSelect={setLeaderboardId}
        onClose={() => setLeaderboardModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={periodModalVisible}
        title="Select Period"
        options={PERIOD_OPTIONS}
        selectedId={periodType}
        onSelect={v => setPeriodType(v as LeaderboardPeriodType)}
        onClose={() => setPeriodModalVisible(false)}
        theme={theme}
      />
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: {
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(32),
    gap: verticalScale(16),
  },
  primaryButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
  },
}));

export default ManualDistributionScreen;
