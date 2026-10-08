import { useTranslation } from 'react-i18next';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { fx } from '../../../sk/fx/fx';
import { useOpenOrderStore } from '../../../store/openOrderStore';
import { useOpenOrder } from '../../../hook/market/market.hook';
import { useWallet } from '../../../hook/profile/profile.hook';
import { useUserItem } from '../../../hook/inventory/inventory.hook';
import { useSymbolStats } from '../../../hook/useSymbolStats';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { getActiveDisplayBalance } from '../../../utils/balance';
import { shouldShowLeverageWarning } from '../../../utils/leverageWarningStorage';
import { SheetAPI } from '../../../store/sheetStore';
import { LeverageWarningBody } from '../../../components/Sheet/LeverageWarningBody';
import { AppError } from '../../../utils/error';
import { formatSmartPrice } from '../../../utils/formatter';
import { ITEM_CODES } from '../../../constants/items';
import { bilinenMetin, cuzdanBakiyesi, kalemMiktari } from '../../../sk/sifir/yokluk';
import { p1xMetni, seciliParaDili } from '../../../sk/para/sanalDolar';

const MIN_MARGIN = 1;
const ALLOWED_PERCENTS = [1, 25, 50, 75, 100];

const parseAmountToBigInt = (value?: string | null): bigint => {
  if (!value) return 0n;
  const num = Number.parseFloat(value.replace(/,/g, '').trim());
  if (!Number.isFinite(num) || num <= 0) return 0n;
  return BigInt(Math.floor(num));
};

const snapToAllowed = (raw: number): number => {
  let nearest = ALLOWED_PERCENTS[0];
  let bestDiff = Math.abs(raw - nearest);
  ALLOWED_PERCENTS.forEach(p => {
    const diff = Math.abs(raw - p);
    if (diff < bestDiff) {
      bestDiff = diff;
      nearest = p;
    }
  });
  return nearest;
};

export const useCreateOrder = (
  symbol: string,
  initialSide: 'LONG' | 'SHORT',
) => {
  const { goBack } = useAppNavigation();
  const { t } = useTranslation();

  const side = useOpenOrderStore(s => s.side);
  const setSide = useOpenOrderStore(s => s.setSide);
  const orderType = useOpenOrderStore(s => s.type);
  const setType = useOpenOrderStore(s => s.setType);
  const leverage = useOpenOrderStore(s => s.leverage);
  const setLeverage = useOpenOrderStore(s => s.setLeverage);
  const marginUsd = useOpenOrderStore(s => s.marginUsd);
  const setMarginUsd = useOpenOrderStore(s => s.setMarginUsd);
  const price = useOpenOrderStore(s => s.price);
  const setPrice = useOpenOrderStore(s => s.setPrice);
  const setSymbol = useOpenOrderStore(s => s.setSymbol);
  const reset = useOpenOrderStore(s => s.reset);

  const {
    submitLong,
    submitShort,
    isSubmitting,
    error: orderError,
  } = useOpenOrder();
  const { data: wallet } = useWallet();
  const { data: goldItem } = useUserItem(ITEM_CODES.GOLD);
  const stats = useSymbolStats(symbol);
  const didSubmitRef = useRef(false);

  useEffect(() => {
    reset();
    setSymbol(symbol);
    setSide(initialSide);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Clear price when switching to Market
  useEffect(() => {
    if (orderType === 'MARKET') {
      setPrice('');
    }
  }, [orderType, setPrice]);

  // Kapı (kaydırıcı üst sınırı): bilinmeyen cüzdanda '0' güvenli taraftır.
  const walletBalanceStr = getActiveDisplayBalance(wallet, 'MARKET');
  // Gösterim: okunamazsa 0 değil (RN-okunamaz) → "—".
  // Cüzdan P1X defteridir (100 P1X = $1) → `p1xMetni`.
  const walletBalanceMetni = bilinenMetin(cuzdanBakiyesi(wallet, 'MARKET'), b => p1xMetni(b, seciliParaDili()));
  const walletBalanceBig = useMemo(
    () => parseAmountToBigInt(walletBalanceStr),
    [walletBalanceStr],
  );

  const marginSliderValue = useMemo(() => {
    if (walletBalanceBig <= 0n) return 1;
    const currentMarginBig = parseAmountToBigInt(marginUsd);
    if (currentMarginBig <= 0n) return 1;
    const percent = Number((currentMarginBig * 100n) / walletBalanceBig);
    return snapToAllowed(Math.min(100, Math.max(1, Math.round(percent))));
  }, [marginUsd, walletBalanceBig]);

  const handleMarginSlider = useCallback(
    (percent: number) => {
      const snapped = snapToAllowed(percent);
      if (snapped === 1) {
        setMarginUsd(MIN_MARGIN.toString());
        return;
      }
      if (walletBalanceBig <= 0n) {
        setMarginUsd(MIN_MARGIN.toString());
        return;
      }
      const marginBig = (walletBalanceBig * BigInt(snapped)) / 100n;
      const minBig = BigInt(MIN_MARGIN);
      const clamped =
        marginBig < minBig
          ? minBig
          : marginBig > walletBalanceBig
          ? walletBalanceBig
          : marginBig;
      setMarginUsd(clamped.toString());
    },
    [walletBalanceBig, setMarginUsd],
  );

  const handleNumpadPress = useCallback(
    (value: string) => {
      if (value === 'CLEAR') {
        setPrice('');
        return;
      }
      if (value === 'BACKSPACE') {
        setPrice(price.length > 1 ? price.slice(0, -1) : '');
        return;
      }
      if (value === '.') {
        if (!price.includes('.')) setPrice(price + '.');
        return;
      }
      const newStr = !price || price === '0' ? value : price + value;
      setPrice(newStr);
    },
    [price, setPrice],
  );

  const handleOrderError = useCallback(
    (error: AppError) => {
      fx.his('uyari'); // iOS LongShortSheet: createError → playEnhanced(.error, haptic: .warning)
      if (error.code === 'INSUFFICIENT_GOLD') {
        const requiredGold = Math.floor(leverage / 100) || 1;
        // Okunamazsa 0 değil (RN-okunamaz): bilinmeyen Gold'a "You have 0 · Missing N" denmez.
        const currentGold = kalemMiktari(goldItem);
        const have = bilinenMetin(currentGold, String);
        const missing = bilinenMetin(currentGold, g => String(Math.max(0, requiredGold - g)));

        SheetAPI.open(
          'dialog',
          {
            title: t('trades.harvest.error.title'),
            // Gold okunamazsa "—" (RN-okunamaz); metin anahtardan (RN-ch-dil).
            message: t('createOrder.insufficientGoldMessage', {
              required: requiredGold,
              leverage,
              current: have,
              missing,
            }),
            primary: {
              label: t('trades.action.topUp'),
              onPress: async () => {
                SheetAPI.close('dialog');
              },
            },
            secondary: {
              label: t('common.cancel'),
              onPress: async () => {},
            },
          },
          {
            allowBackdropClose: true,
            wrapWithBase: true,
            snapPoints: ['32%'],
            initialSnapIndex: 0,
          },
        );
        return;
      }

      console.error('CreateOrderScreen error:', error.code, error.message);
    },
    [leverage, goldItem, t],
  );

  // Navigate back when submission completes without error
  const prevIsSubmitting = useRef(false);
  useEffect(() => {
    if (
      prevIsSubmitting.current &&
      !isSubmitting &&
      didSubmitRef.current &&
      !orderError
    ) {
      didSubmitRef.current = false;
      fx.his('success'); // iOS LongShortSheet doluluk: playEnhanced(.tradeOpen, haptic: .successPop)
      goBack();
    }
    prevIsSubmitting.current = isSubmitting;
  }, [isSubmitting, orderError, goBack]);

  const execute = useCallback(
    (targetSide: 'LONG' | 'SHORT') => {
      setSide(targetSide);
      fx.his('light'); // iOS CustomButton: hapticFeedback() (kaldıraç deseni iOS'ta yok)
      didSubmitRef.current = true;
      if (targetSide === 'LONG') {
        submitLong({ onError: handleOrderError });
      } else {
        submitShort({ onError: handleOrderError });
      }
    },
    [setSide, submitLong, submitShort, handleOrderError],
  );

  const handleSubmit = useCallback(async () => {
    const show = await shouldShowLeverageWarning();
    if (show) {
      SheetAPI.open(
        'custom',
        {
          render: (id: string) =>
            React.createElement(LeverageWarningBody, {
              id,
              onConfirm: () => execute(side),
            }),
        },
        {
          allowBackdropClose: true,
          wrapWithBase: true,
          snapPoints: ['50%'],
          initialSnapIndex: 0,
        },
      );
    } else {
      execute(side);
    }
  }, [side, execute]);

  const formattedCurrentPrice = useMemo(
    () => (stats.currentPrice > 0 ? formatSmartPrice(stats.currentPrice) : '-'),
    [stats.currentPrice],
  );

  const estLiqPrice = useMemo(() => {
    const entry =
      orderType === 'LIMIT' && price ? parseFloat(price) : stats.currentPrice;
    if (!entry || entry <= 0 || leverage <= 1) return null;
    const raw =
      side === 'LONG' ? entry * (1 - 1 / leverage) : entry * (1 + 1 / leverage);
    return raw > 0 ? raw : null;
  }, [side, leverage, orderType, price, stats.currentPrice]);

  const formattedLiqPrice = useMemo(
    () => (estLiqPrice ? `$${formatSmartPrice(estLiqPrice)}` : '-'),
    [estLiqPrice],
  );

  const isLimitPriceMissing = orderType === 'LIMIT' && !price;

  return {
    side,
    setSide,
    orderType,
    setType,
    leverage,
    setLeverage,
    marginUsd,
    marginSliderValue,
    handleMarginSlider,
    price,
    handleNumpadPress,
    stats,
    formattedCurrentPrice,
    formattedLiqPrice,
    walletBalanceStr,
    walletBalanceMetni,
    isSubmitting,
    isLimitPriceMissing,
    handleSubmit,
    goBack,
  };
};
