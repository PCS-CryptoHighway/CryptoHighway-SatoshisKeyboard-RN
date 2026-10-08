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
import { kurEtiketi } from '../../../../../sk/para/kurAdi';
import { yumusakParaMi } from '../../../../../sk/para/yumusakPara';
import { p1xKisa, p1xMetni } from '../../../../../sk/para/sanalDolar';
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

  // Yumuşak para çifti: fiyat P1X defteri → sanal $ (÷100, seçili dil).
  if (yumusakParaMi(quoteAsset)) return p1xMetni(price, seciliParaDili());
  const numeric = parseFloat(price);

  return `${numeric.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}G`;
};

// Hacim kota cinsinden toplamdır: yumuşak parada P1X → sanal $.
const formatVolume = (volume: string, quoteAsset: string): string => {
  if (yumusakParaMi(quoteAsset)) return p1xKisa(volume || '0', seciliParaDili());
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
    kurEtiketi(item.quoteAsset, item.quoteItemName || 'ITEM');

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
            {t('terminalPro.volumeLabel', { value: formatVolume(item.volume24h, item.quoteAsset) })}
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
