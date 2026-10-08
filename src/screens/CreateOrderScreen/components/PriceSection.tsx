import { useTranslation } from 'react-i18next';
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import Numpad from '../../../components/Numpad';
import { NumpadItemData } from '../../../components/Numpad/NumpadItem';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const PRICE_NUMPAD_LAYOUT: NumpadItemData[][] = [
  [
    { value: '1', type: 'number' },
    { value: '2', type: 'number' },
    { value: '3', type: 'number' },
  ],
  [
    { value: '4', type: 'number' },
    { value: '5', type: 'number' },
    { value: '6', type: 'number' },
  ],
  [
    { value: '7', type: 'number' },
    { value: '8', type: 'number' },
    { value: '9', type: 'number' },
  ],
  [
    { value: '.', type: 'number' },
    { value: '0', type: 'number' },
    { value: 'BACKSPACE', type: 'icon' },
  ],
];

type PriceSectionProps = {
  orderType: 'MARKET' | 'LIMIT';
  currentPrice: string;
  limitPrice: string;
  onUseMarket: () => void;
  onNumpadPress: (value: string) => void;
};

const PriceSection = ({
  orderType,
  currentPrice,
  limitPrice,
  onUseMarket,
  onNumpadPress,
}: PriceSectionProps) => {
  const styles = useStyles();
  const { t } = useTranslation();
  const isLimit = orderType === 'LIMIT';

  return (
    <View>
      <View style={styles.row}>
        <View style={styles.priceBox}>
          <Text style={styles.priceLabel}>
            {isLimit ? t('tradeCards.limitPrice') : t('createOrder.marketPrice')}
          </Text>
          <Text style={[styles.priceValue, isLimit && styles.priceValueActive]}>
            {isLimit ? limitPrice || currentPrice || '—' : currentPrice}
          </Text>
        </View>
        {isLimit && (
          <Pressable onPress={onUseMarket} style={styles.useMarketBtn}>
            <Text style={styles.useMarketLabel}>{t('limitOrder.useMarket')}</Text>
          </Pressable>
        )}
      </View>

      {isLimit && (
        <View style={styles.numpadWrapper}>
          <Numpad layout={PRICE_NUMPAD_LAYOUT} onPress={onNumpadPress} />
        </View>
      )}
    </View>
  );
};

export default React.memo(PriceSection);

const useStyles = ekranStili(r => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: r('kart', K.black20),
    borderRadius: moderateScale(16),
  },
  priceBox: {
    gap: verticalScale(4),
  },
  priceLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('solukIkincil', K.white40),
  },
  priceValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(20),
    color: r('metin', K.white),
  },
  priceValueActive: {
    color: r('vurgu', K.cyan),
  },
  useMarketBtn: {
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(8),
    backgroundColor: r('vurgu', K.cyan10, 0.1),
    borderWidth: 1,
    borderColor: r('vurgu', K.cyan20, 0.2),
  },
  useMarketLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: r('vurgu', K.cyan),
  },
  numpadWrapper: {
    marginTop: verticalScale(8),
  },
}));
