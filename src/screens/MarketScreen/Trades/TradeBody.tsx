import { View } from 'react-native';
import { useBaseTradeCardStyles, InfoRow } from './BaseTradeCard';
import { formatSmartPrice } from '../../../utils/formatter';
// Size ve Net Value P1X defteridir (100 P1X = $1) → `p1xMetni`; fiyatlar gerçek $.
import { p1xMetni, seciliParaDili } from '../../../sk/para/sanalDolar';

type TradeBodyProps = {
  size: string;
  marginUsd: string;
  leverage: number;
  entryPrice: string;
  closePrice: string;
  closedAt: string;
  closeReason: string;
};

export const TradeBody: React.FC<TradeBodyProps> = ({
  size,
  marginUsd,
  leverage,
  entryPrice,
  closePrice,
  closedAt,
  closeReason,
}) => {
  const baseTradeCardStyles = useBaseTradeCardStyles();
  return (
    <View>
      <TradeUpperBody size={size} marginUsd={marginUsd} leverage={leverage} />
      <View style={baseTradeCardStyles.divider} />
      <TradeLowerBody
        entryPrice={entryPrice}
        closePrice={closePrice}
        closedAt={closedAt}
        closeReason={closeReason}
      />
    </View>
  );
};

type TradeUpperBodyProps = {
  size: string;
  marginUsd: string;
  leverage: number;
};

export const TradeUpperBody: React.FC<TradeUpperBodyProps> = ({
  size,
  marginUsd,
  leverage,
}) => {
  const baseTradeCardStyles = useBaseTradeCardStyles();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow
        label={'Size ' + leverage + 'X'}
        value={p1xMetni(size, seciliParaDili())}
      />
      <InfoRow label="Net Value" value={p1xMetni(marginUsd, seciliParaDili())} />
    </View>
  );
};

type TradeLowerBodyProps = {
  entryPrice: string;
  closePrice: string;
  closedAt: string;
  closeReason: string;
};

export const TradeLowerBody: React.FC<TradeLowerBodyProps> = ({
  entryPrice,
  closePrice,
  closedAt,
  closeReason,
}) => {
  const baseTradeCardStyles = useBaseTradeCardStyles();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label="Entry Price" value={'$' + formatSmartPrice(entryPrice)} />
      <InfoRow label="Close Price" value={'$' + formatSmartPrice(closePrice)} />
      <InfoRow label="Close Reason" value={closeReason} />
      <InfoRow label="Closed At" value={closedAt} />
    </View>
  );
};
