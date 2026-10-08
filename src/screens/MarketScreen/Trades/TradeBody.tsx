import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow
        label={t('tradeCards.sizeWithLeverage', { leverage })}
        value={p1xMetni(size, seciliParaDili())}
      />
      <InfoRow
        label={t('tradeCards.netValue')}
        value={p1xMetni(marginUsd, seciliParaDili())}
      />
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
  const { t } = useTranslation();
  const closeReasonLabels: Record<string, string> = {
    MANUAL: t('tradeCards.closeReasons.manual'),
    LIQUIDATION: t('tradeCards.closeReasons.liquidation'),
    STOP_LOSS: t('tradeCards.closeReasons.stopLoss'),
    TAKE_PROFIT: t('tradeCards.closeReasons.takeProfit'),
  };
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow
        label={t('tradeCards.entryPrice')}
        value={'$' + formatSmartPrice(entryPrice)}
      />
      <InfoRow
        label={t('tradeCards.closePrice')}
        value={'$' + formatSmartPrice(closePrice)}
      />
      <InfoRow
        label={t('tradeCards.closeReason')}
        value={closeReasonLabels[closeReason] ?? closeReason}
      />
      <InfoRow label={t('tradeCards.closedAt')} value={closedAt} />
    </View>
  );
};
