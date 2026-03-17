import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import SliderControl from '../../../components/SliderControl';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

type LeverageSectionProps = {
  leverage: number;
  onChange: (value: number) => void;
};

const LeverageSection = ({ leverage, onChange }: LeverageSectionProps) => (
  <View style={styles.container}>
    <View style={styles.header}>
      <Text style={styles.label}>Leverage</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{leverage}x</Text>
      </View>
    </View>
    <View style={styles.sliderWrapper}>
      <SliderControl
        min={1}
        max={1000}
        value={leverage}
        step={1}
        startLabel="1x"
        endLabel="1000x"
        showHint
        hintFormatter={v => `${Math.round(v)}x`}
        onChange={onChange}
        fillColor={COLORS.cyan}
      />
    </View>
  </View>
);

export default React.memo(LeverageSection);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: COLORS.black20,
    borderRadius: moderateScale(16),
    gap: verticalScale(12),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white60,
  },
  badge: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(3),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.cyan10,
    borderWidth: 1,
    borderColor: COLORS.cyan20,
  },
  badgeText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.cyan,
  },
  sliderWrapper: {
    paddingHorizontal: horizontalScale(4),
  },
});
