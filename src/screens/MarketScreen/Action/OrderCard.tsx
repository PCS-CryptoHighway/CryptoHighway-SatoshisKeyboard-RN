import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import Spacer from '../../../components/Spacer';
import { useOpenOrderStore } from '../../../store/openOrderStore';
import React, { useMemo } from 'react';
import { removeTrailingZeros } from '../../../utils/price';
import OrderInput from './OrderInput';
import { useLiveTicker } from '../../../hook/useLiveTicker';

const OrderCard = ({ symbol }: { symbol: string }) => {
  const {
    price: livePrice,
    formattedPrice: livePriceString,
    isFallback,
  } = useLiveTicker(symbol);

  const value = useOpenOrderStore(state => state.price);
  const orderType = useOpenOrderStore(state => state.type);
  const setPrice = useOpenOrderStore(state => state.setPrice);
  const setOrderType = useOpenOrderStore(state => state.setType);

  const placeholderValue = useMemo(() => {
    if (livePriceString && livePriceString.trim() !== '' && !isFallback) {
      return removeTrailingZeros(livePriceString);
    }
    if (!isFallback && Number.isFinite(livePrice) && livePrice !== null) {
      return removeTrailingZeros(String(livePrice));
    }
    return undefined;
  }, [livePrice, livePriceString, isFallback]);

  const inputValue =
    orderType === 'MARKET' ? '' : value && value.trim() !== '' ? value : '';

  return (
    <View>
      <OrderInput
        value={inputValue}
        onChange={setPrice}
        enabled={orderType === 'LIMIT'}
        placeholder={placeholderValue}
        currency="$"
      />
      <Spacer height={verticalScale(4)} />
      <View style={styles.orderWrapper}>
        <OrderItem
          orderType="LIMIT"
          onPress={() => setOrderType('LIMIT')}
          selected={orderType === 'LIMIT'}
        />
        <OrderItem
          orderType="MARKET"
          onPress={() => setOrderType('MARKET')}
          selected={orderType === 'MARKET'}
        />
      </View>
    </View>
  );
};

export default React.memo(OrderCard);

const OrderItem = ({
  orderType,
  onPress,
  selected,
}: {
  orderType: 'LIMIT' | 'MARKET';
  onPress: () => void;
  selected: boolean;
}) => {
  const r = useRenk();
  const { t } = useTranslation();
  const text =
    orderType === 'LIMIT' ? t('orderCard.limit') : t('orderCard.market');
  return (
    <Pressable
      style={[
        styles.orderButton,
        {
          backgroundColor: selected ? r('girdi', K.surfaceDark) : 'transparent',
        },
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.orderButtonText,
          {
            color: r('metin', K.white2),
            fontFamily: selected ? 'Inter-SemiBold' : 'Inter-Regular',
          },
        ]}
      >
        {text}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  orderCardContainer: {
    width: horizontalScale(140),
  },
  orderWrapper: {
    flexDirection: 'row',
    width: '100%',
  },
  orderButton: {
    flex: 1,
    height: verticalScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(2),
  },
  orderButtonText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
  },
});
