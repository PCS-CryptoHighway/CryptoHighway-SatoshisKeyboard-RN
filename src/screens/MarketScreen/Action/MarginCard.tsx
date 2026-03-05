import { StyleSheet, View } from 'react-native';
import { horizontalScale } from '../../../utils/metrics';
import React, { useCallback, useEffect, useMemo } from 'react';
import { useWallet } from '../../../hook/profile/profile.hook';
import SliderControl from '../../../components/SliderControl';
import { useOpenOrderStore } from '../../../store/openOrderStore';
import MarginInput from './MarginInput';
import { getActiveDisplayBalance } from '../../../utils/balance';

const MIN_MARGIN = 1;
const MIN_PERCENT = 1;
const MAX_PERCENT = 100;
const ALLOWED_PERCENTS: number[] = [1, 25, 50, 75, 100];

const parseAmountToBigInt = (value?: string | null): bigint => {
  if (!value) return 0n;
  const normalized = value.replace(/,/g, '').trim();
  const num = Number.parseFloat(normalized);
  if (!Number.isFinite(num) || num <= 0) return 0n;
  return BigInt(Math.floor(num));
};

const safeMarginFromText = (text: string): string => {
  const cleaned = text.replace(/[^0-9]/g, '');
  if (!cleaned) return MIN_MARGIN.toString();
  const trimmed = cleaned.replace(/^0+(?=\d)/, '');
  return trimmed || MIN_MARGIN.toString();
};

const MarginCard = () => {
  const { data } = useWallet();

  const walletBalanceStr = getActiveDisplayBalance(data, 'MARKET');
  const walletBalanceBig = useMemo(
    () => parseAmountToBigInt(walletBalanceStr),
    [walletBalanceStr],
  );

  const marginUsd = useOpenOrderStore(state => state.marginUsd);
  const setMarginUsd = useOpenOrderStore(state => state.setMarginUsd);

  const clampMarginToWallet = useCallback(
    (rawText: string): string => {
      const safeText = safeMarginFromText(rawText);
      const marginBig = parseAmountToBigInt(safeText);

      if (walletBalanceBig <= 0n) {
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

  const percentToMargin = useCallback(
    (percent: number): string => {
      if (percent === 1) return MIN_MARGIN.toString();
      if (walletBalanceBig <= 0n) return MIN_MARGIN.toString();
      const percentBig = BigInt(percent);
      const marginBig = (walletBalanceBig * percentBig) / BigInt(100);
      const minBig = BigInt(MIN_MARGIN);
      const clamped =
        marginBig < minBig
          ? minBig
          : marginBig > walletBalanceBig
          ? walletBalanceBig
          : marginBig;
      return clamped.toString();
    },
    [walletBalanceBig],
  );

  const getNearestAllowedPercent = useCallback((raw: number) => {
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
  }, []);

  const handleSliderChange = useCallback(
    (percent: number) => {
      const snapped = getNearestAllowedPercent(percent);
      setMarginUsd(percentToMargin(snapped));
    },
    [getNearestAllowedPercent, percentToMargin, setMarginUsd],
  );

  const sliderValue = useMemo(() => {
    if (walletBalanceBig <= 0n) {
      return MIN_PERCENT;
    }

    const currentMarginBig = parseAmountToBigInt(marginUsd);
    if (currentMarginBig <= 0n) {
      return MIN_PERCENT;
    }
    if (currentMarginBig === BigInt(MIN_MARGIN)) {
      return 1;
    }

    const percent =
      Number((currentMarginBig * BigInt(100)) / walletBalanceBig) ||
      MIN_PERCENT;

    if (!Number.isFinite(percent)) {
      return MIN_PERCENT;
    }

    return getNearestAllowedPercent(
      Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, Math.round(percent))),
    );
  }, [marginUsd, walletBalanceBig, getNearestAllowedPercent]);

  useEffect(() => {
    if (walletBalanceBig <= 0n) return;

    const currentMarginBig = parseAmountToBigInt(marginUsd);
    if (currentMarginBig > walletBalanceBig) {
      setMarginUsd(walletBalanceBig.toString());
    } else if (currentMarginBig < BigInt(MIN_MARGIN)) {
      setMarginUsd(BigInt(MIN_MARGIN).toString());
    }
  }, [walletBalanceBig, marginUsd, setMarginUsd]);

  return (
    <View>
      <MarginInput
        value={marginUsd}
        onChange={handleInputChange}
        currency="USD"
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
