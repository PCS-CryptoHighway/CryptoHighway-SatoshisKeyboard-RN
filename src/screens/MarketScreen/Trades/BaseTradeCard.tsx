import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../../theme/colors';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';

export const InfoRow = ({
  label,
  value,
  valueStyle,
}: {
  label: string;
  value?: string | null;
  valueStyle?: any;
}) => {
  const { theme } = useTheme();
  if (!value) return null;
  return (
    <View style={baseTradeCardStyles.row}>
      <Text
        style={[
          baseTradeCardStyles.label,
          { color: theme.colors.onBackground },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          baseTradeCardStyles.value,
          valueStyle,
          { color: theme.colors.onBackground },
        ]}
      >
        {value}
      </Text>
    </View>
  );
};

type BaseTradeCardProps = {
  symbol: string;
  leverage: number;
  side: 'LONG' | 'SHORT';
  headerRightComponent?: React.ReactNode;
  bodyComponent: React.ReactNode;
  footerComponent?: React.ReactNode;
  onPress?: () => void;
};

export const BaseTradeCard: React.FC<BaseTradeCardProps> = ({
  symbol,
  leverage,
  side,
  headerRightComponent,
  bodyComponent,
  footerComponent,
  onPress,
}) => {
  const { theme } = useTheme();
  const isLong = side === 'LONG';
  const sideText = leverage === 1 && isLong ? 'HOLD' : isLong ? 'BULL' : 'BEAR';
  return (
    <Pressable
      style={[styles.card, { backgroundColor: theme.colors.surface + 'A6' }]}
      onPress={onPress}
    >
      <Header
        symbol={symbol}
        side={sideText}
        rightComponent={headerRightComponent}
      />
      {bodyComponent}
      {footerComponent}
    </Pressable>
  );
};

const Header = ({
  symbol,
  side,
  rightComponent,
}: {
  symbol: string;
  side: 'BULL' | 'BEAR' | 'HOLD';
  rightComponent: React.ReactNode;
}) => {
  const isLong = side === 'BULL' || side === 'HOLD';
  const symbolText = symbol.replace('USDT', '');
  const { theme } = useTheme();

  return (
    <View style={[styles.headerRow, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.headerLeft}>
        <Text
          style={[styles.symbol, { color: theme.colors.onBackground }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {symbolText}
        </Text>
      </View>
      <View style={styles.headerCenter}>
        <Text
          style={[
            styles.side,
            { color: isLong ? theme.colors.tradeBuy : theme.colors.tradeSell },
          ]}
        >
          {side}
        </Text>
      </View>
      <View style={styles.headerRight}>{rightComponent}</View>
    </View>
  );
};

export const Footer = ({
  leverage,
  isOrder,
  onPressTpSl,
  onPressClose,
}: {
  leverage: number;
  isOrder: boolean;
  onPressTpSl: () => void;
  onPressClose: () => void;
}) => {
  const isSpot = leverage === 1;
  const { theme } = useTheme();
  return (
    <View style={styles.footerRow}>
      <View style={styles.leverageContainer}>
        <Text style={[styles.leverage, { color: theme.colors.onBackground }]}>
          {isSpot ? 'SPOT' : `${leverage}X`}
        </Text>
      </View>
      <Pressable style={styles.actionCenter} onPress={onPressTpSl}>
        <Text style={styles.actionText}>TP / SL</Text>
      </Pressable>
      <Pressable style={styles.actionRight} onPress={onPressClose}>
        <Text
          style={[
            styles.actionText,
            {
              backgroundColor: theme.colors.surface,
              paddingVertical: moderateScale(4),
              paddingHorizontal: moderateScale(8),
              borderRadius: moderateScale(4),
            },
          ]}
        >
          {isOrder ? 'Cancel Order' : 'Close Position'}
        </Text>
      </Pressable>
    </View>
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
  headerLeft: {
    width: '33.33%',
    alignItems: 'flex-start',
  },
  headerCenter: {
    width: '33.33%',
    alignItems: 'center',
  },
  headerRight: {
    width: '33.33%',
    alignItems: 'flex-end',
  },
  symbol: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
  },
  side: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
  },
  footerRow: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: verticalScale(10),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leverageContainer: {
    width: '33.33%',
    alignItems: 'flex-start',
  },
  leverage: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
    textAlign: 'left',
  },
  actionCenter: {
    width: '33.33%',
    alignItems: 'center',
  },
  actionRight: {
    width: '33.33%',
    alignItems: 'flex-end',
  },
  actionText: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Medium',
    color: COLORS.white,
  },
});

export const baseTradeCardStyles = StyleSheet.create({
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.textMutedDark2,
    marginVertical: verticalScale(10),
  },
  block: {
    paddingVertical: verticalScale(6),
    paddingHorizontal: verticalScale(10),
    gap: horizontalScale(6),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(2),
  },
  label: { fontSize: moderateScale(12), flex: 1 },
  value: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Medium',
  },
});
