import React, { useEffect } from 'react';
import { StyleSheet, View, Image, Pressable, Text } from 'react-native';
import { Button } from '../../../../components/Button';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../../utils/metrics';
import Numpad from '../../../../components/Numpad';
import {
  LimitExpiryPreset,
  useTerminalStore,
} from '../../store/terminalStore';
import { useUserItems } from '../../../../hook/inventory/inventory.hook';
import {
  useMarketSnapshot,
  useMarketBuy,
  useMarketSell,
  useCreateOrder,
} from '../../../../hook/marketplace/marketplace.hook';
import { SheetAPI } from '../../../../store/sheetStore';
import { IMAGES } from '../../../../constants/images';
import { useWallet } from '../../../../hook/profile/profile.hook';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../../../theme/colors';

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

const LIMIT_EXPIRY_OPTIONS: Array<{ key: LimitExpiryPreset; label: string }> = [
  { key: '15m', label: '15m' },
  { key: '1h', label: '1h' },
  { key: '4h', label: '4h' },
  { key: '24h', label: '24h' },
  { key: 'never', label: 'Never' },
  { key: 'custom', label: 'Custom' },
];

const Action = () => {
  const { t } = useTranslation();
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
  const limitExpiryPreset = useTerminalStore(s => s.limitExpiryPreset);
  const customLimitExpiryAt = useTerminalStore(s => s.customLimitExpiryAt);
  const setLimitExpiryPreset = useTerminalStore(s => s.setLimitExpiryPreset);
  const setCustomLimitExpiryAt = useTerminalStore(s => s.setCustomLimitExpiryAt);
  const buildLimitExpiryPayload = useTerminalStore(s => s.buildLimitExpiryPayload);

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
    const userItem = userItems.find(
      item => item.itemId === selectedPair.baseItemId,
    );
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
        if (selectedPair.quoteAsset === 'USD') {
          balance = parseFloat(wallet?.usdBalance ?? '0');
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
        if (selectedPair.quoteAsset === 'USD') {
          balance = parseFloat(wallet?.usdBalance ?? '0');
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
        title: 'Error',
        message: 'Please select a trading pair first',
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
        title: 'Error',
        message: 'Please enter a quantity',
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
          title: 'Error',
          message: 'Please set a valid limit price',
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
          title: 'Error',
          message: 'Please set order expiry',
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
            ? 'Never'
            : new Date(expiresAt).toLocaleString();
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.success}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: 'Success',
          message: `Limit order created: ${tradeMode} ${quantity} ${selectedPair.baseItemName} @ ${limitPrice} until ${expiryLabel}`,
        });
        clear();
      } catch (error: any) {
        const appError = error as import('../../../../utils/error').AppError;
        SheetAPI.open('notice', {
          icon: (
            <Image
              source={IMAGES.error2}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('common.error'),
          message: appError?.message || 'Failed to create limit order',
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
          title: 'Success',
          message: `Successfully bought ${quantity} ${selectedPair.baseItemName}`,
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
          title: 'Success',
          message: `Successfully sold ${quantity} ${selectedPair.baseItemName}`,
        });
      }
      // İşlem başarılı, quantity'yi sıfırla
      clear();
    } catch (error: any) {
      // Cast to AppError and handle by code (same pattern as old Terminal)
      const appError = error as import('../../../../utils/error').AppError;

      // Check for specific error codes
      if (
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

  const openCustomExpiryForm = () => {
    const baseDate = customLimitExpiryAt
      ? new Date(customLimitExpiryAt)
      : new Date(Date.now() + 60 * 60 * 1000);

    SheetAPI.open(
      'form',
      {
        title: 'Custom Expiry (Local Time)',
        submitLabel: 'Set Expiry',
        fields: [
          { key: 'year', type: 'number', label: 'Year' },
          { key: 'month', type: 'number', label: 'Month (1-12)' },
          { key: 'day', type: 'number', label: 'Day' },
          { key: 'hour', type: 'number', label: 'Hour (0-23)' },
          { key: 'minute', type: 'number', label: 'Minute (0-59)' },
        ],
        defaultValues: {
          year: baseDate.getFullYear(),
          month: baseDate.getMonth() + 1,
          day: baseDate.getDate(),
          hour: baseDate.getHours(),
          minute: baseDate.getMinutes(),
        },
        onSubmit: async values => {
          const year = Number(values.year);
          const month = Number(values.month);
          const day = Number(values.day);
          const hour = Number(values.hour);
          const minute = Number(values.minute);

          if (
            !Number.isInteger(year) ||
            !Number.isInteger(month) ||
            !Number.isInteger(day) ||
            !Number.isInteger(hour) ||
            !Number.isInteger(minute)
          ) {
            return { ok: false as const, error: 'Invalid date values' };
          }

          const localDate = new Date(year, month - 1, day, hour, minute, 0, 0);
          if (
            localDate.getFullYear() !== year ||
            localDate.getMonth() !== month - 1 ||
            localDate.getDate() !== day ||
            localDate.getHours() !== hour ||
            localDate.getMinutes() !== minute
          ) {
            return { ok: false as const, error: 'Invalid date' };
          }

          if (localDate.getTime() <= Date.now()) {
            return { ok: false as const, error: 'Expiry must be in the future' };
          }

          setCustomLimitExpiryAt(localDate.toISOString());
          setLimitExpiryPreset('custom');
          return { ok: true as const };
        },
      },
      {
        snapPoints: ['60%'],
        initialSnapIndex: 0,
      },
    );
  };

  const onPressExpiryOption = (key: LimitExpiryPreset) => {
    if (key === 'custom') {
      openCustomExpiryForm();
      return;
    }
    setLimitExpiryPreset(key);
  };

  const isLoading =
    marketBuyMutation.isPending ||
    marketSellMutation.isPending ||
    createOrderMutation.isPending;

  // Button label - BUY/SELL moduna göre değişir
  const actionLabel = tradeMode === 'BUY' ? 'Buy' : 'Sell';
  const actionColor: [string, string] =
    tradeMode === 'BUY'
      ? [COLORS.cyan, COLORS.dark2]
      : [COLORS.tradeSell, COLORS.white];

  return (
    <View style={styles.container}>
      {activeFilter === 'time' && (
        <View style={styles.expiryContainer}>
          <Text style={styles.expiryLabel}>Order Expiry</Text>
          <View style={styles.expiryOptionsRow}>
            {LIMIT_EXPIRY_OPTIONS.map(option => {
              const selected = option.key === limitExpiryPreset;
              return (
                <Pressable
                  key={option.key}
                  onPress={() => onPressExpiryOption(option.key)}
                  style={[
                    styles.expiryChip,
                    selected && { borderColor: COLORS.cyan },
                  ]}
                >
                  <Text
                    style={[
                      styles.expiryChipText,
                      selected && { color: COLORS.cyan },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {limitExpiryPreset === 'custom' && (
            <Text style={styles.customExpiryValue}>
              {customLimitExpiryAt
                ? `Until ${new Date(customLimitExpiryAt).toLocaleString()}`
                : 'Select custom expiry'}
            </Text>
          )}
        </View>
      )}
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
  expiryContainer: {
    marginBottom: verticalScale(12),
    gap: verticalScale(8),
  },
  expiryLabel: {
    color: COLORS.white60,
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
  },
  expiryOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8),
  },
  expiryChip: {
    borderWidth: 1,
    borderColor: COLORS.white10,
    borderRadius: moderateScale(8),
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(6),
    backgroundColor: COLORS.white5,
  },
  expiryChipText: {
    color: COLORS.white60,
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
  customExpiryValue: {
    color: COLORS.white60,
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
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
