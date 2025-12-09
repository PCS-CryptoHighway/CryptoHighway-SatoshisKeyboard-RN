import { View } from 'react-native';
import { InfoRow, baseTradeCardStyles } from './BaseTradeCard';

type PositionBodyProps = {
  size: string;
  marginUsd: string;
  entryPrice: string;
  currentPrice: string;
  liqudationPrice: string;
  takeProfitPrice?: string;
  stopLossPrice?: string;
  harvested: boolean;
};

export const PositionBody: React.FC<PositionBodyProps> = ({
  size,
  marginUsd,
  entryPrice,
  currentPrice,
  liqudationPrice,
  takeProfitPrice,
  stopLossPrice,
  harvested,
}) => {
  return (
    <View>
      <PositionUpperBody size={size} marginUsd={marginUsd} />
      <View style={baseTradeCardStyles.divider} />
      <PositionLowerBody
        entryPrice={entryPrice}
        currentPrice={currentPrice}
        liqudationPrice={liqudationPrice}
        takeProfitPrice={takeProfitPrice}
        stopLossPrice={stopLossPrice}
        harvested={harvested}
      />
    </View>
  );
};

type PositionUpperBodyProps = {
  size: string;
  marginUsd: string;
};

export const PositionUpperBody: React.FC<PositionUpperBodyProps> = ({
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

type PositionLowerBodyProps = {
  entryPrice: string;
  currentPrice: string;
  liqudationPrice: string;
  takeProfitPrice?: string;
  stopLossPrice?: string;
  harvested: boolean;
};

export const PositionLowerBody: React.FC<PositionLowerBodyProps> = ({
  entryPrice,
  currentPrice,
  liqudationPrice,
  takeProfitPrice,
  stopLossPrice,
  harvested,
}) => {
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label="Entry Price" value={entryPrice} />
      <InfoRow label="Current Price" value={currentPrice} />
      <InfoRow label="Liq. Price" value={liqudationPrice} />
      {takeProfitPrice && <InfoRow label="TP Price" value={takeProfitPrice} />}
      {stopLossPrice && <InfoRow label="SL Price" value={stopLossPrice} />}
      {harvested && <InfoRow label="Harvested" value={''} />}
    </View>
  );
};
