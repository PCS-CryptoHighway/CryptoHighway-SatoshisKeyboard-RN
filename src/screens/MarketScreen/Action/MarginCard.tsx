import { StyleSheet, View } from 'react-native';
import { horizontalScale } from '../../../utils/metrics';
import OrderInput from './OrderInput';
import React, { useCallback, useEffect, useMemo } from 'react';
import { useWallet } from '../../../hook/profile/profile.hook';
import SliderControl from '../../../components/SliderControl';
import { useOpenOrderStore } from '../../../store/openOrderStore';
import { formatNumberShort } from '../../../utils/price';

const MIN_MARGIN = 1;
const MIN_PERCENT = 1;
const MAX_PERCENT = 100;

// Büyük bakiyeleri güvenli şekilde BigInt'e çevir
const parseBigInt = (value?: string | null): bigint => {
  if (!value) return 0n;
  const cleaned = value.replace(/[^0-9]/g, '');
  if (!cleaned) return 0n;
  try {
    return BigInt(cleaned);
  } catch {
    return 0n;
  }
};

const safeMarginFromText = (text: string): string => {
  const cleaned = text.replace(/[^0-9]/g, '');
  if (!cleaned) return MIN_MARGIN.toString();
  // Leading zero temizliği
  const trimmed = cleaned.replace(/^0+(?=\d)/, '');
  return trimmed || MIN_MARGIN.toString();
};

const MarginCard = () => {
  const { data } = useWallet();

  const walletBalanceStr = data?.usdBalance ?? '0';
  const walletBalanceBig = useMemo(
    () => parseBigInt(walletBalanceStr),
    [walletBalanceStr],
  );

  const marginUsd = useOpenOrderStore(state => state.marginUsd);
  const setMarginUsd = useOpenOrderStore(state => state.setMarginUsd);

  const clampMarginToWallet = useCallback(
    (rawText: string): string => {
      const safeText = safeMarginFromText(rawText);
      const marginBig = parseBigInt(safeText);

      if (walletBalanceBig <= 0n) {
        // Cüzdan boşsa en az MIN_MARGIN kullan
        return MIN_MARGIN.toString();
      }

      const minBig = BigInt(MIN_MARGIN);
      let clamped = marginBig;

      if (clamped < minBig) clamped = minBig;
      if (clamped > walletBalanceBig) clamped = walletBalanceBig;

      return clamped.toString();
    },
    [walletBalanceBig],
  );

  const handleInputChange = useCallback(
    (text: string) => {
      const clamped = clampMarginToWallet(text);
      setMarginUsd(clamped);
    },
    [clampMarginToWallet, setMarginUsd],
  );

  const handleSliderChange = useCallback(
    (percent: number) => {
      if (walletBalanceBig <= 0n) {
        setMarginUsd(MIN_MARGIN.toString());
        return;
      }

      const safePercent = Math.min(
        MAX_PERCENT,
        Math.max(MIN_PERCENT, Math.round(percent)),
      );

      const percentBig = BigInt(safePercent);
      const marginBig = (walletBalanceBig * percentBig) / BigInt(100);
      const minBig = BigInt(MIN_MARGIN);
      const finalMargin =
        marginBig < minBig ? minBig : marginBig > walletBalanceBig ? walletBalanceBig : marginBig;

      setMarginUsd(finalMargin.toString());
    },
    [setMarginUsd, walletBalanceBig],
  );

  // Slider'ı yüzde (1-100) bazlı çalıştırıyoruz, gerçek margin BigInt ile hesaplanıyor
  const sliderValue = useMemo(() => {
    if (walletBalanceBig <= 0n) {
      return MIN_PERCENT;
    }

    const currentMarginBig = parseBigInt(marginUsd);
    if (currentMarginBig <= 0n) {
      return MIN_PERCENT;
    }

    const percent =
      Number((currentMarginBig * BigInt(100)) / walletBalanceBig) || MIN_PERCENT;

    if (!Number.isFinite(percent)) {
      return MIN_PERCENT;
    }

    return Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, Math.round(percent)));
  }, [marginUsd, walletBalanceBig]);

  // Eğer manuel girilen margin cüzdan bakiyesini aşarsa BigInt ile tekrar sınırla
  useEffect(() => {
    if (walletBalanceBig <= 0n) return;

    const currentMarginBig = parseBigInt(marginUsd);
    if (currentMarginBig > walletBalanceBig) {
      setMarginUsd(walletBalanceBig.toString());
    } else if (currentMarginBig < BigInt(MIN_MARGIN)) {
      setMarginUsd(BigInt(MIN_MARGIN).toString());
    }
  }, [walletBalanceBig, marginUsd, setMarginUsd]);

  return (
    <View>
      <OrderInput
        value={marginUsd}
        onChange={handleInputChange}
        enabled={true}
        left={false}
        currency="USD"
        variant="integer"
        maxIntegerDigits={12}
        formatValue={value => (value ? formatNumberShort(value) : '')}
      />
      <View style={styles.sliderWrapper}>
        <SliderControl
          min={MIN_PERCENT}
          max={MAX_PERCENT}
          value={sliderValue}
          onChange={handleSliderChange}
          showHint={false}
          startLabel={undefined}
          endLabel={undefined}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sliderWrapper: {
    width: '100%',
    paddingHorizontal: horizontalScale(4),
  },
});

export default React.memo(MarginCard);
