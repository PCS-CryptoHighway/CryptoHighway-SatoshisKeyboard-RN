import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  createRewardConfig,
  getRewardConfigs,
  updateRewardConfig,
} from '../../../services/admin/leaderboardManagement/leaderboardManagement.service';
import {
  AdminRewardConfig,
  LeaderboardPeriodType,
  RewardItem,
} from '../../../services/admin/leaderboardManagement/leaderboardManagement.types';
import { LeaderboardRewardsStackParamList } from '../../../navigations/types';
import {
  AdminHeader,
  HeroCard,
  InputField,
  SectionCard,
  SelectField,
  SelectionModal,
  StateCard,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

type Props = NativeStackScreenProps<
  LeaderboardRewardsStackParamList,
  'RewardConfigForm'
>;

type TierFormState = {
  minRank: string;
  maxRank: string;
  rewardType: string;
  rewardAmount: string;
  itemCode: string;
};

const LEADERBOARD_OPTIONS = [
  { id: 'minerift', title: 'MineRift', subtitle: 'Mining game leaderboard.' },
  { id: 'fightarena', title: 'Fight Arena', subtitle: 'PvP combat leaderboard.' },
  { id: 'mergefall', title: 'MergeFall', subtitle: 'Merge puzzle leaderboard.' },
  { id: 'market', title: 'Market', subtitle: 'Trading PnL leaderboard.' },
  { id: 'lfa', title: 'LFA', subtitle: 'LFA game leaderboard.' },
];

const PERIOD_OPTIONS = [
  { id: 'DAILY', title: 'Daily', subtitle: 'Resets every day.' },
  { id: 'WEEKLY', title: 'Weekly', subtitle: 'Resets every week.' },
  { id: 'MONTHLY', title: 'Monthly', subtitle: 'Resets every month.' },
  { id: 'ALL_TIME', title: 'All Time', subtitle: 'No reset.' },
];

const REWARD_TYPE_OPTIONS = [
  { id: 'USD', title: 'USD', subtitle: 'US Dollar reward.' },
  { id: 'PCS', title: 'PCS', subtitle: 'Platform currency.' },
  { id: 'GOLD', title: 'GOLD', subtitle: 'Gold currency.' },
  { id: 'ITEM', title: 'ITEM', subtitle: 'In-game item reward.' },
];

const ACTIVE_OPTIONS = [
  { id: 'true', title: 'Active', subtitle: 'Config is active and will be used.' },
  { id: 'false', title: 'Inactive', subtitle: 'Config is paused.' },
];

const EMPTY_TIER: TierFormState = {
  minRank: '',
  maxRank: '',
  rewardType: 'PCS',
  rewardAmount: '',
  itemCode: '',
};

const RewardConfigFormScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const isEdit = route.params.mode === 'edit';
  const editingConfigId = isEdit ? route.params.configId : undefined;

  const [leaderboardId, setLeaderboardId] = useState('');
  const [periodType, setPeriodType] = useState<LeaderboardPeriodType>('DAILY');
  const [isActive, setIsActive] = useState(true);
  const [tiers, setTiers] = useState<TierFormState[]>([{ ...EMPTY_TIER }]);

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [leaderboardModalVisible, setLeaderboardModalVisible] = useState(false);
  const [periodModalVisible, setPeriodModalVisible] = useState(false);
  const [activeModalVisible, setActiveModalVisible] = useState(false);
  const [rewardTypeModalIndex, setRewardTypeModalIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!isEdit || !editingConfigId) {
      setLoading(false);
      return;
    }

    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const configs = await getRewardConfigs();
        const config = configs.find((c: AdminRewardConfig) => c.id === editingConfigId);
        if (!config || !active) return;

        setLeaderboardId(config.leaderboardId);
        setPeriodType(config.periodType);
        setIsActive(config.isActive);

        if (config.tiers && config.tiers.length > 0) {
          setTiers(
            config.tiers.map(tier => {
              const rewards = tier.rewards as RewardItem[];
              const firstReward = rewards[0];
              return {
                minRank: String(tier.minRank),
                maxRank: String(tier.maxRank),
                rewardType: firstReward?.type || 'PCS',
                rewardAmount: String(firstReward?.amount || 0),
                itemCode: firstReward?.itemCode || '',
              };
            }),
          );
        }

        setErrorMessage(null);
      } catch (error) {
        if (active) {
          setErrorMessage(resolveErrorMessage(error, 'Config could not be loaded.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [editingConfigId, isEdit]);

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

  const addTier = () => {
    setTiers(prev => [...prev, { ...EMPTY_TIER }]);
  };

  const removeTier = (index: number) => {
    setTiers(prev => prev.filter((_, i) => i !== index));
  };

  const updateTier = (
    index: number,
    field: keyof TierFormState,
    value: string,
  ) => {
    setTiers(prev =>
      prev.map((tier, i) => (i === index ? { ...tier, [field]: value } : tier)),
    );
  };

  const validateForm = () => {
    if (!isEdit && !leaderboardId) return 'Leaderboard is required.';
    if (tiers.length === 0) return 'At least one reward tier is required.';

    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      const min = Number(t.minRank);
      const max = Number(t.maxRank);
      const amount = Number(t.rewardAmount);

      if (!min || min < 1) return `Tier ${i + 1}: Min rank must be at least 1.`;
      if (!max || max < min) return `Tier ${i + 1}: Max rank must be >= min rank.`;
      if (isNaN(amount) || amount < 0) return `Tier ${i + 1}: Amount must be >= 0.`;
      if (t.rewardType === 'ITEM' && !t.itemCode.trim())
        return `Tier ${i + 1}: Item code is required for ITEM reward type.`;
    }

    return null;
  };

  const buildTiersPayload = () =>
    tiers.map(t => ({
      minRank: Number(t.minRank),
      maxRank: Number(t.maxRank),
      rewards: [
        {
          type: t.rewardType as RewardItem['type'],
          amount: Number(t.rewardAmount),
          ...(t.rewardType === 'ITEM' && t.itemCode.trim()
            ? { itemCode: t.itemCode.trim() }
            : {}),
        },
      ],
    }));

  const handleSubmit = async () => {
    const validationError = validateForm();
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return;
    }

    try {
      setSubmitting(true);

      if (isEdit && editingConfigId) {
        await updateRewardConfig(editingConfigId, {
          isActive,
          tiers: buildTiersPayload(),
        });
        Alert.alert('Saved', 'Reward config updated successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await createRewardConfig({
          leaderboardId,
          periodType,
          isActive,
          tiers: buildTiersPayload(),
        });
        Alert.alert('Saved', 'Reward config created successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      Alert.alert(
        'Save Failed',
        resolveErrorMessage(error, 'Reward config could not be saved.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title={isEdit ? 'Edit Reward Config' : 'Create Reward Config'}
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Config Form', body: 'Create or edit a reward configuration for a specific leaderboard and period.' },
          { title: 'Leaderboard & Period', body: 'These are locked after creation. To change them, create a new config.' },
          { title: 'Tiers', body: 'Add reward tiers with rank ranges. Example: Rank 1-1 gets 500 PCS, Rank 2-3 gets 200 PCS, Rank 4-10 gets 50 PCS.' },
          { title: 'Reward Types', body: 'USD (dollar credit), PCS (platform currency), GOLD (gold currency), ITEM (in-game item - requires item code).' },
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
            title={isEdit ? 'Update reward config' : 'Create reward config'}
            description="Define reward tiers for a specific leaderboard and period combination."
            theme={theme}
          />

          {loading ? (
            <StateCard
              theme={theme}
              title="Loading"
              description="Config data is being loaded."
              loading
            />
          ) : null}

          {!loading && errorMessage ? (
            <StateCard theme={theme} title="Unavailable" description={errorMessage} />
          ) : null}

          {!loading && !errorMessage ? (
            <>
              <SectionCard
                title="Config Info"
                subtitle="Leaderboard, period and status."
                theme={theme}
              >
                <SelectField
                  label="Leaderboard"
                  value={leaderboardLabel}
                  placeholder="Select leaderboard"
                  theme={theme}
                  onPress={() => !isEdit && setLeaderboardModalVisible(true)}
                  disabled={isEdit}
                />
                <SelectField
                  label="Period Type"
                  value={periodLabel}
                  placeholder="Select period"
                  theme={theme}
                  onPress={() => !isEdit && setPeriodModalVisible(true)}
                  disabled={isEdit}
                />
                <SelectField
                  label="Status"
                  value={isActive ? 'Active' : 'Inactive'}
                  placeholder="Select status"
                  theme={theme}
                  onPress={() => setActiveModalVisible(true)}
                />
              </SectionCard>

              <SectionCard
                title="Reward Tiers"
                subtitle={`${tiers.length} tier(s) defined. Each tier maps a rank range to rewards.`}
                theme={theme}
              >
                {tiers.map((tier, index) => (
                  <View
                    key={index}
                    style={[styles.tierCard, { borderColor: r('cizgi', K.white10) }]}
                  >
                    <View style={styles.tierHeader}>
                      <Text
                        style={[
                          styles.tierLabel,
                          { color: r('metin', K.white2) },
                        ]}
                      >
                        Tier {index + 1}
                      </Text>
                      {tiers.length > 1 ? (
                        <Pressable onPress={() => removeTier(index)}>
                          <Text style={[styles.removeText, { color: r('zarar', K.error) }]}>
                            Remove
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>

                    <View style={styles.rankRow}>
                      <View style={styles.rankInput}>
                        <InputField
                          label="Min Rank"
                          value={tier.minRank}
                          onChangeText={v =>
                            updateTier(index, 'minRank', v.replace(/[^0-9]/g, ''))
                          }
                          placeholder="1"
                          keyboardType="numeric"
                          theme={theme}
                        />
                      </View>
                      <View style={styles.rankInput}>
                        <InputField
                          label="Max Rank"
                          value={tier.maxRank}
                          onChangeText={v =>
                            updateTier(index, 'maxRank', v.replace(/[^0-9]/g, ''))
                          }
                          placeholder="3"
                          keyboardType="numeric"
                          theme={theme}
                        />
                      </View>
                    </View>

                    <SelectField
                      label="Reward Type"
                      value={
                        REWARD_TYPE_OPTIONS.find(o => o.id === tier.rewardType)
                          ?.title || 'Select'
                      }
                      placeholder="Select type"
                      theme={theme}
                      onPress={() => setRewardTypeModalIndex(index)}
                    />

                    <InputField
                      label="Amount"
                      value={tier.rewardAmount}
                      onChangeText={v =>
                        updateTier(index, 'rewardAmount', v.replace(/[^0-9.]/g, ''))
                      }
                      placeholder="100"
                      keyboardType="numeric"
                      theme={theme}
                    />

                    {tier.rewardType === 'ITEM' ? (
                      <InputField
                        label="Item Code"
                        value={tier.itemCode}
                        onChangeText={v => updateTier(index, 'itemCode', v)}
                        placeholder="e.g. golden_sword"
                        theme={theme}
                      />
                    ) : null}
                  </View>
                ))}

                <Pressable
                  onPress={addTier}
                  style={[styles.addTierButton, { borderColor: r('vurgu', K.cyan) }]}
                >
                  <Text
                    style={[styles.addTierText, { color: r('vurgu', K.cyan) }]}
                  >
                    + Add Tier
                  </Text>
                </Pressable>
              </SectionCard>

              <Button
                label={isEdit ? 'Save Changes' : 'Create Config'}
                onPress={handleSubmit}
                loading={submitting}
                style={[styles.primaryButton]}
              />
            </>
          ) : null}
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
      <SelectionModal
        visible={activeModalVisible}
        title="Select Status"
        options={ACTIVE_OPTIONS}
        selectedId={String(isActive)}
        onSelect={v => setIsActive(v === 'true')}
        onClose={() => setActiveModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={rewardTypeModalIndex !== null}
        title="Select Reward Type"
        options={REWARD_TYPE_OPTIONS}
        selectedId={rewardTypeModalIndex !== null ? tiers[rewardTypeModalIndex]?.rewardType : ''}
        onSelect={v => {
          if (rewardTypeModalIndex !== null) {
            updateTier(rewardTypeModalIndex, 'rewardType', v);
          }
        }}
        onClose={() => setRewardTypeModalIndex(null)}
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
  tierCard: {
    borderWidth: 1,
    borderRadius: moderateScale(16),
    padding: horizontalScale(14),
    gap: verticalScale(10),
    marginBottom: verticalScale(8),
  },
  tierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tierLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
  },
  removeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
  },
  rankRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
  },
  rankInput: {
    flex: 1,
  },
  addTierButton: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: moderateScale(14),
    paddingVertical: verticalScale(14),
    alignItems: 'center',
  },
  addTierText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
  },
}));

export default RewardConfigFormScreen;
