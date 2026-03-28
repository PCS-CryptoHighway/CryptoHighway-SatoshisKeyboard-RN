import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import CenterZeroBar from './CenterZeroBar';
import SignalArrow from '../../../../../assets/icons/signalArrow.svg';
import ArrowValues from '../../../../../assets/icons/arrowValues.svg';

type TrendChartProps = {
  amount: number;
};

const CHART_WIDTH = horizontalScale(240);
const CHART_HEIGHT = verticalScale(47);

const TrendChart: React.FC<TrendChartProps> = memo(({ amount }) => {
  const magnitude = Math.max(0, Math.min(1, Math.abs(amount)));
  const direction = amount > 0 ? 'right' : 'left';

  return (
    <View style={layerStyles.container}>
      <SignalArrow
        width={CHART_WIDTH}
        height={CHART_HEIGHT}
        style={layerStyles.signalArrow}
      />
      <View style={layerStyles.centerZeroBar}>
        <CenterZeroBar
          width={horizontalScale(180)}
          height={verticalScale(20)}
          amount={magnitude}
          direction={direction}
        />
      </View>
      <ArrowValues
        width={CHART_WIDTH}
        height={moderateScale(44)}
        style={layerStyles.arrowValues}
      />
    </View>
  );
});

export default TrendChart;

const layerStyles = StyleSheet.create({
  container: {
    width: CHART_WIDTH,
    height: verticalScale(30),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  signalArrow: {
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  centerZeroBar: {
    position: 'absolute',
    top: verticalScale(6),
    zIndex: 0,
  },
  arrowValues: {
    position: 'absolute',
    top: verticalScale(2),
    zIndex: 1,
  },
});
