import { useTranslation } from 'react-i18next';
import React, { useEffect, useCallback, memo } from 'react';
import { View } from 'react-native';
import { fx } from '../../../sk/fx/fx';
import SliderControl from '../../../components/SliderControl';
import useStyles from './styles';
import { useCoinStore } from '../../../store/coinStore';
import ActionBar from './ActionBar';
import OrderCard from './OrderCard';
import Spacer from '../../../components/Spacer';
import { verticalScale } from '../../../utils/metrics';
import MarginCard from './MarginCard';
import { useOpenOrderStore } from '../../../store/openOrderStore';
import { useOpenOrder } from '../../../hook/market/market.hook';
import { SheetAPI } from '../../../store/sheetStore';
import {
  useHarvestProfits,
  useHarvestProfitsCost,
} from '../../../hook/market/market.hook';
import { useWallet } from '../../../hook/profile/profile.hook';
import { useUserItem } from '../../../hook/inventory/inventory.hook';
import { ITEM_CODES } from '../../../constants/items';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { TerminalTabParamList } from '../../../navigations/types';
import { AppError } from '../../../utils/error';
import { ActionPanelHeader } from './ActionHeader';
import { LeverageWarningBody } from '../../../components/Sheet/LeverageWarningBody';
import { shouldShowLeverageWarning } from '../../../utils/leverageWarningStorage';
import { useTerminalStore } from '../../TerminalScreen/store/terminalStore';
import { kaldiracTamMetni, seciliParaDili } from '../../../sk/sayi/sayi';
import { bilinenMetin, cuzdanBakiyesi, kalemMiktari } from '../../../sk/sifir/yokluk';
import { p1xMetni } from '../../../sk/para/sanalDolar';

const BULL_PATTERNS = {
  LEVEL_1: [0, 10],
  LEVEL_2: [0, 12, 8, 18],
  LEVEL_3: [0, 15, 10, 15, 10, 25],
  LEVEL_4: [0, 12, 6, 15, 6, 18, 8, 35],
  LEVEL_5: [0, 15, 5, 18, 5, 22, 5, 28, 8, 45],
  LEVEL_6: [0, 12, 4, 15, 4, 18, 4, 22, 4, 28, 6, 35, 6, 55],
  LEVEL_7: [0, 10, 3, 12, 3, 15, 3, 18, 3, 22, 3, 28, 5, 40, 8, 65],
  LEVEL_8: [
    0, 8, 2, 10, 2, 12, 2, 15, 2, 18, 2, 22, 2, 28, 4, 35, 4, 45, 6, 60, 8, 80,
  ],
};

const BEAR_PATTERNS = {
  LEVEL_1: [0, 20],
  LEVEL_2: [0, 25, 12, 35],
  LEVEL_3: [0, 30, 15, 40, 15, 55],
  LEVEL_4: [0, 35, 10, 25, 8, 30, 8, 35, 12, 65],
  LEVEL_5: [0, 45, 8, 30, 6, 35, 6, 40, 8, 50, 10, 75],
  LEVEL_6: [0, 50, 8, 40, 6, 45, 6, 35, 5, 40, 5, 50, 8, 60, 10, 90],
  LEVEL_7: [0, 60, 6, 45, 5, 50, 5, 40, 4, 45, 4, 55, 6, 70, 8, 85, 10, 110],
  LEVEL_8: [
    0, 70, 5, 55, 4, 60, 4, 50, 3, 55, 3, 65, 4, 75, 5, 85, 6, 95, 8, 110, 10,
    130,
  ],
};

export const triggerCryptoHaptic = (
  type: 'BULL' | 'BEAR',
  leverage: number,
) => {
  let selectedPattern = [];

  if (type === 'BULL') {
    if (leverage >= 900) selectedPattern = BULL_PATTERNS.LEVEL_8;
    else if (leverage >= 750) selectedPattern = BULL_PATTERNS.LEVEL_7;
    else if (leverage >= 500) selectedPattern = BULL_PATTERNS.LEVEL_6;
    else if (leverage >= 250) selectedPattern = BULL_PATTERNS.LEVEL_5;
    else if (leverage >= 100) selectedPattern = BULL_PATTERNS.LEVEL_4;
    else if (leverage >= 50) selectedPattern = BULL_PATTERNS.LEVEL_3;
    else if (leverage > 1) selectedPattern = BULL_PATTERNS.LEVEL_2;
    else selectedPattern = BULL_PATTERNS.LEVEL_1;
  } else {
    if (leverage >= 900) selectedPattern = BEAR_PATTERNS.LEVEL_8;
    else if (leverage >= 750) selectedPattern = BEAR_PATTERNS.LEVEL_7;
    else if (leverage >= 500) selectedPattern = BEAR_PATTERNS.LEVEL_6;
    else if (leverage >= 250) selectedPattern = BEAR_PATTERNS.LEVEL_5;
    else if (leverage >= 100) selectedPattern = BEAR_PATTERNS.LEVEL_4;
    else if (leverage >= 50) selectedPattern = BEAR_PATTERNS.LEVEL_3;
    else if (leverage > 1) selectedPattern = BEAR_PATTERNS.LEVEL_2;
    else selectedPattern = BEAR_PATTERNS.LEVEL_1;
  }

  fx.titresimIptal();
  fx.titresim(selectedPattern);
};

const ActionPanel = () => {
  const styles = useStyles();
  const { t } = useTranslation();
  const selectedCoin = useCoinStore(state => state.selectedCoin) ?? '';
  const leverage = useOpenOrderStore(state => state.leverage);
  const setLeverage = useOpenOrderStore(state => state.setLeverage);
  const setSymbol = useOpenOrderStore(state => state.setSymbol);
  const setSide = useOpenOrderStore(state => state.setSide);
  const orderType = useOpenOrderStore(state => state.type);
  const price = useOpenOrderStore(state => state.price);
  const setPrice = useOpenOrderStore(state => state.setPrice);

  const { submitLong, submitShort } = useOpenOrder();
  const {
    data: harvestCost,
    refetch: refetchHarvestCost,
    isFetching: isCostLoading,
  } = useHarvestProfitsCost();
  const harvestMutation = useHarvestProfits();
  const { data: wallet } = useWallet();
  const { data: goldItem } = useUserItem(ITEM_CODES.GOLD);
  const navigation = useNavigation<NavigationProp<TerminalTabParamList>>();

  const openInsufficientDialog = useCallback(
    (type: 'GOLD' | 'USD', amountNeeded?: number | string) => {
      // Sheet'leri temizle
      SheetAPI.closeAll();

      const isGold = type === 'GOLD';
      // Okunamazsa 0 değil (RN-okunamaz): diyalog bilinmeyen bakiyeye "You have 0" demez.
      // Cüzdan P1X defteridir (100 P1X = $1) → `p1xMetni`; metin "virtual $X" (SANAL-DOLAR kuralı).
      const currentBalance = isGold
        ? bilinenMetin(kalemMiktari(goldItem), String)
        : bilinenMetin(cuzdanBakiyesi(wallet, 'MARKET'), b => p1xMetni(b, seciliParaDili()));

      // Mesajı duruma göre ayarla
      const message = isGold
        ? t('trades.action.insufficientGoldMessage', {
            needed: amountNeeded ?? '-',
            balance: currentBalance,
          })
        : t('trades.action.insufficientUsdMessage', {
            balance: currentBalance,
          });

      const primaryLabel = t('trades.action.topUp');

      // Gidilecek sayfa
      const handlePress = () => {
        if (isGold) {
          // Terminal modülüne geçiş yap ve ModuleMain'e navigate et
          useTerminalStore.getState().setActiveModule('item');
          navigation.navigate('ModuleMain');
        } else {
          navigation.navigate('Profile', { screen: 'Wallet' });
        }
      };

      // UI rahatlasın diye minik gecikme
      setTimeout(() => {
        SheetAPI.open(
          'dialog',
          {
            title: isGold
              ? t('trades.harvest.error.title')
              : t('trades.action.insufficientUsdTitle'),
            message,
            primary: {
              label: primaryLabel,
              onPress: handlePress,
            },
            secondary: {
              label: t('common.cancel'),
              onPress: async () => {},
            },
          },
          {
            allowBackdropClose: true,
            wrapWithBase: true,
            snapPoints: ['30%'],
            initialSnapIndex: 0,
          },
        );
      }, 100);
    },
    [navigation, wallet, goldItem, t],
  );

  const handleOrderError = useCallback(
    (error: AppError) => {
      console.log('ActionPanel Order Error Code:', error.code);

      if (error.code === 'INSUFFICIENT_GOLD') {
        const requiredGold = Math.floor(leverage / 100) || 1;
        openInsufficientDialog('GOLD', requiredGold);
        return;
      }

      if (error.code === 'INSUFFICIENT_USD') {
        openInsufficientDialog('USD');
        return;
      }

      console.error('Order Failed:', error);
    },
    [leverage, openInsufficientDialog],
  );

  const openHarvestDialog = useCallback(
    (opts: { goldCost?: number; harvested?: number; totalProfit?: string }) => {
      const { goldCost, harvested, totalProfit } = opts;
      const hasHarvest = (harvested ?? 0) > 0;

      SheetAPI.open(
        'dialog',
        {
          title: t('trades.harvest.dialog.title'),
          message: hasHarvest
            ? goldCost !== undefined
              ? t('trades.action.harvestMessage', {
                  harvested,
                  // Kâr P1X defteridir (`totalCraftedP1x`; 100 P1X = $1) → `p1xMetni`.
                  profit: p1xMetni(totalProfit ?? '0', seciliParaDili()),
                  gold: goldCost,
                })
              : t('trades.action.harvestPrompt')
            : t('trades.action.noProfits'),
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
                    openInsufficientDialog('GOLD', goldCost);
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
    [harvestMutation, openInsufficientDialog, t],
  );

  useEffect(() => {
    setSymbol(selectedCoin);
  }, [selectedCoin, setSymbol]);

  useEffect(() => {
    if (orderType === 'MARKET' && price) {
      setPrice('');
    }
  }, [orderType, price, setPrice]);

  const executeShort = useCallback(() => {
    triggerCryptoHaptic('BEAR', leverage);
    setSide('SHORT');
    submitShort({ onError: handleOrderError });
  }, [setSide, submitShort, leverage, handleOrderError]);

  const executeLong = useCallback(() => {
    triggerCryptoHaptic('BULL', leverage);
    setSide('LONG');
    submitLong({ onError: handleOrderError });
  }, [setSide, submitLong, leverage, handleOrderError]);

  const showLeverageWarning = useCallback((onConfirm: () => void) => {
    SheetAPI.open(
      'custom',
      {
        render: (id: string) => (
          <LeverageWarningBody id={id} onConfirm={onConfirm} />
        ),
      },
      {
        allowBackdropClose: true,
        wrapWithBase: true,
        snapPoints: ['50%'],
        initialSnapIndex: 0,
      },
    );
  }, []);

  const handleShort = useCallback(async () => {
    const shouldShow = await shouldShowLeverageWarning();
    if (shouldShow) {
      showLeverageWarning(executeShort);
    } else {
      executeShort();
    }
  }, [showLeverageWarning, executeShort]);

  const handleLong = useCallback(async () => {
    const shouldShow = await shouldShowLeverageWarning();
    if (shouldShow) {
      showLeverageWarning(executeLong);
    } else {
      executeLong();
    }
  }, [showLeverageWarning, executeLong]);

  const handleHarvestConfirm = useCallback(async () => {
    const costResult = await refetchHarvestCost();
    const goldCost =
      costResult.data?.fee.GOLD ?? harvestCost?.fee.GOLD ?? undefined;
    const harvested = costResult.data?.harvested ?? harvestCost?.harvested;
    const totalProfit =
      costResult.data?.totalProfitUsd ?? harvestCost?.totalProfitUsd;
    openHarvestDialog({ goldCost, harvested, totalProfit });
  }, [refetchHarvestCost, harvestCost, openHarvestDialog]);

  const isLimitPriceMissing = orderType === 'LIMIT' && !price;

  return (
    <View style={[styles.container]}>
      {/* Yeni izole edilmiş header */}
      <ActionPanelHeader symbol={selectedCoin} />
      <Spacer height={verticalScale(8)} />
      <ActionBar
        shortPress={handleShort}
        longPress={handleLong}
        disabled={isLimitPriceMissing}
        onActionPress={handleHarvestConfirm}
        actionDisabled={harvestMutation.isPending || isCostLoading}
      />
      <Spacer height={verticalScale(8)} />
      <SliderControl
        min={1}
        max={1000}
        value={leverage}
        step={1}
        startLabel="1x"
        endLabel="1000x"
        showHint={true}
        hintFormatter={v => kaldiracTamMetni(Math.round(v), seciliParaDili())}
        onChange={setLeverage}
      />
      <Spacer height={verticalScale(8)} />
      <View style={styles.cardsRow}>
        {/* OrderCard artık kendi ticker hook'una sahip */}
        <OrderCard symbol={selectedCoin} />
        <MarginCard />
      </View>
    </View>
  );
};

export default memo(ActionPanel);
