import { View } from 'react-native';
import { baseTradeCardStyles, InfoRow } from './BaseTradeCard';

type OrderBodyProps = {
  size: string;
  marginUsd: string;
  entryPrice: string;
  currentPrice: string;
  takeProfitPrice?: string;
  stopLossPrice?: string;
};

export const OrderBody: React.FC<OrderBodyProps> = ({
  size,
  marginUsd,
  entryPrice,
  currentPrice,
  takeProfitPrice,
  stopLossPrice,
}) => {
  return (
    <View>
      <OrderUpperBody size={size} marginUsd={marginUsd} />
      <View style={baseTradeCardStyles.divider} />
      <OrderLowerBody
        entryPrice={entryPrice}
        currentPrice={currentPrice}
        takeProfitPrice={takeProfitPrice}
        stopLossPrice={stopLossPrice}
      />
    </View>
  );
};

type OrderUpperBodyProps = {
  size: string;
  marginUsd: string;
};

export const OrderUpperBody: React.FC<OrderUpperBodyProps> = ({
  size,
  marginUsd,
}) => {
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label="Size" value={size} />
      <InfoRow label="Net Value" value={marginUsd} />
    </View>
  );
};

type OrderLowerBodyProps = {
  entryPrice: string;
  currentPrice: string;
  takeProfitPrice?: string;
  stopLossPrice?: string;
};

export const OrderLowerBody: React.FC<OrderLowerBodyProps> = ({
  entryPrice,
  currentPrice,
  takeProfitPrice,
  stopLossPrice,
}) => {
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label="Limit Price" value={entryPrice} />
      <InfoRow label="Current Price" value={currentPrice} />
      {takeProfitPrice && <InfoRow label="TP Price" value={takeProfitPrice} />}
      {stopLossPrice && <InfoRow label="SL Price" value={stopLossPrice} />}
    </View>
  );
};
