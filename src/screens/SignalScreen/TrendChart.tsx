import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import CenterZeroBar from './CenterZeroBar';
import SignalArrow from '../../assets/icons/signalArrow.svg';
import ArrowValues from '../../assets/icons/arrowValues.svg';

type TrendChartProps = {
  amount: number;
};

const TrendChart: React.FC<TrendChartProps> = memo(({ amount }) => {
  // Basit matematik işlemi ama render cycle'da temiz kalsın
  const magnitude = Math.max(0, Math.min(1, Math.abs(amount)));
  const direction = amount > 0 ? 'right' : 'left';

  return (
    <View style={layerStyles.container}>
      <SignalArrow style={layerStyles.signalArrow} />
      <View style={layerStyles.centerZeroBar}>
        <CenterZeroBar
          width={horizontalScale(180)}
          height={verticalScale(20)}
          amount={magnitude}
          direction={direction}
        />
      </View>
      <ArrowValues style={layerStyles.arrowValues} />
    </View>
  );
});

export default TrendChart;

const layerStyles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
  },
  signalArrow: {
    position: 'absolute',
    zIndex: 2,
  },
  centerZeroBar: {
    position: 'absolute',
    paddingTop: verticalScale(6),
    zIndex: 0,
  },
  arrowValues: {
    position: 'absolute',
    zIndex: 1,
  },
});
