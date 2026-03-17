import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

type OrderType = 'MARKET' | 'LIMIT';

type OrderTypeToggleProps = {
  value: OrderType;
  onSelect: (type: OrderType) => void;
};

const TYPES: { key: OrderType; label: string }[] = [
  { key: 'MARKET', label: 'Market' },
  { key: 'LIMIT', label: 'Limit' },
];

const OrderTypeToggle = ({ value, onSelect }: OrderTypeToggleProps) => (
  <View style={styles.container}>
    {TYPES.map(({ key, label }) => (
      <Pressable
        key={key}
        style={[styles.tab, value === key && styles.tabActive]}
        onPress={() => onSelect(key)}
      >
        <Text style={[styles.label, value === key && styles.labelActive]}>
          {label}
        </Text>
      </Pressable>
    ))}
  </View>
);

export default React.memo(OrderTypeToggle);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  tab: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.white5,
  },
  tabActive: {
    backgroundColor: COLORS.cyan10,
    borderWidth: 1,
    borderColor: COLORS.cyan20,
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
  labelActive: {
    color: COLORS.cyan,
  },
});
