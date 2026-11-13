import React, { useCallback } from 'react';
import { Share } from 'react-native';
import { useTranslation } from 'react-i18next';
import CardContainer from '../shared/CardContainer';
import CardHeader from '../shared/CardHeader';
import CardRow from '../shared/CardRow';
import PnlDisplay from '../shared/PnlDisplay';
import { useSignalCard } from './useSignalCard';
import { IPosition } from '../../../../../services/market/market.types';

type SignalCardProps = {
  position: IPosition;
};

const SignalCard = ({ position }: SignalCardProps) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'tradeCards' });
  const { formatted, isProfit, yas } = useSignalCard(position);

  const handleShare = useCallback(() => {
    if (!formatted) return;
    Share.share({
      message: t('share.signal', {
        symbol: position.symbol.replace('USDT', ''),
        entry: formatted.entryPrice,
        current: formatted.currentPrice,
        pnl: formatted.pnlUsd,
        percent: formatted.pnlPercent,
        size: formatted.size,
      }),
    });
  }, [position.symbol, formatted, t]);

  return (
    <CardContainer>
      <CardHeader
        symbol={position.symbol}
        leverage={1}
        side="LONG"
        mode="spot"
        timestamp={position.openedAt}
        onShare={handleShare}
      />
      <CardRow
        label={t('value')}
        value={formatted.value}
        rightLabel={t('pnl')}
        rightSlot={
          <PnlDisplay
            pnlUsd={formatted.pnlUsd}
            pnlPercent={formatted.pnlPercent}
            isProfit={isProfit}
            yas={yas}
          />
        }
      />
      <CardRow
        label={t('entryPrice')}
        value={formatted.entryPrice}
        smallValue
        rightLabel={t('currentPrice')}
        rightValue={formatted.currentPrice}
        rightSmallValue
      />
      <CardRow label={t('size')} value={formatted.size} smallValue last />
    </CardContainer>
  );
};

export default React.memo(SignalCard);
