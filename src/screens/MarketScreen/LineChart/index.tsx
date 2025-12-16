import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Time, { TimeOption } from './Time';
import Chart from './Chart';
import CoinList from './CoinList';
import { verticalScale } from '../../../utils/metrics';

const DEFAULT_INTERVAL: TimeOption = '1h';

const LineChartSection = () => {
  const [interval, setInterval] = useState<TimeOption>(DEFAULT_INTERVAL);

  return (
    <View style={styles.container}>
      <CoinList />
      <Time selected={interval} onChange={setInterval} />
      <Chart interval={interval} />
    </View>
  );
};

export default LineChartSection;

const styles = StyleSheet.create({
  container: {
    gap: verticalScale(8),
  },
});
