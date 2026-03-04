import React, { useEffect, useMemo, useState } from 'react';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import BackHeader from '../../../components/BackHeader';
import { ProfileStackParamList } from '../../../navigations/types';
import { useWallet } from '../../../hook/profile/profile.hook';
import {
  DistributionType,
  WalletMode,
  WalletPool,
} from '../../../services/profile/profile.types';
import PixelToggle from './components/PixelToggle';
import PoolBalanceCard from './components/PoolBalanceCard';
import DistributionEditor from './components/DistributionEditor';
import { useWalletSettings } from './hooks/useWalletSettings';
import { DistributionDraft } from './types';
import { useTranslation } from 'react-i18next';

const POOLS: WalletPool[] = ['MAIN', 'ACTIVITY', 'TERMINAL', 'MARKET'];
const MODE_OPTIONS: WalletMode[] = ['CROSS', 'ISOLATED'];
const DISTRIBUTION_OPTIONS: DistributionType[] = ['MANUAL', 'AUTOMATIC'];

const EMPTY_DRAFT: DistributionDraft = {
  MAIN: 100,
  ACTIVITY: 0,
  TERMINAL: 0,
  MARKET: 0,
};

const WalletScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { data: wallet, isLoading: isWalletLoading } = useWallet();
  const { setModeMutation, setDistributionMutation } = useWalletSettings();

  const [distributionDraft, setDistributionDraft] =
    useState<DistributionDraft>(EMPTY_DRAFT);
  const [validationError, setValidationError] = useState<string>('');

  useEffect(() => {
    if (!wallet) {
      return;
    }

    if (wallet.distributions?.length) {
      const next: DistributionDraft = { ...EMPTY_DRAFT };
      wallet.distributions.forEach(dist => {
        next[dist.pool] = dist.percentage;
      });
      setDistributionDraft(next);
      return;
    }

    setDistributionDraft(EMPTY_DRAFT);
  }, [wallet]);

  const totalBalance = useMemo(
    () => Number(wallet?.usdBalance ?? 0),
    [wallet?.usdBalance],
  );

  const distributionSum = useMemo(
    () => POOLS.reduce((sum, pool) => sum + (distributionDraft[pool] ?? 0), 0),
    [distributionDraft],
  );

  const isBusy = setModeMutation.isPending || setDistributionMutation.isPending;

  const handleModeChange = (mode: WalletMode) => {
    if (!wallet || mode === wallet.mode || isBusy) {
      return;
    }

    setModeMutation.mutate({
      mode,
      distributionType:
        mode === 'ISOLATED' ? wallet.distributionType : undefined,
    });
  };

  const handleDistributionTypeChange = (distributionType: DistributionType) => {
    if (!wallet || wallet.mode !== 'ISOLATED' || isBusy) {
      return;
    }

    if (distributionType === wallet.distributionType) {
      return;
    }

    setModeMutation.mutate({
      mode: wallet.mode,
      distributionType,
    });
  };

  const handleDistributionDelta = (pool: WalletPool, delta: number) => {
    if (wallet?.mode !== 'ISOLATED' || isBusy) {
      return;
    }

    setDistributionDraft(prev => {
      const currentValue = prev[pool] ?? 0;
      const nextValue = Math.max(0, Math.min(100, currentValue + delta));
      return { ...prev, [pool]: nextValue };
    });
  };

  const handleSaveDistribution = () => {
    if (!wallet || wallet.mode !== 'ISOLATED' || isBusy) {
      return;
    }

    if (distributionSum !== 100) {
      setValidationError('Toplam dagilim %100 olmali.');
      return;
    }

    setValidationError('');
    setDistributionMutation.mutate({
      distributions: POOLS.map(pool => ({
        pool,
        percentage: distributionDraft[pool] ?? 0,
      })),
    });
  };

  const modeError = setModeMutation.error?.message;
  const distributionError = setDistributionMutation.error?.message;

  return (
    <View style={styles.screen}>
      <BackHeader
        onPress={() => navigation.goBack()}
        style={styles.backHeader}
        title={t('walletScreen.title')}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.panel}>
          <Text style={styles.panelLabel}>TOTAL BALANCE</Text>
          <Text style={styles.balanceText}>{totalBalance.toFixed(2)} USD</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MODE SWITCH</Text>
          <PixelToggle
            options={MODE_OPTIONS}
            value={wallet?.mode ?? 'CROSS'}
            onChange={handleModeChange}
            disabled={isBusy || !wallet}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DISTRIBUTION TYPE</Text>
          <PixelToggle
            options={DISTRIBUTION_OPTIONS}
            value={wallet?.distributionType ?? 'MANUAL'}
            onChange={handleDistributionTypeChange}
            disabled={isBusy || wallet?.mode !== 'ISOLATED'}
          />
          {wallet?.mode !== 'ISOLATED' ? (
            <Text style={styles.hintText}>
              DISTRIBUTION SETTINGS ONLY ACTIVE IN ISOLATED MODE
            </Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>POOL BALANCES</Text>
          <View style={styles.poolGrid}>
            {POOLS.map(pool => (
              <PoolBalanceCard
                key={pool}
                poolBalance={wallet?.poolBalances?.find(p => p.pool === pool)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AUTO DISTRIBUTION (%)</Text>
          <DistributionEditor
            pools={POOLS}
            draft={distributionDraft}
            onChange={handleDistributionDelta}
            disabled={wallet?.mode !== 'ISOLATED' || isBusy}
          />

          <Text
            style={[
              styles.sumText,
              distributionSum === 100 ? styles.sumOk : styles.sumWarn,
            ]}
          >
            TOTAL: {distributionSum}%
          </Text>

          <Pressable
            style={[styles.saveButton, (wallet?.mode !== 'ISOLATED' || isBusy) && styles.buttonDisabled]}
            onPress={handleSaveDistribution}
            disabled={wallet?.mode !== 'ISOLATED' || isBusy}
          >
            {isBusy ? (
              <ActivityIndicator size="small" color="#adff2f" />
            ) : (
              <Text style={styles.saveButtonText}>SAVE DISTRIBUTION</Text>
            )}
          </Pressable>

          {validationError ? <Text style={styles.errorText}>{validationError}</Text> : null}
          {modeError ? <Text style={styles.errorText}>{modeError}</Text> : null}
          {distributionError ? <Text style={styles.errorText}>{distributionError}</Text> : null}
        </View>

        {isWalletLoading ? <ActivityIndicator size="small" color="#adff2f" /> : null}
      </ScrollView>
    </View>
  );
};

export default WalletScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020503',
  },
  backHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  panel: {
    borderWidth: 2,
    borderColor: '#2f8f49',
    backgroundColor: '#041108',
    padding: 16,
    marginBottom: 16,
  },
  panelLabel: {
    color: '#78c98b',
    fontFamily: 'monospace',
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 10,
  },
  balanceText: {
    color: '#adff2f',
    fontFamily: 'monospace',
    fontSize: 28,
    fontWeight: '700',
  },
  section: {
    marginBottom: 18,
  },
  sectionTitle: {
    color: '#c7ffd0',
    fontFamily: 'monospace',
    fontSize: 12,
    letterSpacing: 1,
    marginBottom: 8,
  },
  hintText: {
    color: '#5c8f68',
    fontFamily: 'monospace',
    fontSize: 10,
    marginTop: 6,
  },
  poolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sumText: {
    fontFamily: 'monospace',
    fontSize: 12,
    marginTop: 6,
    marginBottom: 10,
  },
  sumOk: {
    color: '#adff2f',
  },
  sumWarn: {
    color: '#ffcf40',
  },
  saveButton: {
    borderWidth: 2,
    borderColor: '#2f8f49',
    backgroundColor: '#0a2b12',
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  saveButtonText: {
    color: '#adff2f',
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  errorText: {
    color: '#ff6c6c',
    fontFamily: 'monospace',
    fontSize: 11,
    marginTop: 8,
  },
});
