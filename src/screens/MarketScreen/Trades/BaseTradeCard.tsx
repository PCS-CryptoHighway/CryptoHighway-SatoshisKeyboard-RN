import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

export const InfoRow = ({
  label,
  value,
  valueStyle,
}: {
  label: string;
  value?: string | null;
  valueStyle?: any;
}) => {
  const r = useRenk();
  const baseTradeCardStyles = useBaseTradeCardStyles();
  if (!value) return null;
  return (
    <View style={baseTradeCardStyles.row}>
      <Text
        style={[baseTradeCardStyles.label, { color: r('metin', K.white2) }]}
      >
        {label}
      </Text>
      <Text
        style={[
          baseTradeCardStyles.value,
          valueStyle,
          { color: r('metin', K.white2) },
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
  const r = useRenk();
  const styles = useStyles();
  const isLong = side === 'LONG';
  const sideText = leverage === 1 && isLong ? 'HOLD' : isLong ? 'BULL' : 'BEAR';
  return (
    <Pressable
      style={[
        styles.card,
        { backgroundColor: r('kart', K.surfaceDark + 'A6', 0.65) },
      ]}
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
  const r = useRenk();
  const styles = useStyles();

  return (
    <View
      style={[styles.headerRow, { backgroundColor: r('kart', K.surfaceDark) }]}
    >
      <View style={styles.headerLeft}>
        <Text
          style={[styles.symbol, { color: r('metin', K.white2) }]}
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
            {
              color: isLong ? r('kazanc', K.tradeBuy) : r('zarar', K.tradeSell),
            },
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
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  return (
    <View style={styles.footerRow}>
      <View style={styles.leverageContainer}>
        <Text style={[styles.leverage, { color: r('metin', K.white2) }]}>
          {isSpot ? 'SPOT' : `${leverage}x`}
        </Text>
      </View>
      {/* Bekleyen emre TP/SL sunucuda yok (A-1: `editOrderHandler` gövdeyi
          okumuyor) — çalışmayan tuş çizilmez (D7); yer tutulur, hiza oynamaz. */}
      {isOrder ? (
        <View style={styles.actionCenter} />
      ) : (
        <Pressable style={styles.actionCenter} onPress={onPressTpSl}>
          <Text style={styles.actionText}>TP / SL</Text>
        </Pressable>
      )}
      <Pressable style={styles.actionRight} onPress={onPressClose}>
        <Text
          style={[
            styles.actionText,
            {
              backgroundColor: r('girdi', K.surfaceDark),
              paddingVertical: moderateScale(4),
              paddingHorizontal: moderateScale(8),
              borderRadius: moderateScale(4),
            },
          ]}
        >
          {isOrder
            ? t('tradeCards.cancelOrder')
            : t('tradeCards.closePosition')}
        </Text>
      </Pressable>
    </View>
  );
};

const useStyles = ekranStili(r => ({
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
    fontFamily: 'Inter-Bold',
  },
  side: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Bold',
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
    fontFamily: 'Inter-Bold',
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
    fontFamily: 'Inter-Medium',
    color: r('metin', K.white),
  },
}));

export const useBaseTradeCardStyles = ekranStili(r => ({
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: r('cizgi', K.textMutedDark2),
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
    fontFamily: 'Inter-Medium',
  },
}));
