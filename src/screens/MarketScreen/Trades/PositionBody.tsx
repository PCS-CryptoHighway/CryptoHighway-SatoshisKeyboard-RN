import { View } from 'react-native';
import { InfoRow, useBaseTradeCardStyles } from './BaseTradeCard';
import { CurrentPriceRow } from './CurrentPriceRow';
import { formatSmartPrice } from '../../../utils/formatter';
// Size ve Net Value P1X defteridir (100 P1X = $1) → `p1xMetni`; fiyatlar gerçek $.
import { p1xMetni, seciliParaDili } from '../../../sk/para/sanalDolar';

type PositionBodyProps = {
  size: string;
  marginUsd: string;
  entryPrice: string;
  liqudationPrice: string;
  symbol: string;
  takeProfitPrice?: string;
  stopLossPrice?: string;
  harvested: boolean;
};

export const PositionBody: React.FC<PositionBodyProps> = ({
  size,
  marginUsd,
  entryPrice,
  liqudationPrice,
  symbol,
  takeProfitPrice,
  stopLossPrice,
  harvested,
}) => {
  const baseTradeCardStyles = useBaseTradeCardStyles();
  return (
    <View>
      <PositionUpperBody size={size} marginUsd={marginUsd} />
      <View style={baseTradeCardStyles.divider} />
      <PositionLowerBody
        entryPrice={entryPrice}
        symbol={symbol}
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
  const baseTradeCardStyles = useBaseTradeCardStyles();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label="Size" value={p1xMetni(size, seciliParaDili())} />
      <InfoRow label="Net Value" value={p1xMetni(marginUsd, seciliParaDili())} />
    </View>
  );
};

type PositionLowerBodyProps = {
  entryPrice: string;
  symbol: string;
  liqudationPrice: string;
  takeProfitPrice?: string;
  stopLossPrice?: string;
  harvested: boolean;
};

export const PositionLowerBody: React.FC<PositionLowerBodyProps> = ({
  entryPrice,
  symbol,
  liqudationPrice,
  takeProfitPrice,
  stopLossPrice,
  harvested,
}) => {
  const baseTradeCardStyles = useBaseTradeCardStyles();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label="Entry Price" value={'$' + formatSmartPrice(entryPrice)} />
      <CurrentPriceRow
        label="Current Price"
        symbol={symbol}
        initialPrice={formatSmartPrice(entryPrice)}
      />
      <InfoRow
        label="Liq. Price"
        value={'$' + formatSmartPrice(liqudationPrice)}
      />
      {takeProfitPrice && (
        <InfoRow
          label="TP Price"
          value={'$' + formatSmartPrice(takeProfitPrice)}
        />
      )}
      {stopLossPrice && (
        <InfoRow
          label="SL Price"
          value={'$' + formatSmartPrice(stopLossPrice)}
        />
      )}
      {harvested && <InfoRow label="Harvested" value={''} />}
    </View>
  );
};
