import React, { useEffect } from 'react';
import { StyleSheet, View, Image } from 'react-native';
import { Button } from '../../../../../../components/Button';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../../../../utils/metrics';
import Numpad from '../../../../../../components/Numpad';
import { useTerminalStore } from '../../../../store/terminalStore';
import { useUserItems } from '../../../../../../hook/inventory/inventory.hook';
import {
  useMarketSnapshot,
  useMarketBuy,
  useMarketSell,
  useCreateOrder,
} from '../../../../../../hook/marketplace/marketplace.hook';
import { SheetAPI } from '../../../../../../store/sheetStore';
import { IMAGES } from '../../../../../../constants/images';
import { useWallet } from '../../../../../../hook/profile/profile.hook';
import { useTranslation } from 'react-i18next';
import { useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { yumusakParaMi } from '../../../../../../sk/para/yumusakPara';
import { getActiveDisplayBalance } from '../../../../../../utils/balance';
import { pazarSatiri } from '../../../../../../services/inventory/inventory.types';
import { aktarimDili, seviyeliIlanHataMetni } from '../../../../../../services/inventory/aktarimHata';

// Integer quantity için numpad layout
const NUMPAD_LAYOUT = [
  [
    { value: 'MAX', type: 'action' as const },
    { value: '1', type: 'number' as const },
    { value: '2', type: 'number' as const },
    { value: '3', type: 'number' as const },
  ],
  [
    { value: '%75', type: 'action' as const },
    { value: '4', type: 'number' as const },
    { value: '5', type: 'number' as const },
    { value: '6', type: 'number' as const },
  ],
  [
    { value: '%50', type: 'action' as const },
    { value: '7', type: 'number' as const },
    { value: '8', type: 'number' as const },
    { value: '9', type: 'number' as const },
  ],
  [
    { value: 'CLEAR', type: 'action' as const },
    { value: ',', type: 'number' as const },
    { value: '0', type: 'number' as const },
    { value: 'backspace', type: 'icon' as const },
  ],
];

const Action = () => {
  const { t, i18n } = useTranslation();
  const r = useRenk();
  const { data: userItemsData } = useUserItems();

  const appendDigit = useTerminalStore(s => s.appendDigit);
  const removeDigit = useTerminalStore(s => s.removeDigit);
  const clear = useTerminalStore(s => s.clear);
  const setMax = useTerminalStore(s => s.setMax);
  const applyPercentage = useTerminalStore(s => s.applyPercentage);
  const setMaxQuantity = useTerminalStore(s => s.setMaxQuantity);
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);
  const quantity = useTerminalStore(s => s.quantity);
  const activeFilter = useTerminalStore(s => s.activeFilter);
  const limitPrice = useTerminalStore(s => s.limitPrice);
  const buildLimitExpiryPayload = useTerminalStore(
    s => s.buildLimitExpiryPayload,
  );

  // Mutation hooks
  const marketBuyMutation = useMarketBuy();
  const marketSellMutation = useMarketSell();
  const createOrderMutation = useCreateOrder();

  // Snapshot - order book durumu
  const { data: snapshot } = useMarketSnapshot(selectedPair?.id ?? null);
  const { data: wallet } = useWallet();

  // Max quantity hesapla ve store'a yaz
  useEffect(() => {
    if (!selectedPair) {
      setMaxQuantity(0);
      return;
    }

    // Envanter kontrolü (ortak)
    const userItems = userItemsData?.pages.flatMap(p => p.data) ?? [];
    // Pazar yalnız +0 satırını rezerve eder (KARAR 130 a): +N satırı adet vermez.
    const userItem = pazarSatiri(userItems, selectedPair.baseItemId);
    const inventoryQty = userItem?.availableQuantity ?? 0;

    // --- TIME (LIMIT) MODE ---
    if (activeFilter === 'time') {
      if (tradeMode === 'SELL') {
        // Satarken: Sadece envanterim kadar
        setMaxQuantity(inventoryQty);
      } else {
        // Alırken: Paramın yettiği kadar (Balance / LimitPrice)
        const price =
          limitPrice > 0
            ? limitPrice
            : parseFloat(selectedPair.lastPrice ?? '0');

        if (price <= 0) {
          setMaxQuantity(0);
          return;
        }

        let balance = 0;
        if (yumusakParaMi(selectedPair.quoteAsset)) {
          balance = parseFloat(getActiveDisplayBalance(wallet, 'TERMINAL'));
        } else {
          // Quote Item Balance (e.g. Gold)
          const quoteItem = userItems.find(
            item => item.itemId === selectedPair.quoteItemId,
          );
          balance = quoteItem?.availableQuantity ?? 0;
        }

        const maxAffordable = Math.floor(balance / price);
        setMaxQuantity(maxAffordable);
      }
      return;
    }

    // --- MERCHANT (MARKET) MODE ---
    // BUY modunda: Hem satışta olan miktar hem de bakiye kontrolü
    if (tradeMode === 'BUY') {
      const price = parseFloat(
        snapshot?.bestAsk ?? selectedPair.lastPrice ?? '0',
      );
      let maxAffordable = 0;

      if (price > 0) {
        let balance = 0;
        if (yumusakParaMi(selectedPair.quoteAsset)) {
          balance = parseFloat(getActiveDisplayBalance(wallet, 'TERMINAL'));
        } else {
          // Quote Item Balance (e.g. Gold)
          const quoteItem = userItems.find(
            item => item.itemId === selectedPair.quoteItemId,
          );
          balance = quoteItem?.availableQuantity ?? 0;
        }
        maxAffordable = Math.floor(balance / price);
      }

      const marketAvailable = snapshot?.availableForSale ?? 0;
      // Min(Market, Affordability)
      const max = Math.min(marketAvailable, maxAffordable);

      setMaxQuantity(max);
      return;
    }

    // SELL modunda: min(envanter, alıcı talebi)
    // Sadece envanterin olması yetmez, alıcı da olmalı
    const buyerDemand = snapshot?.availableForBuy ?? 0;
    const max = Math.min(inventoryQty, buyerDemand);
    setMaxQuantity(max);
  }, [
    selectedPair,
    tradeMode,
    activeFilter,
    limitPrice,
    snapshot?.availableForSale,
    snapshot?.availableForBuy,
    snapshot?.bestAsk,
    userItemsData,
    wallet?.usdBalance,
    setMaxQuantity,
  ]);

  const handleNumpadPress = (value: string) => {
    // Sayı tuşları
    if (/^[0-9]$/.test(value)) {
      appendDigit(value);
      return;
    }

    // Virgül - şimdilik bir şey yapmasın (integer mode)
    if (value === ',') {
      return;
    }

    // Backspace
    if (value === 'backspace') {
      removeDigit();
      return;
    }

    // CLEAR
    if (value === 'CLEAR') {
      clear();
      return;
    }

    // MAX
    if (value === 'MAX') {
      setMax();
      return;
    }

    // Yüzde butonları (%25, %50, %75)
    if (value.startsWith('%')) {
      const percent = parseInt(value.slice(1), 10);
      applyPercentage(percent);
      return;
    }
  };

  const handleActionPress = async () => {
    // Validation
    if (!selectedPair) {
      SheetAPI.open('notice', {
        icon: (
          <Image
            source={IMAGES.error2}
            style={styles.noticeIcon}
            resizeMode="contain"
          />
        ),
        title: t('common.error'),
        message: t('action.errors.selectPair'),
      });
      return;
    }

    if (quantity <= 0) {
      SheetAPI.open('notice', {
        icon: (
          <Image
            source={IMAGES.error2}
            style={styles.noticeIcon}
            resizeMode="contain"
          />
        ),
        title: t('common.error'),
        message: t('action.errors.enterQuantity'),
      });
      return;
    }

    // Limit Order Logic (Time Mode)
    if (activeFilter === 'time') {
      if (limitPrice <= 0) {
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.error2}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.error'),
          message: t('action.errors.validLimitPrice'),
        });
        return;
      }

      const expiresAt = buildLimitExpiryPayload();
      if (!expiresAt) {
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.error2}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.error'),
          message: t('action.errors.setExpiry'),
        });
        return;
      }

      try {
        await createOrderMutation.mutateAsync({
          tradePairId: selectedPair.id,
          side: tradeMode,
          price: limitPrice.toString(),
          quantity: quantity,
          type: 'LIMIT',
          expiresAt,
        });

        const expiryLabel =
          expiresAt === 'never'
            ? t('limitOrder.never')
            : new Date(expiresAt).toLocaleString();
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.success}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.success'),
          message: t('action.limitOrderCreated', {
            side: tradeMode === 'BUY' ? t('action.sideBuy') : t('action.sideSell'),
            quantity,
            name: selectedPair.baseItemName,
            price: limitPrice,
            expiry: expiryLabel,
          }),
        });
        clear();
      } catch (error: any) {
        const appError = error as import('../../../../../../utils/error').AppError;
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.error2}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.error'),
          // 425a LIMIT SELL rezervi +N'i reddeder: iki dilli sunucu sözü (onay 101).
          message:
            seviyeliIlanHataMetni(appError, aktarimDili(i18n.language), t('market.leveled.reject')) ??
            (appError?.message || t('action.errors.limitOrderFailed')),
        });
      }
      return;
    }

    // Market Order Logic (Merchants Mode)
    try {
      if (tradeMode === 'BUY') {
        await marketBuyMutation.mutateAsync({
          tradePairId: selectedPair.id,
          quantity: quantity,
        });
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.success}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.success'),
          message: t('action.boughtSuccess', {
            quantity,
            name: selectedPair.baseItemName,
          }),
        });
      } else {
        await marketSellMutation.mutateAsync({
          tradePairId: selectedPair.id,
          quantity: quantity,
        });
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.success}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.success'),
          message: t('action.soldSuccess', {
            quantity,
            name: selectedPair.baseItemName,
          }),
        });
      }
      // İşlem başarılı, quantity'yi sıfırla
      clear();
    } catch (error: any) {
      // Cast to AppError and handle by code (same pattern as old Terminal)
      const appError = error as import('../../../../../../utils/error').AppError;

      // 425a MARKET SELL: +N satırı işlem görmez — sebep sunucunun sözüyle (onay 101).
      const seviyeli = seviyeliIlanHataMetni(appError, aktarimDili(i18n.language), t('market.leveled.reject'));
      // Check for specific error codes
      if (seviyeli !== null) {
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.error2}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.error'),
          message: seviyeli,
        });
      } else if (
        appError?.code === 'INSUFFICIENT_GOLD' ||
        appError?.code === 'INSUFFICIENT_USD'
      ) {
        const isGold = appError.code === 'INSUFFICIENT_GOLD';
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.error2}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.error'),
          message: t(
            isGold
              ? 'errors.backend.insufficientFundsGold'
              : 'errors.backend.insufficientFundsUsd',
          ),
        });
      } else {
        // Fallback to generic error with translation key
        const errorKey = appError?.key ?? 'errors.backend.unknown';
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.error2}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.error'),
          message: t(errorKey),
        });
      }
    }
  };

  const isLoading =
    marketBuyMutation.isPending ||
    marketSellMutation.isPending ||
    createOrderMutation.isPending;

  // Button label - BUY/SELL moduna göre değişir
  const actionLabel = tradeMode === 'BUY' ? t('caravan.item.buy') : t('action.sell');
  const actionColor: [string, string] =
    tradeMode === 'BUY'
      ? [r('vurgu', K.cyan), r('vurguUstu', K.dark2)]
      : [r('zarar', K.tradeSell), r('metin', K.white)];

  return (
    <View style={styles.container}>
      <Button
        label={actionLabel}
        filled={true}
        color={actionColor}
        style={[styles.actionButton, styles.actionButtonText]}
        onPress={handleActionPress}
        loading={isLoading}
      />
      <Numpad layout={NUMPAD_LAYOUT} onPress={handleNumpadPress} />
    </View>
  );
};

export default Action;

const styles = StyleSheet.create({
  container: {
    marginTop: verticalScale(8),
  },
  actionButton: {
    height: verticalScale(48),
    borderRadius: moderateScale(12),
  },
  actionButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(20),
  },

  numpadContainer: {
    marginTop: verticalScale(12),
  },
  numpadRow: {
    flexDirection: 'row',
  },
  noticeIcon: {
    width: horizontalScale(64),
    height: horizontalScale(64),
    alignSelf: 'center',
    marginBottom: verticalScale(8),
  },
});
