import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import IntervalItem from './IntervalItem';
import { COLORS } from '../../../../../../theme/colors';
import { moderateScale } from '../../../../../../utils/metrics';
import { Icon } from '../../../../../../components/Icon';

const INTERVALS = ['1m', '1h', '4h', '1d', '1w'];

const Intervals = () => {
  const selectedInterval = useCryptoContentStore(state => state.selectedInterval);
  const setSelectedInterval = useCryptoContentStore(state => state.setSelectedInterval);

  const handlePress = useCallback((interval: string) => {
    setSelectedInterval(interval);
  }, [setSelectedInterval]);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Int. 
      </Text>
      {INTERVALS.map(interval => (
        <IntervalItem
          key={interval}
          interval={interval}
          focused={selectedInterval === interval}
          onPress={handlePress}
        />
      ))}
      <View style={styles.iconContainer}>
        <Icon name='chart-line' fill='none' color={COLORS.white} size={moderateScale(11)} />
      </View>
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
    fontFamily: "Inter-Regular",
    fontSize: moderateScale(11),
  },
  iconContainer: {
    justifyContent: "flex-end",
  }
});
