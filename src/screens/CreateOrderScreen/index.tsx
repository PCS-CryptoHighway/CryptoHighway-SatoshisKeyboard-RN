import { useTranslation } from 'react-i18next';
import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Icon } from '../../components/Icon';
import CoinIcon from '../../components/CoinIcon';
import SideToggle from './components/SideToggle';
import OrderTypeToggle from './components/OrderTypeToggle';
import PriceSection from './components/PriceSection';
import LeverageSection from './components/LeverageSection';
import MarginSection from './components/MarginSection';
import OrderSummaryRow from './components/OrderSummaryRow';
import { useCreateOrder } from './hooks/useCreateOrder';
import { useDokunmaPayi } from '../../hook/useDokunmaPayi';
import { useOpenOrderStore } from '../../store/openOrderStore';
import { MainStackParamList } from '../../navigations/types';
import { ekranStili, useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

type CreateOrderRouteProp = RouteProp<MainStackParamList, 'CreateOrderScreen'>;

const CreateOrderScreen = () => {
  const r = useRenk();
  const styles = useStyles();
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const { params } = useRoute<CreateOrderRouteProp>();
  const { symbol, initialSide } = params;

  const {
    side,
    setSide,
    orderType,
    setType,
    leverage,
    setLeverage,
    marginUsd,
    marginSliderValue,
    handleMarginSlider,
    price,
    handleNumpadPress,
    stats,
    formattedCurrentPrice,
    formattedLiqPrice,
    walletBalanceMetni,
    isSubmitting,
    isLimitPriceMissing,
    handleSubmit,
    goBack,
  } = useCreateOrder(symbol, initialSide);
  const geriPayi = useDokunmaPayi(); // X94b: 20 dp ok → 44 dp alan

  const handleUseMarket = useCallback(() => {
    if (stats.currentPrice > 0) {
      handleNumpadPress('CLEAR');
      // Pre-fill with current price digits
      stats.currentPrice
        .toString()
        .split('')
        .forEach(ch => handleNumpadPress(ch));
    }
  }, [stats.currentPrice, handleNumpadPress]);

  const isLong = side === 'LONG';
  const submitBg = isLong ? r('kazanc', K.tradeBuy) : r('zarar', K.tradeSell);
  const baseAsset = /USDT|USDC|BUSD$/i.test(symbol)
    ? symbol.replace(/USDT|USDC|BUSD$/i, '')
    : symbol.toUpperCase();

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={goBack} style={geriPayi.ustte} testID="emir-olustur-geri" accessibilityRole="button" onLayout={geriPayi.onLayout} hitSlop={geriPayi.hitSlop ?? 8}>
          <Icon
            name="arrow-left"
            height={20}
            width={20}
            color={r('metin', K.white)}
          />
        </Pressable>
        <CoinIcon symbol={symbol} size={22} />
        <Text style={styles.headerTitle}>{baseAsset} / USDT</Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottom + verticalScale(24) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Side toggle */}
        <SideToggle side={side} onSelect={setSide} />

        {/* Order type */}
        <OrderTypeToggle value={orderType} onSelect={setType} />

        {/* Price */}
        <PriceSection
          orderType={orderType}
          currentPrice={formattedCurrentPrice}
          limitPrice={price}
          onUseMarket={handleUseMarket}
          onNumpadPress={handleNumpadPress}
        />

        {/* Leverage */}
        <LeverageSection leverage={leverage} onChange={setLeverage} />

        {/* Margin */}
        <MarginSection
          marginUsd={marginUsd}
          sliderValue={marginSliderValue}
          walletBalance={walletBalanceMetni}
          onMarginChange={useOpenOrderStore.getState().setMarginUsd}
          onSliderChange={handleMarginSlider}
        />

        {/* Summary */}
        <OrderSummaryRow
          symbol={symbol}
          marginUsd={marginUsd}
          leverage={leverage}
          orderType={orderType}
          limitPrice={price}
          currentPrice={stats.currentPrice}
          estLiqPrice={formattedLiqPrice}
        />
      </ScrollView>

      {/* Submit */}
      <View
        style={[styles.footer, { paddingBottom: bottom + verticalScale(8) }]}
      >
        <Pressable
          style={[styles.submitButton, { backgroundColor: submitBg }]}
          onPress={handleSubmit}
          disabled={isSubmitting || isLimitPriceMissing}
        >
          {isSubmitting ? (
            <ActivityIndicator color={r('metin', K.white)} />
          ) : (
            <Text style={styles.submitLabel}>
              {isLong ? t('createOrder.openLong') : t('createOrder.openShort')}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
};

export default CreateOrderScreen;

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    backgroundColor: r('zemin', K.black2),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
    paddingHorizontal: horizontalScale(16),
    height: verticalScale(52),
  },
  headerTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: r('metin', K.white),
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    gap: verticalScale(12),
  },
  footer: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(12),
    borderTopWidth: 1,
    borderTopColor: r('cizgi', K.white10),
  },
  submitButton: {
    height: verticalScale(52),
    borderRadius: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: r('metin', K.white),
  },
}));
