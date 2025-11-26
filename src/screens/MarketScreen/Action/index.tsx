import React, { useEffect, useMemo, useCallback } from 'react';
import { Text, View } from 'react-native';
import PnLTag from '../../../components/PnLTag';
import SliderControl from '../../../components/SliderControl';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import { useCoinStore } from '../../../store/coinStore';
import { useWallet } from '../../../hook/profile/profile.hook';
import ActionBar from './ActionBar';
import OrderCard from './OrderCard';
import Spacer from '../../../components/Spacer';
import { verticalScale } from '../../../utils/metrics';
import MarginCard from './MarginCard';
import { useOpenOrderStore } from '../../../store/openOrderStore';
import { useOpenOrder } from '../../../hook/market/market.hook';

const formatPrice = (value: number) => {
  if (!Number.isFinite(value)) return '$0.0000';
  return `$${value.toFixed(4)}`;
};

const deriveMockPrice = (symbol?: string | null) => {
  if (!symbol) return 0;
  const seed = symbol
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return (seed % 10_000) / 10000;
};

const ActionPanel = () => {
  const { theme } = useTheme();
  const selectedCoin = useCoinStore(state => state.selectedCoin);
  const { data: wallet } = useWallet();
  const leverage = useOpenOrderStore(state => state.leverage);
  const setLeverage = useOpenOrderStore(state => state.setLeverage);
  const setSymbol = useOpenOrderStore(state => state.setSymbol);
  const setSide = useOpenOrderStore(state => state.setSide);
  const orderType = useOpenOrderStore(state => state.type);
  const price = useOpenOrderStore(state => state.price);
  const setPrice = useOpenOrderStore(state => state.setPrice);
  const { submitLong, submitShort } = useOpenOrder();

  const walletBalance = useMemo(
    () => Number.parseFloat(wallet?.usdBalance ?? '0') || 0,
    [wallet?.usdBalance],
  );

  useEffect(() => {
    setSymbol(selectedCoin);
  }, [selectedCoin, setSymbol]);

  const referencePrice = useMemo(
    () => deriveMockPrice(selectedCoin),
    [selectedCoin],
  );

  useEffect(() => {
    if (orderType === 'LIMIT') {
      if (!price) {
        setPrice(referencePrice.toFixed(4));
      }
    } else if (orderType === 'MARKET' && price) {
      setPrice('');
    }
  }, [orderType, price, referencePrice, setPrice]);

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
          <PnLTag value={100} />
        </View>
        <Text style={[styles.priceText, { color: theme.colors.onSurface }]}>
          {formatPrice(referencePrice)}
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
        <OrderCard />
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

export default ActionPanel;
