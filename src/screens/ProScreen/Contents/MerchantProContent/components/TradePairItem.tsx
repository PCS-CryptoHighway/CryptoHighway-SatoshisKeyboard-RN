import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ITradePair } from '../../../../../services/marketplace/marketplace.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import { sanalKurEtiketi } from '../../../../../sk/para/kurAdi';
import { seciliParaDili, yuzdeSabit } from '../../../../../sk/sayi/sayi';

type TradePairItemProps = {
  item: ITradePair;
  onPress: (pair: ITradePair) => void;
  textColor: string;
  mutedColor: string;
  upColor: string;
  downColor: string;
};

const formatPrice = (price: string | null, quoteAsset: string): string => {
  if (!price) return '-';

  const numeric = parseFloat(price);
  if (quoteAsset === 'USD') {
    return `$${numeric.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  return `${numeric.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}G`;
};

const formatVolume = (volume: string): string => {
  const numeric = parseFloat(volume);
  if (numeric >= 1_000_000) return `${(numeric / 1_000_000).toFixed(1)}M`;
  if (numeric >= 1_000) return `${(numeric / 1_000).toFixed(1)}K`;
  return numeric.toLocaleString();
};

const TradePairItem = ({
  item,
  onPress,
  textColor,
  mutedColor,
  upColor,
  downColor,
}: TradePairItemProps) => {
  const { t } = useTranslation();
  const styles = useStyles();
  const priceChange = parseFloat(item.priceChange24h);
  const positive = priceChange >= 0;
  const quoteLabel =
    item.quoteAsset === 'USD' ? sanalKurEtiketi() : item.quoteItemName || 'ITEM';

  return (
    <Pressable style={styles.pairContainer} onPress={() => onPress(item)}>
      <View style={styles.leftSection}>
        {item.baseItemImageUrl ? (
          <Image
            source={{ uri: item.baseItemImageUrl }}
            style={styles.pairIcon}
          />
        ) : (
          <View style={[styles.pairIcon, styles.pairIconPlaceholder]} />
        )}
        <View style={styles.symbolInfo}>
          <Text style={[styles.symbolText, { color: textColor }]}>
            {item.baseItemName}/{quoteLabel}
          </Text>
          <Text style={[styles.volumeText, { color: mutedColor }]}>
            {t('terminalPro.volumeLabel', { value: formatVolume(item.volume24h) })}
          </Text>
        </View>
      </View>

      <View style={styles.rightSection}>
        <Text style={[styles.priceText, { color: textColor }]}>
          {formatPrice(item.lastPrice, item.quoteAsset)}
        </Text>
        <Text
          style={[styles.pnlText, { color: positive ? upColor : downColor }]}
        >
          {positive ? '+' : ''}
          {yuzdeSabit(priceChange, seciliParaDili())}
        </Text>
      </View>
    </Pressable>
  );
};

export default React.memo(TradePairItem);

const useStyles = ekranStili(r => ({
  pairContainer: {
    height: verticalScale(40),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(16),
  },
  pairIcon: {
    width: verticalScale(40),
    height: verticalScale(40),
    borderRadius: 100,
  },
  pairIconPlaceholder: {
    backgroundColor: r('girdi', K.h2A2A3A),
  },
  symbolInfo: {
    flexDirection: 'column',
  },
  symbolText: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Medium',
  },
  volumeText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Medium',
  },
  pnlText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
}));
