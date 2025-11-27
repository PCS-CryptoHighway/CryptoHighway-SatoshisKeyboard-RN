import { StyleSheet, View } from 'react-native';
import { horizontalScale } from '../../../utils/metrics';
import OrderInput from './OrderInput';
import React, { useCallback, useEffect, useMemo } from 'react';
import { useWallet } from '../../../hook/profile/profile.hook';
import SliderControl from '../../../components/SliderControl';
import { useOpenOrderStore } from '../../../store/openOrderStore';
import { formatNumberShort } from '../../../utils/price';

const MIN_MARGIN = 1;

const MarginCard = () => {
  const { data } = useWallet();

  const rawBalance = data?.usdBalance;
  const usdBalance = rawBalance ? Number(rawBalance) : 0;
  const marginUsd = useOpenOrderStore(state => state.marginUsd);
  const setMarginUsd = useOpenOrderStore(state => state.setMarginUsd);

  const clampToBalance = useCallback(
    (value: number) => {
      const maxSlider =
        usdBalance > MIN_MARGIN ? usdBalance : MIN_MARGIN + 1000;
      const upper = usdBalance > 0 ? usdBalance : maxSlider;
      const safeValue = Math.min(Math.max(value, MIN_MARGIN), upper);
      return Number.isFinite(safeValue) ? safeValue : MIN_MARGIN;
    },
    [usdBalance],
  );

  const handleInputChange = useCallback(
    (text: string) => {
      const formattedText = text.replace(/[^0-9]/g, '');
      if (!formattedText) {
        setMarginUsd(MIN_MARGIN.toString());
        return;
      }
      const numericVal = Number.parseInt(formattedText, 10);
      const clamped = clampToBalance(numericVal);
      setMarginUsd(Math.round(clamped).toString());
    },
    [clampToBalance, setMarginUsd],
  );

  const handleSliderChange = useCallback(
    (val: number) => {
      const clamped = clampToBalance(val);
      setMarginUsd(Math.round(clamped).toString());
    },
    [clampToBalance, setMarginUsd],
  );

  const sliderValue = useMemo(() => {
    const numericVal = Number.parseInt(marginUsd, 10);
    if (Number.isNaN(numericVal)) {
      return MIN_MARGIN;
    }
    return clampToBalance(numericVal);
  }, [marginUsd, clampToBalance]);

  useEffect(() => {
    if (usdBalance > 0) {
      const numericVal = Number.parseInt(marginUsd, 10) || MIN_MARGIN;
      if (numericVal > usdBalance) {
        setMarginUsd(Math.round(clampToBalance(usdBalance)).toString());
      }
    }
  }, [usdBalance, marginUsd, setMarginUsd, clampToBalance]);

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
        disableAutoFormat={true}
      />
      <View style={styles.sliderWrapper}>
        <SliderControl
          min={MIN_MARGIN}
          max={usdBalance > MIN_MARGIN ? usdBalance : MIN_MARGIN + 1000}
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
