import React from 'react';
import { View, StyleSheet } from 'react-native';
import NumpadItem, { NumpadItemData } from './NumpadItem';
import { verticalScale } from '../../utils/metrics';

type NumpadProps = {
  layout: NumpadItemData[][];
  onPress: (value: string) => void;
};

const Numpad = ({ layout, onPress }: NumpadProps) => {
  return (
    <View style={styles.numpadContainer}>
      {layout.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.numpadRow}>
          {row.map(item => (
            <NumpadItem
              key={item.value}
              value={item.value}
              type={item.type}
              onPress={onPress}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

export default Numpad;

const styles = StyleSheet.create({
  numpadContainer: {
    marginTop: verticalScale(12),
  },
  numpadRow: {
    flexDirection: 'row',
  },
});
