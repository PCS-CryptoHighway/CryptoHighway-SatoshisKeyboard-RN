import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Share, View, Pressable, StyleSheet } from 'react-native';
import CardContainer from '../shared/CardContainer';
import CardHeader from '../shared/CardHeader';
import CardRow from '../shared/CardRow';
import PnlDisplay from '../shared/PnlDisplay';
import { Icon } from '../../../../../components/Icon';
import { useHistoryCard } from './useHistoryCard';
import { useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';

type HistoryCardProps = {
  id: string;
};

const HistoryCard = ({ id }: HistoryCardProps) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'tradeCards' });
  const r = useRenk();
  const { trade, formatted, isLoading } = useHistoryCard(id);

  const handleShare = useCallback(() => {
    if (!trade || !formatted) return;
    Share.share({
      message: t('share.history', {
        symbol: trade.symbol,
        side: trade.side,
        leverage: trade.leverage,
        entry: formatted.entryPrice,
        close: formatted.closePrice,
        pnl: formatted.pnlUsd,
        percent: formatted.pnlPercent,
        size: formatted.size,
      }),
    });
  }, [trade, formatted, t]);

  if (isLoading || !trade || !formatted) return null;

  return (
    <CardContainer>
      <CardHeader
        symbol={trade.symbol}
        leverage={trade.leverage}
        side={trade.side}
        timestamp={trade.closedAt}
        timestampFormat="datetime"
      />
      <CardRow
        label={t('value')}
        value={formatted.value}
        rightLabel={t('pnl')}
        rightSlot={
          <PnlDisplay
            pnlUsd={formatted.pnlUsd}
            pnlPercent={formatted.pnlPercent}
            isProfit={formatted.isProfit}
          />
        }
      />
      <CardRow
        label={t('entryPrice')}
        value={formatted.entryPrice}
        smallValue
        rightLabel={t('closePrice')}
        rightValue={formatted.closePrice}
        rightSmallValue
      />
      <CardRow
        label={t('size')}
        value={formatted.size}
        smallValue
        rightLabel={t('closeReason')}
        rightValue={formatted.closeReason}
        rightValueColor={r('solukIkincil', K.white40)}
        rightSmallValue
        last
      />
      <View style={S.shareRow}>
        <Pressable onPress={handleShare} hitSlop={8} style={S.shareBtn}>
          <Icon name="share" size={16} color={r('solukIkincil', K.white40)} />
        </Pressable>
      </View>
    </CardContainer>
  );
};

export default React.memo(HistoryCard);

const S = StyleSheet.create({
  shareRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: verticalScale(12),
  },
  shareBtn: {
    padding: moderateScale(4),
  },
});
