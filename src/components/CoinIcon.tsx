import React, { useState } from 'react';
import { Image, View, StyleSheet } from 'react-native';
import { moderateScale } from '../utils/metrics';
import { COLORS } from '../theme/colors';

type CoinIconProps = {
  symbol: string;
  size?: number;
};

const getBaseAsset = (symbol: string): string => {
  const quoteAssets = ['USDT', 'USDC', 'BUSD', 'BTC', 'ETH', 'BNB'];
  const upper = symbol.toUpperCase();
  for (const quote of quoteAssets) {
    if (upper.endsWith(quote) && upper.length > quote.length) {
      return upper.slice(0, upper.length - quote.length).toLowerCase();
    }
  }
  return upper.toLowerCase();
};

const CoinIcon = ({ symbol, size = 20 }: CoinIconProps) => {
  const [hasError, setHasError] = useState(false);
  const base = getBaseAsset(symbol);
  const uri = `https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/32/color/${base}.png`;
  const scaled = moderateScale(size);

  if (hasError) {
    return (
      <View
        style={[
          styles.fallback,
          { width: scaled, height: scaled, borderRadius: scaled / 2 },
        ]}
      />
    );
  }

  return (
    <Image
      source={{ uri }}
      style={{ width: scaled, height: scaled, borderRadius: scaled / 2 }}
      onError={() => setHasError(true)}
      resizeMode="contain"
    />
  );
};

export default React.memo(CoinIcon);

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: COLORS.textMutedDark5,
  },
});
