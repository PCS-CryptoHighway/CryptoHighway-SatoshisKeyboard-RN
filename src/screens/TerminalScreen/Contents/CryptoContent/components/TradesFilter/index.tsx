import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from 'react-native';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import { CryptoTradeFilter } from '../../types';
import { useTranslation } from 'react-i18next';
import { horizontalScale, verticalScale, moderateScale, dokunmaPayi } from '../../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import {
  useHarvestProfits,
  useHarvestProfitsCost,
  useMarketFeed,
} from '../../../../../../hook/market/market.hook';
import { SheetAPI } from '../../../../../../store/sheetStore';
import { useUserItem } from '../../../../../../hook/inventory/inventory.hook';
import { ITEM_CODES } from '../../../../../../constants/items';
import { kalemMiktari } from '../../../../../../sk/sifir/yokluk';
import { SifirYasasi } from '../../../../../../sk/sifir/sifir';
import { p1xMetni, seciliParaDili } from '../../../../../../sk/para/sanalDolar';

const Filter = () => {
  const r = useRenk();
  const styles = useStyles();
  const { tradeFilter, setTradeFilter } = useCryptoContentStore();
  const { t } = useTranslation();
  const showHarvest = tradeFilter === 'positions';

  const {
    data: harvestCost,
    refetch: refetchHarvestCost,
    isFetching: isCostLoading,
  } = useHarvestProfitsCost();
  const harvestMutation = useHarvestProfits();
  const { data: goldItem } = useUserItem(ITEM_CODES.GOLD);

  const openHarvestDialog = useCallback(
    (opts: {
      goldCost?: number;
      harvested?: number;
      totalProfit?: string;
      availableGold?: number;
    }) => {
      const { goldCost, harvested, totalProfit, availableGold } = opts;
      const hasHarvest = (harvested ?? 0) > 0;
      // Kâr P1X defteridir (sunucu `totalProfitUsd` = `totalCraftedP1x`; 100 P1X = $1) → `p1xMetni`.
      const formattedProfit = p1xMetni(totalProfit ?? '0', seciliParaDili());
      const isFree = (goldCost ?? 0) === 0;

      const message = hasHarvest
        ? isFree
          ? t('trades.harvest.dialog.freeHarvest', {
              count: harvested,
              profit: formattedProfit,
            })
          : t('trades.harvest.dialog.message', {
              count: harvested,
              profit: formattedProfit,
              gold: goldCost,
            })
        : t('trades.harvest.dialog.noProfit');

      SheetAPI.open(
        'dialog',
        {
          title: t('trades.harvest.dialog.title'),
          message,
          primary: {
            label: hasHarvest
              ? t('trades.harvest.dialog.confirm')
              : t('trades.harvest.dialog.close'),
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
                        title: t('trades.harvest.error.title'),
                        message: t('trades.harvest.error.message', {
                          // Okunamazsa 0 değil (RN-okunamaz): bilinmeyen maliyet/bakiye "—".
                          required: goldCost ?? SifirYasasi.unknownTight,
                          available: availableGold ?? SifirYasasi.unknownTight,
                        }),
                        primary: {
                          label: t('trades.harvest.dialog.close'),
                          onPress: async () => {},
                        },
                      },
                      {
                        allowBackdropClose: true,
                        wrapWithBase: true,
                        snapPoints: ['30%'],
                      },
                    );
                  }
                },
              });
            },
          },
          secondary: hasHarvest
            ? {
                label: t('trades.harvest.dialog.cancel'),
                onPress: async () => {},
              }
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
    [harvestMutation, t],
  );

  const handleHarvest = useCallback(async () => {
    const costResult = await refetchHarvestCost();
    const goldCost = costResult.data?.fee.GOLD ?? harvestCost?.fee.GOLD;
    const harvested = costResult.data?.harvested ?? harvestCost?.harvested;
    const totalProfit =
      costResult.data?.totalProfitUsd ?? harvestCost?.totalProfitUsd;
    const availableGold = kalemMiktari(goldItem);
    openHarvestDialog({ goldCost, harvested, totalProfit, availableGold });
  }, [refetchHarvestCost, harvestCost, goldItem, openHarvestDialog]);

  const isHarvestBusy = harvestMutation.isPending || isCostLoading;

  const { data: positionsData } = useMarketFeed('positions');
  const positionCount = positionsData?.pages[0]?.count;

  const handleFocus = (filter: CryptoTradeFilter) => {
    setTradeFilter(filter);
  };

  return (
    <View style={styles.container}>
      <FilterItem
        focused={tradeFilter === 'positions'}
        label={
          positionCount != null
            ? `${t('trades.filter.positions')} (${positionCount})`
            : t('trades.filter.positions')
        }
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
          hitSlop={dokunmaPayi(31)}
          onPress={handleHarvest}
          disabled={isHarvestBusy}
          style={[
            styles.harvestBtn,
            isHarvestBusy && styles.harvestBtnDisabled,
          ]}
        >
          {isHarvestBusy ? (
            <ActivityIndicator size="small" color={r('amber', K.secondary)} />
          ) : (
            <Text style={styles.harvestText}>
              🌾 {t('trades.harvest.button')}
            </Text>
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
  const styles = useStyles();
  return (
    <Pressable
      hitSlop={dokunmaPayi(37)}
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

const useStyles = ekranStili(r => ({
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
    color: r('solukIkincil', K.textMutedDark5),
  },
  filterItemFocused: {
    backgroundColor: r('vurgu', K.cyan20, 0.2),
    borderRadius: moderateScale(8),
  },
  filterItemTextFocused: {
    color: r('vurgu', K.cyan),
  },
  harvestBtn: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(10),
    borderRadius: moderateScale(8),
    backgroundColor: r('girdi', K.white5),
    minWidth: moderateScale(80),
    alignItems: 'center',
  },
  harvestBtnDisabled: {
    opacity: 0.5,
  },
  harvestText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
    color: r('amber', K.secondary),
  },
}));
