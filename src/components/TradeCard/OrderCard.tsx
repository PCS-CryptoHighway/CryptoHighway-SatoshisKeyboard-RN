import { View, Text, TouchableOpacity, Pressable } from 'react-native';
import { IOrderTradeCardProps } from './types';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import React, { useCallback, useMemo } from 'react';
import { InfoRow } from './InfoRow';
import { CurrentPriceRow } from '../../screens/MarketScreen/Trades/CurrentPriceRow';
import { useCloseOrder } from '../../hook/market/market.hook';
import { useTranslation } from 'react-i18next';
import { SheetAPI } from '../../store/sheetStore';
import { TpSlBody } from '../Sheet/TpSlBody';
import { moderateScale } from '../../utils/metrics';
// Size, Net Value ve PnL P1X defteridir (Server `activeMission.controller.ts:46-48`; 100 P1X = $1)
// → `p1xKisa`; fiyatlar gerçek $ (aynen).
import { p1xKisa } from '../../sk/para/sanalDolar';
import { kaldiracTamMetni, seciliParaDili } from '../../sk/sayi/sayi';

const OrderCard: React.FC<IOrderTradeCardProps> = ({
  orderId,
  symbol,
  leverage,
  side,
  size,
  netValue,
  limit,
  estimatedLiqPrice,
}) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.surface + 'A6' },
      ]}
    >
      <OrderCardHeader symbol={symbol} leverage={leverage} side={side} />
      <OrderCardBody
        size={size}
        netValue={netValue}
        limit={limit}
        estimatedLiqPrice={estimatedLiqPrice}
        symbol={symbol}
        orderId={orderId}
        side={side}
      />
    </View>
  );
};

export default React.memo(OrderCard);

const OrderCardHeader = React.memo(
  ({
    symbol,
    leverage,
    side,
  }: {
    symbol: string;
    leverage: number; // number
    side: 'LONG' | 'SHORT'; // LONG | SHORT
  }) => {
    const { theme } = useTheme();

    // --- GÖSTERİM MANTIĞI ---
    const isSpot = leverage === 1 && side === 'LONG';
    const displayLeverage = isSpot ? 'SPOT' : kaldiracTamMetni(leverage, seciliParaDili());
    const displaySide = isSpot ? 'HOLD' : side === 'LONG' ? 'BULL' : 'BEAR';
    const displaySymbol = symbol.replace('USDT', '');

    const sideColor = useMemo(() => {
      if (side === 'SHORT') return theme.colors.error;
      if (isSpot) return theme.colors.text.muted;
      return theme.colors.primary;
    }, [side, isSpot, theme.colors]);

    return (
      <View
        style={[styles.headerRow, { backgroundColor: theme.colors.surface }]}
      >
        <View style={styles.headerLeft}>
          <Text
            style={[styles.headerText, { color: theme.colors.onBackground }]}
          >
            {displaySymbol + ' ' + displayLeverage}
          </Text>
        </View>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerText, { color: sideColor }]}>
            {displaySide}
          </Text>
        </View>
        <View style={styles.headerRight} />
      </View>
    );
  },
);

const OrderCardBody = React.memo(
  ({
    size,
    netValue,
    limit,
    estimatedLiqPrice,
    symbol,
    orderId,
    side,
  }: {
    size: string;
    netValue: string;
    limit: string;
    estimatedLiqPrice: string;
    symbol: string;
    orderId: string;
    side: 'LONG' | 'SHORT';
  }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    return (
      <View style={styles.bodyContainer}>
        <InfoRow
          label={t('tradeCards.size')}
          value={p1xKisa(size, seciliParaDili())}
          color={theme.colors.onBackground}
        />
        <InfoRow
          label={t('tradeCards.netValue')}
          value={p1xKisa(netValue, seciliParaDili())}
          color={'yellow'}
        />
        <InfoRow
          label="Limit"
          value={limit}
          color={theme.colors.onBackground}
        />
        <CurrentPriceRow
          label={t('tradeCards.currentPrice')}
          symbol={symbol}
          initialPrice={limit}
        />
        <InfoRow
          label={t('tradeCards.estimatedLiqPrice')}
          value={estimatedLiqPrice}
          color={theme.colors.secondary}
        />
        {/* Side artık direkt geçiliyor */}
        <Footer orderId={orderId} side={side} limitPrice={limit} />
      </View>
    );
  },
);

const Footer = React.memo(
  ({
    orderId,
    side,
    limitPrice,
  }: {
    orderId: string;
    side: 'LONG' | 'SHORT';
    limitPrice: string;
  }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    const handleTpSlSheet = useCallback(
      (
        id: string,
        orderSide: 'LONG' | 'SHORT',
        orderLimitPrice: string,
        initialTp?: string,
        initialSl?: string,
      ) => {
        SheetAPI.open(
          'custom',
          {
            render: sheetId => (
              <TpSlBody
                id={sheetId}
                targetId={id}
                type={'order'}
                side={orderSide}
                entryPrice={parseFloat(orderLimitPrice)}
                initialTakeProfit={initialTp || ''}
                initialStopLoss={initialSl || ''}
              />
            ),
          },
          {
            snapPoints: ['40%', '75%'],
            wrapWithBase: true,
            initialSnapIndex: 0,
            allowBackdropClose: true,
          },
        );
      },
      [],
    );

    const { mutate: closeOrder } = useCloseOrder();

    return (
      <View style={[styles.headerRow, { paddingHorizontal: 0 }]}>
        <View style={styles.headerLeft} />
        <TouchableOpacity
          style={styles.headerCenter}
          onPress={() => handleTpSlSheet(orderId, side, limitPrice)}
        >
          <Text style={[styles.bodyText, { color: theme.colors.onBackground }]}>
            TP / SL
          </Text>
        </TouchableOpacity>
        <Pressable
          style={styles.headerRight}
          onPress={() => closeOrder(orderId)}
        >
          <Text
            style={[
              styles.bodyText,
              { color: theme.colors.onBackground },
              {
                backgroundColor: theme.colors.surface,
                paddingVertical: moderateScale(2),
                paddingHorizontal: moderateScale(6),
                borderRadius: moderateScale(4),
              },
            ]}
          >
            {t('orderCard.cancelOrder')}
          </Text>
        </Pressable>
      </View>
    );
  },
);
