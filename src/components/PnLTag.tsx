import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../utils/metrics';

type PnLTagProps = {
  value: number;
  suffix?: string;
  style?: ViewStyle;
};

const hexToRgba = (hex: string, alpha: number) => {
  const sanitized = hex.replace('#', '');
  const bigint = Number.parseInt(sanitized, 16);
  // eslint-disable-next-line no-bitwise
  const r = (bigint >> 16) & 255;
  // eslint-disable-next-line no-bitwise
  const g = (bigint >> 8) & 255;
  // eslint-disable-next-line no-bitwise
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const PnLTag = ({ value, suffix = '%', style }: PnLTagProps) => {
  const { theme } = useTheme();
  const isPositive = value >= 0;

  const { backgroundColor, textColor, label } = useMemo(() => {
    const color = isPositive ? theme.colors.tradeBuy : theme.colors.tradeSell;
    const formatted = `${isPositive ? '+ ' : ''}${value.toFixed(2)}${suffix}`;
    return {
      backgroundColor: hexToRgba(color, 0.16),
      textColor: color,
      label: formatted,
    };
  }, [
    isPositive,
    suffix,
    theme.colors.tradeSell,
    theme.colors.tradeBuy,
    value,
  ]);

  return (
    <View style={[styles.container, { backgroundColor }, style]}>
      <Text style={[styles.value, { color: textColor }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: horizontalScale(4),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(4),
  },
  value: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
  },
});

export default memo(PnLTag);
