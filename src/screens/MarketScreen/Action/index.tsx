import React, { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import PnLTag from '../../../components/PnLTag';
import SliderControl from '../../../components/SliderControl';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import { useCoinStore } from '../../../store/coinStore';
import { useWallet } from '../../../hook/profile/profile.hook';
import { useMarketData } from '../../../hook/useMarketData';

const MIN_LEVERAGE = 1;
const MAX_LEVERAGE = 1000;
const LEVERAGE_SEGMENTS = 4;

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

      <View style={styles.section}>
        <SliderControl
          min={1}
          max={1000}
          value={speed}
          step={1}
          segments={4}
          startLabel="1x"
          endLabel="1000x"
          hintFormatter={v => `${Math.round(v)}x`}
          onChange={setSpeed}
        />
      </View>

      <View style={styles.cardsRow}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surfaceVariant,
            },
          ]}
        >
          <Text style={[styles.cardLabel, { color: theme.colors.text.muted2 }]}>
            Order value
          </Text>
          <TextInput
            style={[
              styles.cardInput,
              {
                color: theme.colors.onSurface,
              },
            ]}
            value={limitDisplay}
            onChangeText={text => setLimitPrice(text)}
            placeholder="0.00"
            placeholderTextColor={theme.colors.text.muted}
            keyboardType="numeric"
            editable={orderType === 'limit'}
          />
          <View style={styles.segmented}>
            {(['limit', 'market'] as const).map(type => {
              const isActive = orderType === type;
              return (
                <Pressable
                  key={type}
                  style={[
                    styles.segmentButton,
                    {
                      backgroundColor: isActive
                        ? theme.colors.secondary
                        : 'transparent',
                      borderColor: isActive
                        ? theme.colors.secondary
                        : theme.colors.surface,
                    },
                  ]}
                  onPress={() => handleOrderTypeChange(type)}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      {
                        color: isActive
                          ? theme.colors.onPrimary
                          : theme.colors.text.muted2,
                      },
                    ]}
                  >
                    {type === 'limit' ? 'Limit' : 'Market'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surfaceVariant,
            },
          ]}
        >
          <Text style={[styles.cardLabel, { color: theme.colors.text.muted2 }]}>
            Amount
          </Text>
          <Text style={[styles.amountValue, { color: theme.colors.onSurface }]}>
            {`${amountValue.toFixed(0)} USDT`}
          </Text>
          <Text
            style={[styles.balanceText, { color: theme.colors.text.muted }]}
          >
            Balance: {formatCurrency(walletBalance, 2)}
          </Text>
          <SliderControl
            min={0}
            max={walletBalance}
            value={amountValue}
            step={percentStep}
            segments={PERCENT_SEGMENTS}
            hintFormatter={() => amountHint}
            startLabel="0%"
            endLabel="100%"
            fillColor={theme.colors.secondary}
            disabled={walletBalance <= 0}
            onChange={setAmountValue}
          />
        </View>
      </View>
    </View>
  );
};

export default ActionPanel;
