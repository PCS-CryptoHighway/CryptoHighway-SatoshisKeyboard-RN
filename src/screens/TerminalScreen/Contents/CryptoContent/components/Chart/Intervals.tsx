import React, { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import IntervalItem from './IntervalItem';
import { COLORS } from '../../../../../../theme/colors';
import { moderateScale } from '../../../../../../utils/metrics';
import { Icon } from '../../../../../../components/Icon';
import {
  EKRAN_ARALIKLARI,
  araligiCoz,
} from '../../../../../../providers/Price/araliklar';

// Sunucunun bildiği aralıklar (araliklar.ts). 1.3'ün '1d'/'1w'/'All'ı
// sunucuda '1D'/'7D'/'ALL'dir; eski kayıtlı seçim araligiCoz ile çevrilir.

const Intervals = () => {
  const selectedInterval = araligiCoz(
    useCryptoContentStore(state => state.selectedInterval),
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
      {EKRAN_ARALIKLARI.map(interval => (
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
