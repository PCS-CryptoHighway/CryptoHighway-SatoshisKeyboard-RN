import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import PnLTag from '../../../components/PnLTag';
import { formatNumberWithSeparators } from '../../../utils/price';

type TradeCardVariant = 'POSITION' | 'ORDER' | 'TRADE';

type TradeCardProps = {
  id: string;
  symbol: string;
  leverage: number;
  side: 'LONG' | 'SHORT';

  variant: TradeCardVariant;

  size?: string;
  marginUsd?: string;
  entryPrice?: string;
  currentPrice?: string;
  pnlUsd?: string;
  pnlPercent?: number;
  liqPrice?: string;
  closePrice?: string;
  closeReason?: string;
  closedAt?: string;
  actioned?: boolean;
  fee?: string;

  onPressTpSl?: () => void;
  onPressClose?: () => void;
  tpPrice?: string;
  slPrice?: string;
  onPress?: () => void;
  showActions?: boolean;
};

type InfoRowProps = {
  label: string;
  value?: string;
  valueStyle?: any;
};

const InfoRow: React.FC<InfoRowProps> = ({ label, value, valueStyle }) => {
  if (!value) return null;

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[styles.value, valueStyle]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {value}
      </Text>
    </View>
  );
};

const TradeCard: React.FC<TradeCardProps> = ({
  symbol,
  leverage,
  side,
  variant,
  size,
  marginUsd,
  entryPrice,
  currentPrice,
  pnlUsd,
  pnlPercent,
  liqPrice,
  closePrice,
  closeReason,
  closedAt,
  onPressTpSl,
  onPressClose,
  onPress,
  showActions = true,
  tpPrice,
  slPrice,
  actioned,
  fee,
}) => {
  const { theme } = useTheme();
  const isLong = side === 'LONG';

  const isPosition = variant === 'POSITION';
  const isOrder = variant === 'ORDER';
  const isTrade = variant === 'TRADE';

  const hasFooterActions = !isTrade && showActions;

  const symbolText = useMemo(() => {
    return leverage === 1 && isLong
      ? symbol.substring(0, symbol.length - 4)
      : symbol;
  }, [leverage, isLong, symbol]);

  const leverageText = useMemo(() => {
    return leverage === 1 && isLong ? 'HOLD' : `${leverage}X`;
  }, [leverage, isLong]);

  const sideText = useMemo(() => {
    if (leverage === 1 && isLong) return 'SPOT';
    return isLong ? 'BULL' : 'BEAR';
  }, [leverage, isLong]);

  // amount rengini +/- göre ayarla (string içinden - var mı diye bakıyoruz)
  const isPnlNegative = pnlUsd?.includes('-');
  const pnlColor = theme.colors.onBackground;

  return (
    <Pressable
      style={[
        styles.card,
        { backgroundColor: theme.colors.surface + 'A6' }, // yarı saydam bg
      ]}
      onPress={onPress}
    >
      {/* Header */}
      <View
        style={[styles.headerRow, { backgroundColor: theme.colors.surface }]}
      >
        <Text style={styles.symbol}>{symbolText}</Text>
        <Text style={styles.leverage}>{leverageText}</Text>
        <Text
          style={[styles.side, isLong ? styles.sideLong : styles.sideShort]}
        >
          {sideText}
        </Text>
        {isPosition && pnlUsd && (
          <View style={styles.row}>
            <View style={styles.pnlRight}>
              <Text
                style={[styles.pnlValue, { color: pnlColor }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {formatNumberWithSeparators(pnlUsd, 0, 2)}
              </Text>
              {typeof pnlPercent === 'number' && (
                <PnLTag
                  value={pnlPercent}
                  suffix="%"
                  style={styles.pnlTagInline}
                />
              )}
            </View>
          </View>
        )}

        {isTrade && pnlUsd && (
          <View>
            <View style={styles.row}>
              <View style={styles.pnlRight}>
                <Text
                  style={[styles.pnlValue, { color: pnlColor }]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {formatNumberWithSeparators(pnlUsd, 0, 2)}
                </Text>
                {typeof pnlPercent === 'number' && (
                  <PnLTag
                    value={pnlPercent}
                    suffix="%"
                    style={styles.pnlTagInline}
                  />
                )}
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Üst blok: Size / Net Value / (Position'da PNL) */}
      <View style={styles.block}>
        <InfoRow
          label="Size"
          value={size ? formatNumberWithSeparators(size, 0, 8) : undefined}
        />
        <InfoRow
          label="Net Value"
          value={
            marginUsd ? formatNumberWithSeparators(marginUsd, 0, 2) : undefined
          }
        />
        {isPosition && actioned !== undefined && (
          <InfoRow label="Harvested" value={actioned ? 'Yes' : 'No'} />
        )}
        {isPosition && fee && (
          <InfoRow
            label="Harvest Fee"
            value={formatNumberWithSeparators(fee, 0, 2)}
          />
        )}
      </View>

      <View style={styles.divider} />

      {/* Alt blok */}
      <View style={styles.block}>
        <InfoRow
          label="Entry Price"
          value={
            entryPrice
              ? formatNumberWithSeparators(entryPrice, 0, 8)
              : undefined
          }
        />
        {!isTrade && (
          <>
            <InfoRow
              label="Current Price"
              value={
                currentPrice
                  ? formatNumberWithSeparators(currentPrice, 0, 8)
                  : undefined
              }
            />
            <InfoRow
              label="TP Price"
              value={
                tpPrice ? formatNumberWithSeparators(tpPrice, 0, 8) : undefined
              }
            />
            <InfoRow
              label="SL Price"
              value={
                slPrice ? formatNumberWithSeparators(slPrice, 0, 8) : undefined
              }
            />
          </>
        )}

        {isPosition && (
          <InfoRow
            label="Liq. Price"
            value={
              liqPrice
                ? formatNumberWithSeparators(liqPrice, 0, 8)
                : currentPrice
                ? formatNumberWithSeparators(currentPrice, 0, 8)
                : undefined
            }
          />
        )}

        {isTrade && (
          <>
            <InfoRow
              label="Close Price"
              value={
                closePrice
                  ? formatNumberWithSeparators(closePrice, 0, 8)
                  : undefined
              }
            />
            <InfoRow
              label="Close Reason"
              value={closeReason ?? undefined}
              valueStyle={{ textTransform: 'capitalize' }}
            />
            <InfoRow
              label="Closed At"
              value={closedAt ? new Date(closedAt).toLocaleString() : undefined}
            />
          </>
        )}
      </View>

      {/* Footer: sadece POSITION & ORDER için */}
      {hasFooterActions && (
        <View style={styles.actionsRow}>
          <View style={{ flex: 1 }} />
          <Pressable style={styles.actionCenter} onPress={onPressTpSl}>
            <Text style={styles.actionText}>TP / SL</Text>
          </Pressable>
          <Pressable style={styles.actionRight} onPress={onPressClose}>
            <Text style={styles.actionText}>
              {isOrder ? 'Close Order' : 'Close Position'}
            </Text>
          </Pressable>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: moderateScale(2),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(6),
    paddingHorizontal: verticalScale(10),
    borderTopLeftRadius: moderateScale(2),
    borderTopRightRadius: moderateScale(2),
  },
  symbol: {
    color: COLORS.white,
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
  },
  leverage: {
    color: COLORS.white,
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
  },
  side: {
    color: COLORS.white,
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
  },
  sideLong: {
    color: COLORS.primary,
  },
  sideShort: {
    color: COLORS.error,
  },
  block: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: verticalScale(10),
    paddingRight: horizontalScale(50),
    gap: horizontalScale(6),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: verticalScale(20),
    gap: horizontalScale(8),
  },
  label: {
    color: COLORS.white,
    opacity: 0.8,
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Medium',
    width: horizontalScale(153),
    flexShrink: 0,
  },
  valueContainer: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  value: {
    color: COLORS.white,
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Medium',
    textAlign: 'left',
  },
  pnlValue: {
    color: COLORS.white,
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Medium',
    textAlign: 'left',
  },
  pnlRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pnlTagInline: {
    marginLeft: horizontalScale(4),
    paddingHorizontal: horizontalScale(4),
    paddingVertical: verticalScale(2),
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.textMutedDark2,
    marginVertical: verticalScale(10),
  },
  realizedWrapper: {},
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(8),
    paddingHorizontal: verticalScale(10),
    paddingBottom: verticalScale(8),
  },
  actionCenter: {
    flex: 1,
    alignItems: 'center',
  },
  actionRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  actionText: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Medium',
    color: COLORS.white,
  },
});

const arePropsEqual = (prev: TradeCardProps, next: TradeCardProps) => {
  return (
    prev.id === next.id &&
    prev.pnlUsd === next.pnlUsd &&
    prev.currentPrice === next.currentPrice &&
    prev.marginUsd === next.marginUsd &&
    prev.closePrice === next.closePrice &&
    prev.closedAt === next.closedAt &&
    prev.closeReason === next.closeReason &&
    prev.liqPrice === next.liqPrice &&
    prev.tpPrice === next.tpPrice &&
    prev.slPrice === next.slPrice &&
    prev.symbol === next.symbol &&
    prev.leverage === next.leverage &&
    prev.side === next.side &&
    prev.actioned === next.actioned &&
    prev.fee === next.fee
  );
};

export default React.memo(TradeCard, arePropsEqual);
