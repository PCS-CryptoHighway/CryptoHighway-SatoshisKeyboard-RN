import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { InfoRow, useBaseTradeCardStyles } from './BaseTradeCard';
import { CurrentPriceRow } from './CurrentPriceRow';
import { formatSmartPrice } from '../../../utils/formatter';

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
  const { t } = useTranslation();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow
        label={t('tradeCards.size')}
        value={'$' + formatSmartPrice(size)}
      />
      <InfoRow
        label={t('tradeCards.netValue')}
        value={'$' + formatSmartPrice(marginUsd)}
      />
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
  const { t } = useTranslation();
  return (
    <View style={baseTradeCardStyles.block}>
      <InfoRow
        label={t('tradeCards.entryPrice')}
        value={'$' + formatSmartPrice(entryPrice)}
      />
      <CurrentPriceRow
        label={t('tradeCards.currentPrice')}
        symbol={symbol}
        initialPrice={formatSmartPrice(entryPrice)}
      />
      <InfoRow
        label={t('tradeCards.liqPrice')}
        value={'$' + formatSmartPrice(liqudationPrice)}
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
      {harvested && <InfoRow label={t('tradeCards.harvested')} value={''} />}
    </View>
  );
};
