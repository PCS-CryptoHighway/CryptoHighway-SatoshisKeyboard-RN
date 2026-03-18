import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import CoinIcon from '../../../../../components/CoinIcon';
import { Icon } from '../../../../../components/Icon';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';

type CardHeaderProps = {
  symbol: string;
  leverage: number;
  side: 'LONG' | 'SHORT';
  mode?: 'futures' | 'spot';
  timestamp?: string;
  timestampFormat?: 'time' | 'datetime';
  onShare?: () => void;
};

const CardHeader = ({
  symbol,
  leverage,
  side,
  mode = 'futures',
  timestamp,
  timestampFormat = 'time',
  onShare,
}: CardHeaderProps) => {
  const { i18n } = useTranslation();
  const isSpot = mode === 'spot';
  const isLong = side === 'LONG';
  const sideColor = isSpot
    ? COLORS.white40
    : isLong
      ? COLORS.pnlGreen
      : COLORS.tradeSell;
  const sideBg = isSpot
    ? COLORS.white5
    : isLong
      ? COLORS.pnlGreenBg
      : COLORS.error10;

  const formattedTime = timestamp
    ? timestampFormat === 'datetime'
      ? new Date(timestamp).toLocaleString(i18n.language, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      : new Date(timestamp).toLocaleTimeString(i18n.language, {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
    : undefined;

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <CoinIcon symbol={symbol} size={20} />
        <Text style={styles.symbol}>{symbol.replace('USDT', '')}</Text>
        <View style={[styles.badge, { backgroundColor: sideBg }]}>
          <Text style={[styles.badgeText, { color: sideColor }]}>
            {isSpot ? 'SPOT Hold' : `${leverage}x ${side === 'LONG' ? 'Long' : 'Short'}`}
          </Text>
        </View>
      </View>
      <View style={styles.right}>
        {formattedTime && <Text style={styles.time}>{formattedTime}</Text>}
        {onShare && (
          <Pressable onPress={onShare} hitSlop={8}>
            <Icon name="share" size={16} color={COLORS.white40} />
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default React.memo(CardHeader);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  symbol: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.white,
  },
  badge: {
    paddingHorizontal: horizontalScale(8),
    paddingVertical: 3,
    borderRadius: moderateScale(6),
  },
  badgeText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
  time: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: COLORS.white40,
  },
});
