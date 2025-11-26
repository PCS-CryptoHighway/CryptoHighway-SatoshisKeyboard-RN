import React, { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import PnLTag from '../../../components/PnLTag';
import SliderControl from '../../../components/SliderControl';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import { useCoinStore } from '../../../store/coinStore';
import { useWallet } from '../../../hook/profile/profile.hook';
import { useMarketData } from '../../../hook/useMarketData';
import ActionBar from './ActionBar';
import OrderCard from './OrderCard';
import Spacer from '../../../components/Spacer';
import { verticalScale } from '../../../utils/metrics';
import MarginCard from './MarginCard';

const PERCENT_SEGMENTS = 4;

const formatCurrency = (value: number, decimals = 0) => {
  if (!Number.isFinite(value)) return '$0';
  const fixed = value.toFixed(decimals);
  return `$${fixed}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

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

  const [speed, setSpeed] = useState(1);
  const [orderType, setOrderType] = useState<'limit' | 'market'>('limit');
  const [limitPrice, setLimitPrice] = useState('');
  const walletBalance = useMemo(
    () => Number.parseFloat(wallet?.usdBalance ?? '0') || 0,
    [wallet?.usdBalance],
  );
  const [amountValue, setAmountValue] = useState(0);

  const referencePrice = useMemo(
    () => deriveMockPrice(selectedCoin),
    [selectedCoin],
  );

  const limitDisplay =
    orderType === 'limit'
      ? limitPrice
      : formatPrice(referencePrice).replace('$', '');

  const handleOrderTypeChange = (type: 'limit' | 'market') => {
    setOrderType(type);
    if (type === 'market') {
      setLimitPrice('');
    }
  };

  const amountHint = useMemo(
    () => `${amountValue.toFixed(0)} USDT`,
    [amountValue],
  );

  const percentStep = walletBalance > 0 ? walletBalance / 100 : 1;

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
        value={speed}
        step={1}
        startLabel="1x"
        endLabel="1000x"
        showHint={true}
        hintFormatter={v => `${Math.round(v)}x`}
        onChange={setSpeed}
      />
      <Spacer height={verticalScale(8)} />
      <View style={styles.cardsRow}>
        <OrderCard />
        <MarginCard />
      </View>
      <Spacer height={verticalScale(8)} />
      <ActionBar shortPress={() => {}} longPress={() => {}} />
    </View>
  );
};

export default ActionPanel;
