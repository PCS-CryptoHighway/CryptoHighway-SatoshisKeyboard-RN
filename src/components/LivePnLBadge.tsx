import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLivePnL } from '../hook/market/useLivePnl';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { moderateScale } from '../utils/metrics';
import { formatNumberShort } from '../utils/price';

type LivePnLBadgeProps = {
  positionId: string;
  initialPnl: string | number;
  marginUsd: string | number;
};

export const LivePnLBadge = memo(
  ({ positionId, initialPnl, marginUsd }: LivePnLBadgeProps) => {
    const { theme } = useTheme();

    const { formattedPnl, formattedPercent, isProfit } = useLivePnL(
      positionId,
      initialPnl,
      marginUsd,
    );

    const color = theme.colors.onBackground;
    const pnlColor = isProfit ? theme.colors.primary : theme.colors.error;

    return (
      <View style={styles.container}>
        <Text style={[styles.pnlText, { color }]}>
          {'$' + formatNumberShort(formattedPnl)}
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
          <Text style={[styles.percentText, { color: pnlColor }]}>
            {formattedPercent}
          </Text>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pnlText: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Medium',
  },
  badge: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  percentText: {
    fontSize: moderateScale(10),
    fontFamily: 'DMSans-Bold',
  },
});
