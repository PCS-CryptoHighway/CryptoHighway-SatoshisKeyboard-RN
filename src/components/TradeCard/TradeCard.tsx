import { useTranslation } from 'react-i18next';
import { View, Text } from 'react-native';
import { ITradeCardProps } from './types';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import React, { useMemo } from 'react';
import { InfoRow } from './InfoRow';
import { formatSmartPrice } from '../../utils/formatter';
// Size, Net Value ve PnL P1X defteridir (Server `activeMission.controller.ts:46-48`; 100 P1X = $1)
// → `p1xKisa`; fiyatlar gerçek $ (aynen).
import { p1xKisa } from '../../sk/para/sanalDolar';
import { formattedDate } from '../../utils/time';
import { kaldiracTamMetni, seciliParaDili, yuzdeSabit } from '../../sk/sayi/sayi';

const TradeHistoryCard: React.FC<ITradeCardProps> = ({
  symbol,
  leverage,
  side,
  size,
  netValue,
  entryPrice,
  closePrice,
  closedAt,
  closeReason,
  realizedPnl,
}) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.surface + 'A6' },
      ]}
    >
      <TradeCardHeader symbol={symbol} leverage={leverage} side={side} />

      <TradeCardPnlRow
        realizedPnl={realizedPnl}
        entryPrice={entryPrice}
        closePrice={closePrice}
        leverage={leverage}
        side={side}
      />

      <TradeCardBody
        size={size}
        netValue={netValue}
        entryPrice={entryPrice}
        closePrice={closePrice}
        closedAt={closedAt}
        closeReason={closeReason}
        realizedPnl={realizedPnl}
      />
    </View>
  );
};

export default React.memo(TradeHistoryCard);

const TradeCardHeader = React.memo(
  ({
    symbol,
    leverage,
    side,
  }: {
    symbol: string;
    leverage: number;
    side: 'LONG' | 'SHORT';
  }) => {
    const { theme } = useTheme();

    const isSpot = leverage === 1 && side === 'LONG';
    const displayLeverage = isSpot ? 'SPOT' : kaldiracTamMetni(leverage, seciliParaDili());
    const displaySide = isSpot ? 'HOLD' : side === 'LONG' ? 'BULL' : 'BEAR';
    const displaySymbol = symbol.replace('USDT', '');
    const sideColor = useMemo(() => {
      if (side === 'SHORT') return theme.colors.tradeSell;
      if (isSpot) return theme.colors.text.muted;
      return theme.colors.tradeBuy;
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

const TradeCardPnlRow = React.memo(
  ({
    realizedPnl,
    entryPrice,
    closePrice,
    leverage,
    side,
  }: {
    realizedPnl: string;
    entryPrice: string;
    closePrice: string;
    leverage: number;
    side: 'LONG' | 'SHORT';
  }) => {
    const { theme } = useTheme();

    const dil = seciliParaDili();
    const { isProfit, pnl, formattedPercent } = useMemo(() => {
      const pnlVal = parseFloat(realizedPnl) || 0;
      const entry = parseFloat(entryPrice) || 0;
      const close = parseFloat(closePrice) || 0;

      let percentVal = 0;
      if (entry > 0) {
        if (side === 'SHORT') {
          percentVal = ((entry - close) / entry) * 100 * leverage;
        } else {
          percentVal = ((close - entry) / entry) * 100 * leverage;
        }
      }

      const isTradeProfit = pnlVal >= 0;
      const sign = isTradeProfit ? '+' : '-';
      const displayPnl = sign + p1xKisa(Math.abs(pnlVal), dil);
      percentVal = Math.max(percentVal, -100);

      return {
        isProfit: isTradeProfit,
        pnl: displayPnl,
        formattedPercent: `${sign}${yuzdeSabit(Math.abs(percentVal), dil)}`,
      };
    }, [realizedPnl, entryPrice, closePrice, leverage, side, dil]);

    const textColor = isProfit ? theme.colors.tradeBuy : theme.colors.tradeSell;

    return (
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={[styles.headerText, { color: textColor }]}>
            {formattedPercent}
          </Text>
        </View>
        <View style={styles.headerCenter} />
        <View style={styles.headerRight}>
          <Text style={[styles.headerText, { color: textColor }]}>{pnl}</Text>
        </View>
      </View>
    );
  },
);

const TradeCardBody = React.memo(
  ({
    size,
    netValue,
    entryPrice,
    closePrice,
    closedAt,
    closeReason,
    realizedPnl,
  }: {
    size: string;
    netValue: string;
    entryPrice: string;
    closePrice: string;
    closedAt: string;
    closeReason: string;
    realizedPnl: string;
  }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const closeReasonKeys: Record<string, string> = {
      MANUAL: t('tradeCards.closeReasons.manual'),
      LIQUIDATION: t('tradeCards.closeReasons.liquidation'),
      STOP_LOSS: t('tradeCards.closeReasons.stopLoss'),
      TAKE_PROFIT: t('tradeCards.closeReasons.takeProfit'),
    };
    const closeReasonLabel = closeReasonKeys[closeReason] ?? closeReason;

    const closePriceColor = useMemo(() => {
      const pnl = parseFloat(realizedPnl) || 0;
      return pnl >= 0 ? theme.colors.tradeBuy : theme.colors.tradeSell;
    }, [realizedPnl, theme.colors]);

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
          label={t('tradeCards.entryPrice')}
          value={'$' + formatSmartPrice(entryPrice)}
          color={theme.colors.onBackground}
        />
        <InfoRow
          label={t('tradeCards.closePrice')}
          value={'$' + formatSmartPrice(closePrice)}
          color={closePriceColor}
        />
        <InfoRow
          label={t('tradeCards.closeReason')}
          value={closeReasonLabel}
          color={theme.colors.onBackground}
        />
        <InfoRow
          label={t('tradeCards.closedAt')}
          value={formattedDate(closedAt)}
          color={theme.colors.secondary}
        />
      </View>
    );
  },
);
