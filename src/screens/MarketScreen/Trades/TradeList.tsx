import React from 'react';
import { FlatList, View } from 'react-native';
import TradeCard from './TradeCard';
import { verticalScale } from '../../../utils/metrics';

type TradeListProps = {
  filter: string;
};

const TradeList: React.FC<TradeListProps> = ({ filter }) => {
  const data = [
    {
      id: '1',
      variant: 'POSITION' as const,
      symbol: 'BTC / USDT',
      leverage: 1,
      side: 'LONG' as const,
      size: '$100',
      marginUsd: '$100',
      entryPrice: '$100',
      currentPrice: '$100',
      pnlUsd: '$100',
      pnlPercent: 100,
      liqPrice: '$100',
    },
    {
      id: '2',
      variant: 'POSITION' as const,
      symbol: 'BTC / USDT',
      leverage: 1,
      side: 'LONG' as const,
      size: '$100',
      marginUsd: '$100',
      entryPrice: '$100',
      currentPrice: '$100',
      pnlUsd: '$100',
      pnlPercent: 100,
      liqPrice: '$100',
    },
    {
      id: '3',
      variant: 'POSITION' as const,
      symbol: 'BTC / USDT',
      leverage: 1,
      side: 'LONG' as const,
      size: '$100',
      marginUsd: '$100',
      entryPrice: '$100',
      currentPrice: '$100',
      pnlUsd: '$100',
      pnlPercent: 100,
      liqPrice: '$100',
    },
    {
      id: '4',
      variant: 'POSITION' as const,
      symbol: 'BTC / USDT',
      leverage: 1,
      side: 'LONG' as const,
      size: '$100',
      marginUsd: '$100',
      entryPrice: '$100',
      currentPrice: '$100',
      pnlUsd: '$100',
      pnlPercent: 100,
      liqPrice: '$100',
    },
  ];

  return (
    <FlatList
      data={data}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <TradeCard
          id={item.id}
          variant={item.variant}
          symbol={item.symbol}
          leverage={item.leverage}
          side={item.side}
          size={item.size}
          marginUsd={item.marginUsd}
          entryPrice={item.entryPrice}
          currentPrice={item.currentPrice}
          pnlUsd={item.pnlUsd}
          pnlPercent={item.pnlPercent}
          liqPrice={item.liqPrice}
        />
      )}
      ItemSeparatorComponent={() => (
        <View style={{ height: verticalScale(8) }} />
      )}
      scrollEnabled={false}
      showsVerticalScrollIndicator={false}
    />
  );
};

export default TradeList;
