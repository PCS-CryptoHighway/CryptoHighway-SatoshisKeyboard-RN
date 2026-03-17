import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import IntervalItem from './IntervalItem';
import { COLORS } from '../../../../../../theme/colors';
import { moderateScale } from '../../../../../../utils/metrics';
import { Icon } from '../../../../../../components/Icon';

const INTERVALS = ['1m', '1h', '4h', '1d', '1w'];

const Intervals = () => {
  const selectedInterval = useCryptoContentStore(
    state => state.selectedInterval,
  );
  const setSelectedInterval = useCryptoContentStore(
    state => state.setSelectedInterval,
  );
  const chartType = useCryptoContentStore(state => state.chartType);
  const toggleChartType = useCryptoContentStore(state => state.toggleChartType);

  const handlePress = useCallback(
    (interval: string) => {
      setSelectedInterval(interval);
    },
    [setSelectedInterval],
  );

  const isCandle = chartType === 'candle';

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Int.</Text>
      {INTERVALS.map(interval => (
        <IntervalItem
          key={interval}
          interval={interval}
          focused={selectedInterval === interval}
          onPress={handlePress}
        />
      ))}
      <Pressable style={styles.iconContainer} onPress={toggleChartType}>
        <Icon
          name="chart-line"
          fill="none"
          color={isCandle ? COLORS.cyan : COLORS.white}
          size={moderateScale(11)}
        />
      </Pressable>
    </View>
  );
};

export default React.memo(Intervals);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  text: {
    color: COLORS.white,
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
  },
  iconContainer: {
    marginLeft: 'auto',
    padding: 4,
  },
});
