import React, { useEffect, useMemo, useCallback, memo } from 'react';
import { Text, View } from 'react-native';
import PnLTag from '../../../components/PnLTag';
import SliderControl from '../../../components/SliderControl';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import { useCoinStore } from '../../../store/coinStore';
import ActionBar from './ActionBar';
import OrderCard from './OrderCard';
import Spacer from '../../../components/Spacer';
import { verticalScale } from '../../../utils/metrics';
import MarginCard from './MarginCard';
import { useOpenOrderStore } from '../../../store/openOrderStore';
import { useOpenOrder } from '../../../hook/market/market.hook';
import { useLiveTicker } from '../../../hook/useLiveTicker';

import { removeTrailingZeros } from '../../../utils/price';

const formatPrice = (
  priceString: string | undefined,
  isFallback: boolean,
) => {
  if (isFallback || !priceString || priceString.trim() === '') return '-';
  // Binance'den gelen orijinal string formatını kullan, gereksiz sıfırları temizle
  const cleaned = removeTrailingZeros(priceString);
  return `$${cleaned}`;
};

const ActionPanel = () => {
  const { theme } = useTheme();
  const selectedCoin = useCoinStore(state => state.selectedCoin);
  const leverage = useOpenOrderStore(state => state.leverage);
  const setLeverage = useOpenOrderStore(state => state.setLeverage);
  const setSymbol = useOpenOrderStore(state => state.setSymbol);
  const setSide = useOpenOrderStore(state => state.setSide);
  const orderType = useOpenOrderStore(state => state.type);
  const price = useOpenOrderStore(state => state.price);
  const setPrice = useOpenOrderStore(state => state.setPrice);
  const { submitLong, submitShort } = useOpenOrder();

  useEffect(() => {
    setSymbol(selectedCoin);
  }, [selectedCoin, setSymbol]);

  const liveTicker = useLiveTicker(selectedCoin);
  const livePrice = liveTicker.price;
  const priceDisplay = useMemo(
    () => formatPrice(liveTicker.priceString, liveTicker.isFallback),
    [liveTicker.priceString, liveTicker.isFallback],
  );

  useEffect(() => {
    if (orderType === 'MARKET' && price) {
      setPrice('');
    }
  }, [orderType, price, setPrice]);

  const handleShort = useCallback(() => {
    setSide('SHORT');
    submitShort();
  }, [setSide, submitShort]);

  const handleLong = useCallback(() => {
    setSide('LONG');
    submitLong();
  }, [setSide, submitLong]);

  const isLimitPriceMissing = orderType === 'LIMIT' && !price;

  return (
    <View style={[styles.container]}>
      <View style={styles.headerRow}>
        <View style={styles.coinColumn}>
          <Text style={[styles.coinSymbol, { color: theme.colors.onSurface }]}>
            {selectedCoin ?? '-'}
          </Text>
          <PnLTag
            value={
              Number.isFinite(liveTicker.changePercent)
                ? liveTicker.changePercent
                : 0
            }
          />
        </View>
        <Text style={[styles.priceText, { color: theme.colors.onSurface }]}>
          {priceDisplay}
        </Text>
      </View>
      <Spacer height={verticalScale(8)} />
      <SliderControl
        min={1}
        max={1000}
        value={leverage}
        step={1}
        startLabel="1x"
        endLabel="1000x"
        showHint={true}
        hintFormatter={v => `${Math.round(v)}x`}
        onChange={setLeverage}
      />
      <Spacer height={verticalScale(8)} />
      <View style={styles.cardsRow}>
        <OrderCard
          livePrice={livePrice}
          livePriceString={liveTicker.priceString}
          livePriceDisplay={priceDisplay}
          isFallback={liveTicker.isFallback}
        />
        <MarginCard />
      </View>
      <Spacer height={verticalScale(8)} />
      <ActionBar
        shortPress={handleShort}
        longPress={handleLong}
        disabled={isLimitPriceMissing}
      />
    </View>
  );
};

export default memo(ActionPanel);
