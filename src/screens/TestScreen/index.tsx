import { View } from 'react-native';
import React from 'react';
import { COLORS } from '../../theme/colors';
import { TradeCard } from '../../components/TradeCard';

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
      <TradeCard
        variant="POSITION"
        positionId="123"
        liqudationPrice="100"
        pnlSnapshot="100"
        size="100"
        netValue="1000"
        entryPrice="100"
        symbol="BTC"
        leverage={10}
        side="LONG"
        source={'SIGNAL'}
      />
    </View>
  );
};

export default TestScreen;
