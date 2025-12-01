import { Pressable, StyleSheet, Text, View } from 'react-native';
import OrderInput, { formatOrderInputNumber } from './OrderInput';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import Spacer from '../../../components/Spacer';
import { useOpenOrderStore } from '../../../store/openOrderStore';
import React, { useMemo } from 'react';
import { removeTrailingZeros } from '../../../utils/price';

type OrderCardProps = {
  livePrice: number | null;
  livePriceString?: string; // Orijinal Binance string formatı
  livePriceDisplay: string;
  isFallback: boolean;
};

const OrderCard = ({
  livePrice,
  livePriceString,
  livePriceDisplay,
  isFallback,
}: OrderCardProps) => {
  const value = useOpenOrderStore(state => state.price);
  const orderType = useOpenOrderStore(state => state.type);
  const setPrice = useOpenOrderStore(state => state.setPrice);
  const setOrderType = useOpenOrderStore(state => state.setType);

  const placeholderValue = useMemo(() => {
    // Öncelikle livePriceString'i kontrol et (Binance'den gelen orijinal format)
    if (livePriceString && livePriceString.trim() !== '' && !isFallback) {
      // Gereksiz sıfırları temizle
      return removeTrailingZeros(livePriceString);
    }

    // Eğer livePriceString yoksa ama livePrice geçerliyse, onu kullan
    if (!isFallback && Number.isFinite(livePrice) && livePrice !== null) {
      const fallbackValue = String(livePrice);
      // Gereksiz sıfırları temizle
      return removeTrailingZeros(fallbackValue);
    }

    return undefined;
  }, [livePrice, livePriceString, isFallback]);

  // Placeholder'ın gösterilmesi için value kesinlikle boş string olmalı
  const inputValue = orderType === 'MARKET' 
    ? '' 
    : (value && value.trim() !== '' ? value : '');

  return (
    <View>
      <OrderInput
        value={inputValue}
        onChange={setPrice}
        enabled={orderType === 'LIMIT'}
        left={true}
        currency="$"
        placeholder={placeholderValue}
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
  const { theme } = useTheme();
  const { t } = useTranslation();
  const text =
    orderType === 'LIMIT' ? t('orderCard.limit') : t('orderCard.market');
  return (
    <Pressable
      style={[
        styles.orderButton,
        {
          backgroundColor: selected ? theme.colors.surface : 'transparent',
        },
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.orderButtonText,
          {
            color: theme.colors.onBackground,
            fontFamily: selected ? 'DMSans-SemiBold' : 'DMSans-Regular',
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
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(10),
  },
});
