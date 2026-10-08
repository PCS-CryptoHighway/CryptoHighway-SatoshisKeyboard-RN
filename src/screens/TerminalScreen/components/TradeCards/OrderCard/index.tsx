import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Share } from 'react-native';
import CardContainer from '../shared/CardContainer';
import CardHeader from '../shared/CardHeader';
import CardRow from '../shared/CardRow';
import CardActions from '../shared/CardActions';
import { useOrderCard } from './useOrderCard';
import { useCloseOrder } from '../../../../../hook/market/market.hook';
import { SheetAPI } from '../../../../../store/sheetStore';
import { useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

type OrderCardProps = {
  id: string;
};

const OrderCard = ({ id }: OrderCardProps) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'tradeCards' });
  const r = useRenk();
  const { order, formatted, isLoading } = useOrderCard(id);
  const { mutate: closeOrder } = useCloseOrder();

  const handleShare = useCallback(() => {
    if (!order || !formatted) return;
    Share.share({
      message: t('share.order', {
        symbol: order.symbol,
        side: order.side,
        leverage: order.leverage,
        limit: formatted.limitPrice,
        size: formatted.size,
      }),
    });
  }, [order, formatted, t]);

  const handleCancel = useCallback(() => {
    SheetAPI.open(
      'dialog',
      {
        title: t('cancelOrder'),
        message: t('cancelOrderConfirm'),
        primary: {
          label: t('cancelOrder'),
          onPress: async () => {
            closeOrder(id);
            SheetAPI.close('dialog');
          },
        },
        secondary: {
          label: t('goBack'),
          onPress: async () => {},
        },
      },
      { allowBackdropClose: true, snapPoints: ['28%'] },
    );
  }, [id, closeOrder, t]);

  if (isLoading || !order || !formatted) return null;

  // "Add TP/SL" boş bir fonksiyona bağlıydı: bekleyen emre TP/SL sunucuda yok
  // (A-1). Çalışmayan tuş çizilmez (D7); emir dolunca pozisyon kartında var.
  const actions = [{ label: t('cancel'), onPress: handleCancel, variant: 'danger' as const }];

  return (
    <CardContainer>
      <CardHeader
        symbol={order.symbol}
        leverage={order.leverage}
        side={order.side}
        timestamp={order.openedAt}
        onShare={handleShare}
      />
      <CardRow
        label={t('value')}
        value={formatted.value}
        rightLabel={t('limitPrice')}
        rightValue={formatted.limitPrice}
        rightSmallValue
      />
      <CardRow
        label={t('size')}
        value={formatted.size}
        smallValue
        rightLabel={t('estLiqPrice')}
        rightValue={formatted.liqPrice}
        rightSmallValue
        rightValueColor={r('amber', K.secondary)}
        last
      />
      <CardActions actions={actions} />
    </CardContainer>
  );
};

export default React.memo(OrderCard);
