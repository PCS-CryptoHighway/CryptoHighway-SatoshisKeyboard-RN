import { View, Text } from 'react-native';
import React from 'react';
import PositionCard from '../../components/TradeCard/PositionCard';
import { COLORS } from '../../theme/colors';
import OrderCard from '../../components/TradeCard/OrderCard';
import TradeCard from '../../components/TradeCard/TradeCard';

const TestScreen = () => {
  return (
    <View
      style={{
        flex: 1,
        padding: 16,
        gap: 16,
        backgroundColor: COLORS.black,
      }}
    >
      <PositionCard
        positionId="123"
        symbol="BTC"
        leverage={10}
        side="LONG"
        size="100"
        netValue="1000"
        entryPrice="100"
        liqudationPrice="100"
        pnlSnapshot="100"
      />
      <OrderCard
        orderId="123"
        symbol="BTC"
        leverage={10}
        side="LONG"
        size="100"
        netValue="1000"
        limit="100"
        estimatedLiqPrice="100"
      />
      <PositionCard
        positionId="123"
        symbol="BTC"
        leverage={1}
        side="LONG"
        size="100"
        netValue="100"
        entryPrice="100"
        liqudationPrice="100"
        pnlSnapshot="100"
      />
      <TradeCard
        symbol="BTC"
        leverage={10}
        side="LONG"
        size="100"
        netValue="1000"
        entryPrice="100"
        closePrice="200"
        closedAt="2025-01-01"
        closeReason="TAKE_PROFIT"
        realizedPnl="1000"
      />
    </View>
  );
};

export default TestScreen;
