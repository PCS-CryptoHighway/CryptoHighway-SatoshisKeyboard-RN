import { StyleSheet, View } from 'react-native';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import OrderInput from './OrderInput';
import { useEffect, useState } from 'react';
import { useWallet } from '../../../hook/profile/profile.hook';
import SliderControl from '../../../components/SliderControl';

const MIN_MARGIN = 1000;

const MarginCard = () => {
  const { data } = useWallet();

  const rawBalance = data?.usdBalance;
  const usdBalance = rawBalance ? Number(rawBalance) : 0;

  const [inputValue, setInputValue] = useState(MIN_MARGIN.toString());
  const [sliderValue, setSliderValue] = useState(MIN_MARGIN);

  const handleInputChange = (text: string) => {
    const formattedText = text.replace(/[^0-9]/g, '');
    setInputValue(formattedText);

    const numericVal = parseFloat(formattedText);

    if (!isNaN(numericVal)) {
      let safeSliderVal = numericVal;
      if (safeSliderVal > usdBalance) safeSliderVal = usdBalance;
      if (safeSliderVal < MIN_MARGIN) safeSliderVal = MIN_MARGIN;

      setSliderValue(safeSliderVal);
    } else {
      setSliderValue(MIN_MARGIN);
    }
  };

  const handleSliderChange = (val: number) => {
    setSliderValue(val);
    setInputValue(Math.round(val).toString());
  };

  useEffect(() => {
    if (usdBalance > 0 && sliderValue > usdBalance) {
      handleSliderChange(usdBalance);
    }
  }, [usdBalance]);

  return (
    <View>
      <OrderInput
        value={inputValue}
        onChange={handleInputChange}
        enabled={true}
        left={false}
        currency="USD"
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

export default MarginCard;
