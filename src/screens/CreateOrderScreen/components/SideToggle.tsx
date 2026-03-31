import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

type SideToggleProps = {
  side: 'LONG' | 'SHORT';
  onSelect: (side: 'LONG' | 'SHORT') => void;
};

const SideToggle = ({ side, onSelect }: SideToggleProps) => (
  <View style={styles.container}>
    <Pressable
      style={[styles.tab, side === 'SHORT' && styles.tabActiveShort]}
      onPress={() => onSelect('SHORT')}
    >
      <Text style={[styles.label, side === 'SHORT' && styles.labelActiveShort]}>
        Short
      </Text>
    </Pressable>
    <Pressable
      style={[styles.tab, side === 'LONG' && styles.tabActiveLong]}
      onPress={() => onSelect('LONG')}
    >
      <Text style={[styles.label, side === 'LONG' && styles.labelActiveLong]}>
        Long
      </Text>
    </Pressable>
  </View>
);

export default React.memo(SideToggle);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
  },
  tab: {
    flex: 1,
    height: verticalScale(40),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(10),
  },
  tabActiveLong: {
    backgroundColor: COLORS.tradeBuy,
  },
  tabActiveShort: {
    backgroundColor: COLORS.tradeSell,
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
    color: COLORS.white40,
  },
  labelActiveLong: {
    color: COLORS.white,
  },
  labelActiveShort: {
    color: COLORS.white,
  },
});
