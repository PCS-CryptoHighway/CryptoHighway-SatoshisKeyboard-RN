import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useUnrealizedPnl } from '../../../../../../hook/useUnrealizedPnl';
import { useMarketFeed } from '../../../../../../hook/market/market.hook';
import { IPosition } from '../../../../../../services/market/market.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../../utils/metrics';
import { useMemo } from 'react';

// ── Color logic ──────────────────────────────────────────
const getPnlColor = (pnl: number) => {
  if (pnl === 0) return 'rgba(255, 255, 255, 0.5)';
  if (pnl > 0) return '#32D77E';
  return '#FF3B30';
};

const getBgColor = (pnl: number) => {
  if (pnl === 0) return 'rgba(255, 255, 255, 0.03)';
  if (pnl > 0) return 'rgba(50, 215, 126, 0.06)';
  return 'rgba(255, 59, 48, 0.06)';
};

const formatPnl = (pnl: number): string => {
  if (pnl === 0) return '$0.00';
  const abs = Math.abs(pnl);
  const sign = pnl > 0 ? '+' : '-';
  return `${sign}$${abs.toFixed(2)}`;
};

// ── Props ────────────────────────────────────────────────
interface UPnlBarProps {
  onPress: () => void;
}

const UPnlBar = ({ onPress }: UPnlBarProps) => {
  const { unrealizedPnlUsd, hasPositions } = useUnrealizedPnl();
  const { data: positionsData } = useMarketFeed('positions');

  // Get open positions count
  const openCount = useMemo(() => {
    if (!positionsData?.pages) return 0;
    return positionsData.pages.reduce(
      (sum, page) => sum + (page.data as IPosition[]).length,
      0,
    );
  }, [positionsData]);

  // Don't render if no open positions
  if (!hasPositions || openCount === 0) return null;

  const pnl = parseFloat(unrealizedPnlUsd) || 0;
  const pnlColor = getPnlColor(pnl);
  const bgColor = getBgColor(pnl);

  return (
    <Pressable
      style={[styles.container, { backgroundColor: bgColor }]}
      onPress={onPress}
    >
      <Text style={styles.label}>uPNL</Text>
      <Text style={[styles.value, { color: pnlColor }]}>
        {formatPnl(pnl)}
      </Text>
      <View style={styles.spacer} />
      <Text style={styles.openCount}>{openCount} open</Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
};

export default React.memo(UPnlBar);

// ── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(8),
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(8),
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    color: 'rgba(255, 255, 255, 0.5)',
  },
  value: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    marginLeft: horizontalScale(8),
  },
  spacer: {
    flex: 1,
  },
  openCount: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: 'rgba(255, 255, 255, 0.4)',
  },
  chevron: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(10),
    color: 'rgba(255, 255, 255, 0.3)',
    marginLeft: horizontalScale(4),
  },
});
