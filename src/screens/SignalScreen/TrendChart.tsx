import { StyleSheet, View } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import CenterZeroBar from './CenterZeroBar';
import React from 'react';
import SignalArrow from '../../assets/icons/signalArrow.svg';
import ArrowValues from '../../assets/icons/arrowValues.svg';

type TrendChartProps = {
  amount: number;
};

const TrendChart: React.FC<TrendChartProps> = ({ amount }) => {
  // CenterZeroBar amount parametresi 0-1 arası POZİTİF değer bekliyor.
  // Negatif trendte yönü 'left' yapıp, mutlak değeri gönderiyoruz.
  const magnitude = Math.max(0, Math.min(1, Math.abs(amount)));

  return (
    <View style={layerStyles.container}>
      <SignalArrow style={layerStyles.signalArrow} />
      <View style={layerStyles.centerZeroBar}>
        <CenterZeroBar
          width={horizontalScale(180)}
          height={verticalScale(20)}
          amount={magnitude}
          direction={amount > 0 ? 'right' : 'left'}
        />
      </View>
      <ArrowValues style={layerStyles.arrowValues} />
    </View>
  );
};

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
