import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import { CryptoTradeFilter } from '../../types';
import { useTranslation } from 'react-i18next';
import {
  horizontalScale,
  verticalScale,
  moderateScale,
} from '../../../../../../utils/metrics';
import { COLORS } from '../../../../../../theme/colors';
import {
  useHarvestProfits,
  useHarvestProfitsCost,
} from '../../../../../../hook/market/market.hook';
import { SheetAPI } from '../../../../../../store/sheetStore';

const Filter = () => {
  const { tradeFilter, setTradeFilter } = useCryptoContentStore();
  const { t } = useTranslation();
  const showHarvest = tradeFilter === 'positions';

  const {
    data: harvestCost,
    refetch: refetchHarvestCost,
    isFetching: isCostLoading,
  } = useHarvestProfitsCost();
  const harvestMutation = useHarvestProfits();

  const openHarvestDialog = useCallback(
    (opts: { goldCost?: number; harvested?: number; totalProfit?: string }) => {
      const { goldCost, harvested, totalProfit } = opts;
      const hasHarvest = (harvested ?? 0) > 0;

      SheetAPI.open(
        'dialog',
        {
          title: 'Harvest Profits',
          message: hasHarvest
            ? goldCost !== undefined
              ? `Harvest ${harvested} positions for ${totalProfit} USD profit. Fee: ${goldCost} GOLD. Proceed?`
              : 'Harvest open positions now?'
            : 'No profits available.',
          primary: {
            label: hasHarvest ? 'Confirm' : 'Close',
            onPress: async () => {
              if (!hasHarvest) return;
              await harvestMutation.mutateAsync(undefined, {
                onError: (err: any) => {
                  const code = err?.code || err?.message;
                  if (
                    code === 'INSUFFICIENT_GOLD' ||
                    code?.includes('INSUFFICIENT_GOLD')
                  ) {
                    SheetAPI.open(
                      'dialog',
                      {
                        title: 'Insufficient GOLD',
                        message: `You need ${goldCost} GOLD to harvest. Top up your GOLD balance.`,
                        primary: { label: 'OK', onPress: async () => {} },
                      },
                      {
                        allowBackdropClose: true,
                        wrapWithBase: true,
                        snapPoints: ['28%'],
                      },
                    );
                  }
                },
              });
            },
          },
          secondary: hasHarvest
            ? { label: 'Cancel', onPress: async () => {} }
            : undefined,
        },
        {
          allowBackdropClose: true,
          wrapWithBase: true,
          snapPoints: ['30%'],
          initialSnapIndex: 0,
        },
      );
    },
    [harvestMutation],
  );

  const handleHarvest = useCallback(async () => {
    const costResult = await refetchHarvestCost();
    const goldCost = costResult.data?.fee.GOLD ?? harvestCost?.fee.GOLD;
    const harvested = costResult.data?.harvested ?? harvestCost?.harvested;
    const totalProfit =
      costResult.data?.totalProfitUsd ?? harvestCost?.totalProfitUsd;
    openHarvestDialog({ goldCost, harvested, totalProfit });
  }, [refetchHarvestCost, harvestCost, openHarvestDialog]);

  const isHarvestBusy = harvestMutation.isPending || isCostLoading;

  const handleFocus = (filter: CryptoTradeFilter) => {
    setTradeFilter(filter);
  };

  return (
    <View style={styles.container}>
      <FilterItem
        focused={tradeFilter === 'positions'}
        label={t('trades.filter.positions')}
        onFocus={() => handleFocus('positions')}
      />
      <FilterItem
        focused={tradeFilter === 'orders'}
        label={t('trades.filter.orders')}
        onFocus={() => handleFocus('orders')}
      />
      <FilterItem
        focused={tradeFilter === 'trades'}
        label={t('trades.filter.trades')}
        onFocus={() => handleFocus('trades')}
      />

      {/* Spacer */}
      <View style={styles.spacer} />

      {showHarvest && (
        <Pressable
          onPress={handleHarvest}
          disabled={isHarvestBusy}
          style={[
            styles.harvestBtn,
            isHarvestBusy && styles.harvestBtnDisabled,
          ]}
        >
          {isHarvestBusy ? (
            <ActivityIndicator size="small" color={COLORS.secondary} />
          ) : (
            <Text style={styles.harvestText}>🌾 Harvest</Text>
          )}
        </Pressable>
      )}
    </View>
  );
};

export default Filter;

type FilterItemProps = {
  focused: boolean;
  label: string;
  onFocus: () => void;
};

const FilterItem = ({ focused, label, onFocus }: FilterItemProps) => {
  return (
    <Pressable
      onPress={onFocus}
      style={[styles.filterItem, focused && styles.filterItemFocused]}
    >
      <Text
        style={[styles.filterItemText, focused && styles.filterItemTextFocused]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    paddingBottom: verticalScale(12),
  },
  spacer: {
    flex: 1,
  },
  filterItem: {
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(10),
  },
  filterItemText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-SemiBold',
    color: COLORS.textMutedDark5,
  },
  filterItemFocused: {
    backgroundColor: COLORS.cyan20,
    borderRadius: moderateScale(8),
  },
  filterItemTextFocused: {
    color: COLORS.cyan,
  },
  harvestBtn: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(10),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.white5,
    minWidth: moderateScale(80),
    alignItems: 'center',
  },
  harvestBtnDisabled: {
    opacity: 0.5,
  },
  harvestText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
    color: COLORS.secondary,
  },
});
