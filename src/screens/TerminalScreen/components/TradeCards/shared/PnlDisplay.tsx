import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

type PnlDisplayProps = {
  pnlUsd: string;
  pnlPercent: string;
  isProfit: boolean;
};

const PnlDisplay = ({ pnlUsd, pnlPercent, isProfit }: PnlDisplayProps) => {
  const r = useRenk();
  const color = isProfit
    ? r('kazanc', K.pnlPositive)
    : r('zarar', K.pnlNegative);
  const bgColor = isProfit
    ? r('kazanc', K.pnlPositiveBg, 0.1)
    : r('zarar', K.pnlNegativeBg, 0.1);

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
