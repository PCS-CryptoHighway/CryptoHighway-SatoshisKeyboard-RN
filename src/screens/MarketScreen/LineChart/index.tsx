import { View } from 'react-native';
import React, { useState } from 'react';
import Time, { TimeOption } from './Time';
import CoinList from './CoinList';
import Chart from './Chart';
import Spacer from '../../../components/Spacer';
import { verticalScale } from '../../../utils/metrics';

const LineChart = () => {
  const [selectedTime, setSelectedTime] = useState<TimeOption>('1 m');
  return (
    <View>
      <Time selected={selectedTime} onChange={setSelectedTime} />
      <Spacer height={verticalScale(10)} />
      <CoinList />
      <Spacer height={verticalScale(10)} />
      <Chart />
    </View>
  );
};

export default LineChart;
