import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

type OrderSummaryRowProps = {
  symbol: string;
  marginUsd: string;
  leverage: number;
  orderType: 'MARKET' | 'LIMIT';
  limitPrice?: string;
  currentPrice: number;
  estLiqPrice: string;
};

const OrderSummaryRow = ({
  symbol,
  marginUsd,
  leverage,
  orderType,
  limitPrice,
  currentPrice,
  estLiqPrice,
}: OrderSummaryRowProps) => {
  const positionSize = useMemo(() => {
    const margin = parseFloat(marginUsd) || 0;
    return (margin * leverage).toFixed(2);
  }, [marginUsd, leverage]);

  const baseAsset = /USDT|USDC|BUSD$/i.test(symbol)
    ? symbol.replace(/USDT|USDC|BUSD$/i, '')
    : symbol.toUpperCase();

  const entryPrice = useMemo(() => {
    if (orderType === 'LIMIT' && limitPrice) {
      return parseFloat(limitPrice) > 0 ? parseFloat(limitPrice) : currentPrice;
    }
    return currentPrice;
  }, [orderType, limitPrice, currentPrice]);

  const contractSize = useMemo(() => {
    if (!entryPrice || entryPrice === 0) return '-';
    const margin = parseFloat(marginUsd) || 0;
    const size = (margin * leverage) / entryPrice;
    return size.toFixed(4);
  }, [marginUsd, leverage, entryPrice]);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Position Size</Text>
        <Text style={styles.rowValue}>${positionSize}</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.row}>
        <Text style={styles.rowLabel}>{baseAsset} Amount</Text>
        <Text style={styles.rowValue}>
          {contractSize} {baseAsset}
        </Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Est. Liq. Price</Text>
        <Text style={[styles.rowValue, styles.liqValue]}>{estLiqPrice}</Text>
      </View>
    </View>
  );
};

export default React.memo(OrderSummaryRow);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: COLORS.black20,
    borderRadius: moderateScale(16),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(6),
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.white10,
  },
  rowLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
  rowValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.white,
  },
  liqValue: {
    color: COLORS.tradeSell,
  },
});
