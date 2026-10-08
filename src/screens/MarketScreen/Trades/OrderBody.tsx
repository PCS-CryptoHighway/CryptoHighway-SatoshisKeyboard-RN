import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow
        label={t('tradeCards.size')}
        value={p1xMetni(size, seciliParaDili())}
      />
      <InfoRow
        label={t('tradeCards.netValue')}
        value={p1xMetni(marginUsd, seciliParaDili())}
      />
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
  const { t } = useTranslation();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow label={t('tradeCards.limitPrice')} value={'$' + formatSmartPrice(entryPrice)} />
      <CurrentPriceRow
        label={t('tradeCards.currentPrice')}
        symbol={symbol}
        initialPrice={formatSmartPrice(entryPrice)}
      />
      {takeProfitPrice && (
        <InfoRow
          label={t('tradeCards.tpPrice')}
          value={'$' + formatSmartPrice(takeProfitPrice)}
        />
      )}
      {stopLossPrice && (
        <InfoRow
          label={t('tradeCards.slPrice')}
          value={'$' + formatSmartPrice(stopLossPrice)}
        />
      )}
    </View>
  );
};
