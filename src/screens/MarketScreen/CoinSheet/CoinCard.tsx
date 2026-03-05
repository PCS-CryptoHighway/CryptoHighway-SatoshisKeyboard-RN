import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { BinanceTickerMetadata } from '../../../services/binance/binance.types';
import StarIcon from '../../../assets/icons/star.svg';
import StarIconFill from '../../../assets/icons/star-fill.svg';

interface CoinCardProps {
  item: BinanceTickerMetadata;
  isFavorite: boolean;
  onToggleFavorite: (symbol: string) => void;
  onPress?: () => void;
}

export const CoinCard: React.FC<CoinCardProps> = ({
  item,
  isFavorite,
  onToggleFavorite,
  onPress,
}) => {
  const { theme } = useTheme();
  const isPositive = parseFloat(item.priceChangePercent) >= 0;
  const baseSymbol = item.symbol.replace('USDT', '');

  return (
    <Pressable style={styles.container} onPress={onPress}>
      <View style={styles.leftSection}>
        <Pressable
          onPress={() => onToggleFavorite(baseSymbol)}
          style={styles.starButton}
          hitSlop={10}
        >
          {isFavorite ? (
            <StarIconFill
              width={24}
              height={24}
              color={theme.colors.secondary}
            />
          ) : (
            <StarIcon width={24} height={24} color={theme.colors.text.muted} />
          )}
        </Pressable>
        <View style={styles.symbolInfo}>
          <Text
            style={[styles.symbolText, { color: theme.colors.onBackground }]}
          >
            {baseSymbol + '/' + 'USDT'}
          </Text>
          <Text style={[styles.volumeText, { color: theme.colors.text.muted }]}>
            Vol: {parseFloat(item.quoteVolume).toLocaleString()}
          </Text>
        </View>
      </View>

      <View style={styles.rightSection}>
        <Text style={[styles.priceText, { color: theme.colors.onBackground }]}>
          {parseFloat(item.lastPrice).toString()}
        </Text>
        <Text
          style={[
            styles.pnlText,
            {
              color: isPositive
                ? theme.colors.tradeBuy
                : theme.colors.tradeSell,
            },
          ]}
        >
          {isPositive ? '+' : ''}
          {parseFloat(item.priceChangePercent).toFixed(2)}%
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    height: verticalScale(38),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(4),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  starButton: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  symbolInfo: {
    flexDirection: 'column',
  },
  symbolText: {
    fontSize: moderateScale(13),
    fontFamily: 'DMSans-Bold',
  },
  volumeText: {
    fontSize: moderateScale(10),
    fontFamily: 'DMSans-Medium',
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: moderateScale(13),
    fontFamily: 'DMSans-Bold',
  },
  pnlText: {
    fontSize: moderateScale(11),
    fontFamily: 'DMSans-Medium',
  },
});
