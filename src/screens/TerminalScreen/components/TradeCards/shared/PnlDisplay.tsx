import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';

type PnlDisplayProps = {
  pnlUsd: string;
  pnlPercent: string;
  isProfit: boolean;
};

const PnlDisplay = ({ pnlUsd, pnlPercent, isProfit }: PnlDisplayProps) => {
  const color = isProfit ? COLORS.pnlPositive : COLORS.pnlNegative;
  const bgColor = isProfit ? COLORS.pnlPositiveBg : COLORS.pnlNegativeBg;

  return (
    <View style={styles.container}>
      <Text style={[styles.usd, { color }]}>{pnlUsd}</Text>
      <View style={[styles.percentBadge, { backgroundColor: bgColor }]}>
        <Text style={[styles.percent, { color }]}>{pnlPercent}</Text>
      </View>
    </View>
  );
};

export default React.memo(PnlDisplay);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
  },
  usd: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
  },
  percentBadge: {
    paddingHorizontal: horizontalScale(6),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(4),
  },
  percent: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
});
