import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { moderateScale } from '../utils/metrics';
// PnL P1X defteridir (100 P1X = $1) → `p1xKisa`.
import { p1xKisa } from '../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../sk/sayi/sayi';

type StaticPnLBadgeProps = {
  pnl: string | number;
  margin: string | number;
};

export const StaticPnLBadge = ({ pnl, margin }: StaticPnLBadgeProps) => {
  const { theme } = useTheme();

  const dil = seciliParaDili();
  const { formattedPnl, formattedPercent, isProfit } = useMemo(() => {
    const pnlVal = Number(pnl) || 0;
    const marginVal = Number(margin) || 0;

    // Yüzde hesabı
    const percent = marginVal !== 0 ? (pnlVal / marginVal) * 100 : 0;
    const profit = pnlVal >= 0;

    return {
      formattedPnl: `${profit ? '+' : ''}${pnlVal.toFixed(2)}`,
      formattedPercent: `${profit ? '+' : ''}${yuzdeSabit(percent, dil)}`,
      isProfit: profit,
    };
  }, [pnl, margin, dil]);

  const color = isProfit ? theme.colors.primary : theme.colors.error;

  return (
    <View style={styles.container}>
      <Text style={[styles.pnlText, { color }]}>
        {p1xKisa(formattedPnl, dil)}
      </Text>
      <View
        style={[
          styles.badge,
          {
            backgroundColor: isProfit
              ? 'rgba(0, 255, 0, 0.1)'
              : 'rgba(255, 0, 0, 0.1)',
          },
        ]}
      >
        <Text style={[styles.percentText, { color }]}>{formattedPercent}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pnlText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
  },
  badge: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  percentText: {
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Bold',
  },
});
