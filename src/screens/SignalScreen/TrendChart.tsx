import { StyleSheet, View } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import CenterZeroBar from './CenterZeroBar';
import React from 'react';
import SignalArrow from '../../assets/icons/signalArrow.svg';
import ArrowValues from '../../assets/icons/arrowValues.svg';

const TrendChart = () => {
  return (
    <View style={layerStyles.container}>
      <SignalArrow style={layerStyles.signalArrow} />
      <View style={layerStyles.centerZeroBar}>
        <CenterZeroBar
          width={horizontalScale(180)}
          height={verticalScale(20)}
          amount={0.5}
          direction="right"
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
