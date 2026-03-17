import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Numpad from '../../../components/Numpad';
import { NumpadItemData } from '../../../components/Numpad/NumpadItem';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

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
  const isLimit = orderType === 'LIMIT';

  return (
    <View>
      <View style={styles.row}>
        <View style={styles.priceBox}>
          <Text style={styles.priceLabel}>
            {isLimit ? 'Limit Price' : 'Market Price'}
          </Text>
          <Text style={[styles.priceValue, isLimit && styles.priceValueActive]}>
            {isLimit ? limitPrice || currentPrice || '—' : currentPrice}
          </Text>
        </View>
        {isLimit && (
          <Pressable onPress={onUseMarket} style={styles.useMarketBtn}>
            <Text style={styles.useMarketLabel}>Use Market</Text>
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

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: COLORS.black20,
    borderRadius: moderateScale(16),
  },
  priceBox: {
    gap: verticalScale(4),
  },
  priceLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.white40,
  },
  priceValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(20),
    color: COLORS.white,
  },
  priceValueActive: {
    color: COLORS.cyan,
  },
  useMarketBtn: {
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.cyan10,
    borderWidth: 1,
    borderColor: COLORS.cyan20,
  },
  useMarketLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: COLORS.cyan,
  },
  numpadWrapper: {
    marginTop: verticalScale(8),
  },
});
