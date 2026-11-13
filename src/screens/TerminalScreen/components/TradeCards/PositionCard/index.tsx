import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Share, View, Text } from 'react-native';
import { moderateScale } from '../../../../../utils/metrics';
import CardContainer from '../shared/CardContainer';
import CardHeader from '../shared/CardHeader';
import CardRow from '../shared/CardRow';
import CardActions from '../shared/CardActions';
import PnlDisplay from '../shared/PnlDisplay';
import { usePositionCard } from './usePositionCard';
import { useClosePosition } from '../../../../../hook/market/market.hook';
import { SheetAPI } from '../../../../../store/sheetStore';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

type PositionCardProps = {
  id: string;
};

const PositionCard = ({ id }: PositionCardProps) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'tradeCards' });
  const r = useRenk();
  const S = useStyles();
  const { position, formatted, isProfit, yas, isLoading } = usePositionCard(id);
  const { mutate: closePosition } = useClosePosition();

  const handleShare = useCallback(() => {
    if (!position || !formatted) return;
    Share.share({
      message: t('share.position', {
        symbol: position.symbol,
        side: position.side,
        leverage: position.leverage,
        entry: formatted.entryPrice,
        mark: formatted.markPrice,
        pnl: formatted.pnlUsd,
        percent: formatted.pnlPercent,
        size: formatted.size,
      }),
    });
  }, [position, formatted, t]);

  const handleClose = useCallback(() => {
    SheetAPI.open(
      'dialog',
      {
        title: t('closePosition'),
        message: t('closePositionConfirm'),
        primary: {
          label: t('close'),
          onPress: async () => {
            closePosition(id);
            SheetAPI.close('dialog');
          },
        },
        secondary: {
          label: t('cancel'),
          onPress: async () => {},
        },
      },
      { allowBackdropClose: true, snapPoints: ['28%'] },
    );
  }, [id, closePosition, t]);

  const handleAddTPSL = useCallback(() => {}, []);

  if (isLoading || !position || !formatted) return null;

  const actions = [
    { label: t('addTpsl'), onPress: handleAddTPSL },
    { label: t('close'), onPress: handleClose, variant: 'danger' as const },
  ];

  return (
    <CardContainer>
      <CardHeader
        symbol={position.symbol}
        leverage={position.leverage}
        side={position.side}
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
        label={t('entryMarkPrice')}
        valueSlot={
          <View style={S.entryMarkRow}>
            <Text style={S.entryPrice}>{formatted.entryPrice}</Text>
            <Text style={S.separator}> / </Text>
            <Text style={S.markPrice}>{formatted.markPrice}</Text>
          </View>
        }
        rightLabel={t('liqPrice')}
        rightValue={formatted.liqPrice}
        rightSmallValue
        rightValueColor={r('amber', K.secondary)}
      />
      <CardRow label={t('size')} value={formatted.size} smallValue last />
      <CardActions actions={actions} />
    </CardContainer>
  );
};

export default React.memo(PositionCard);

const useStyles = ekranStili(r => ({
  entryMarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  entryPrice: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    color: r('soluk', K.white60),
  },
  separator: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.white40),
  },
  markPrice: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    color: r('metin', K.white),
  },
}));
