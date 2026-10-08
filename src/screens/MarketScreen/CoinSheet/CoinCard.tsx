import { useTranslation } from 'react-i18next';
import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { PazarTicker } from '../../../providers/Price/pazarIstemcisi';
import { useLiveTicker } from '../../../hook/useLiveTicker';
import { formatNumberShort } from '../../../utils/price';
import StarIcon from '../../../assets/icons/star.svg';
import StarIconFill from '../../../assets/icons/star-fill.svg';
import { seciliParaDili, yuzdeSabit } from '../../../sk/sayi/sayi';

interface CoinCardProps {
  item: PazarTicker;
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
  const r = useRenk();
  const { t } = useTranslation();
  // Fiyat canlı (Server WS); 24 sa değişim ve hacim `/market/tickers`ten.
  const canli = useLiveTicker(item.symbol);
  const yuzde = item.priceChangePercentage24h;
  const isPositive = (yuzde ?? 0) >= 0;
  const baseSymbol = item.symbol;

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
              color={r('amber', K.secondary)}
            />
          ) : (
            <StarIcon
              width={24}
              height={24}
              color={r('soluk', K.textMutedDark)}
            />
          )}
        </Pressable>
        <View style={styles.symbolInfo}>
          <Text
            style={[styles.symbolText, { color: r('metin', K.white2) }]}
          >
            {baseSymbol + '/' + 'USDT'}
          </Text>
          <Text
            style={[styles.volumeText, { color: r('soluk', K.textMutedDark) }]}
          >
            {t('coinCard.volume', {
              value:
                item.totalVolume !== null
                  ? `$${formatNumberShort(item.totalVolume)}`
                  : '-',
            })}
          </Text>
        </View>
      </View>

      <View style={styles.rightSection}>
        <Text style={[styles.priceText, { color: r('metin', K.white2) }]}>
          {canli.formattedPrice}
        </Text>
        <Text
          style={[
            styles.pnlText,
            {
              color: isPositive
                ? r('kazanc', K.tradeBuy)
                : r('zarar', K.tradeSell),
            },
          ]}
        >
          {yuzde === null ? '-' : `${isPositive ? '+' : ''}${yuzdeSabit(yuzde, seciliParaDili())}`}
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
    fontFamily: 'Inter-Bold',
  },
  volumeText: {
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Medium',
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Bold',
  },
  pnlText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
});
