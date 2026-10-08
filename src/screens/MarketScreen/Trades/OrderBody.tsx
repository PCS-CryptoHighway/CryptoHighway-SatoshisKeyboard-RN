import { View } from 'react-native';
import { useBaseTradeCardStyles, InfoRow } from './BaseTradeCard';
import { CurrentPriceRow } from './CurrentPriceRow';
import { formatSmartPrice } from '../../../utils/formatter';
// Size ve Net Value P1X defteridir (100 P1X = $1) → `p1xMetni`; fiyatlar gerçek $.
import { p1xMetni, seciliParaDili } from '../../../sk/para/sanalDolar';

type OrderBodyProps = {
  size: string;
  marginUsd: string;
  entryPrice: string;
  takeProfitPrice?: string;
  stopLossPrice?: string;
  symbol: string;
};

export const OrderBody: React.FC<OrderBodyProps> = ({
  size,
  marginUsd,
  entryPrice,
  takeProfitPrice,
  stopLossPrice,
  symbol,
}) => {
  const baseTradeCardStyles = useBaseTradeCardStyles();
  return (
    <View>
      <OrderUpperBody size={size} marginUsd={marginUsd} />
      <View style={baseTradeCardStyles.divider} />
      <OrderLowerBody
        entryPrice={entryPrice}
        symbol={symbol}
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
  const baseTradeCardStyles = useBaseTradeCardStyles();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label="Size" value={p1xMetni(size, seciliParaDili())} />
      <InfoRow label="Net Value" value={p1xMetni(marginUsd, seciliParaDili())} />
    </View>
  );
};

type OrderLowerBodyProps = {
  entryPrice: string;
  takeProfitPrice?: string;
  stopLossPrice?: string;
  symbol: string;
};

export const OrderLowerBody: React.FC<OrderLowerBodyProps> = ({
  entryPrice,
  takeProfitPrice,
  stopLossPrice,
  symbol,
}) => {
  const baseTradeCardStyles = useBaseTradeCardStyles();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label="Limit Price" value={'$' + formatSmartPrice(entryPrice)} />
      <CurrentPriceRow
        label="Current Price"
        symbol={symbol}
        initialPrice={formatSmartPrice(entryPrice)}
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
    </View>
  );
};
