import { View, Text, TouchableOpacity, Pressable } from 'react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { IPositionTradeCardProps } from './types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import Right from '../../assets/icons/right.svg';
import { useCoinStore } from '../../store/coinStore';
import { useLivePnL } from '../../hook/market/useLivePnl';
import { ThemedCoinPrice } from '../ThemedCoinPrice';
import { InfoRow } from './InfoRow';
import { useLiveTicker } from '../../hook/useLiveTicker';
import { useTranslation } from 'react-i18next';
import { TpSlBody } from '../Sheet/TpSlBody';
import { SheetAPI } from '../../store/sheetStore';
import { useClosePosition } from '../../hook/market/market.hook';
import styles from './styles';
import { formatSmartPrice } from '../../utils/formatter';
import { formatNumberShort } from '../../utils/price';

const PositionCard: React.FC<IPositionTradeCardProps> = ({
  positionId,
  symbol,
  leverage,
  side,
  size,
  netValue,
  entryPrice,
  liqudationPrice,
  pnlSnapshot,
  source,
  tpPrice,
  slPrice,
}) => {
  const [expanded, setExpanded] = useState(false);
  const { theme } = useTheme();

  const toggleExpand = useCallback(() => {
    setExpanded(prev => !prev);
  }, []);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.surface + 'A6' },
      ]}
    >
      <PositionCardHeader
        symbol={symbol}
        leverage={leverage}
        side={side}
        expanded={expanded}
        toggleExpand={toggleExpand}
        source={source}
      />
      <PositionCardSummaryBody
        positionId={positionId}
        pnlSnapshot={pnlSnapshot}
        netValue={netValue}
        symbol={symbol}
        entryPrice={entryPrice}
        source={source}
      />

      {expanded && (
        <PositionCardBody
          size={size}
          netValue={netValue}
          entryPrice={entryPrice}
          liqudationPrice={liqudationPrice}
          positionId={positionId}
          pnlSnapshot={pnlSnapshot}
          symbol={symbol}
          side={side}
          source={source}
          tpPrice={tpPrice}
          slPrice={slPrice}
        />
      )}
    </View>
  );
};

export default React.memo(PositionCard);

const PositionCardHeader = React.memo(
  ({
    symbol,
    leverage,
    side,
    expanded,
    toggleExpand,
    source,
  }: {
    symbol: string;
    leverage: number;
    side: 'LONG' | 'SHORT';
    expanded: boolean;
    toggleExpand: () => void;
    source: 'SIGNAL' | 'MANUAL';
  }) => {
    const { theme } = useTheme();
    const setSelectedCoin = useCoinStore(state => state.setSelectedCoin);

    const isSpot = leverage === 1 && side === 'LONG';

    const displayLeverage = isSpot ? 'SPOT' : `${leverage}x`;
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
        <Pressable
          style={styles.headerLeft}
          onPress={() => {
            if (source === 'MANUAL') {
              setSelectedCoin(symbol);
            }
          }}
        >
          <Text
            style={[styles.headerText, { color: theme.colors.onBackground }]}
          >
            {displaySymbol + ' ' + displayLeverage}
          </Text>
        </Pressable>
        <Pressable style={styles.headerCenter} onPress={toggleExpand}>
          <Text
            style={[
              styles.headerText,
              {
                color: sideColor,
              },
            ]}
          >
            {displaySide}
          </Text>
        </Pressable>
        <Pressable style={styles.headerRight} onPress={toggleExpand}>
          <Right
            width={horizontalScale(12)}
            height={verticalScale(12)}
            color={theme.colors.onBackground}
            style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
          />
        </Pressable>
      </View>
    );
  },
);

const PositionCardSummaryBody = React.memo(
  ({
    positionId,
    pnlSnapshot,
    netValue,
    symbol,
    entryPrice,
    source,
  }: {
    positionId: string;
    pnlSnapshot: string;
    netValue: string;
    symbol: string;
    entryPrice: string;
    source: 'SIGNAL' | 'MANUAL';
  }) => {
    const { theme } = useTheme();
    const { pnl, formattedPercent, isProfit } = useLivePnL(
      positionId,
      pnlSnapshot,
      netValue,
    );
    const setSelectedCoin = useCoinStore(state => state.setSelectedCoin);
    const { mutate: closePosition } = useClosePosition();
    const pnlColor = isProfit ? theme.colors.primary : theme.colors.error;
    const sign = isProfit ? '+' : '-';
    const shortValue = formatNumberShort(Math.abs(pnl));
    const displayPnl = `${sign}$${shortValue}`;
    return (
      <View style={[styles.headerRow]}>
        <Pressable
          style={styles.headerLeft}
          onPress={() => {
            if (source === 'MANUAL') {
              setSelectedCoin(symbol);
            }
          }}
        >
          <Text style={[styles.headerText, { color: pnlColor }]}>
            {formattedPercent}
          </Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <ThemedCoinPrice
            symbol={symbol}
            fallbackText={entryPrice}
            prefix="$"
            style={styles.headerText}
          />
        </View>
        <Pressable
          style={styles.headerRight}
          onPress={() => {
            if (source === 'MANUAL') {
              closePosition(positionId);
            }
          }}
        >
          <Text style={[styles.headerText, { color: pnlColor }]}>
            {displayPnl}
          </Text>
        </Pressable>
      </View>
    );
  },
);

const PositionCardBody = React.memo(
  ({
    size,
    netValue,
    entryPrice,
    liqudationPrice,
    positionId,
    pnlSnapshot,
    symbol,
    side,
    source,
    tpPrice,
    slPrice,
  }: {
    size: string;
    netValue: string;
    entryPrice: string;
    liqudationPrice: string;
    positionId: string;
    pnlSnapshot: string;
    symbol: string;
    side: 'LONG' | 'SHORT';
    source: 'SIGNAL' | 'MANUAL';
    tpPrice?: string;
    slPrice?: string;
  }) => {
    const { theme } = useTheme();
    const { isProfit } = useLivePnL(positionId, pnlSnapshot, size);
    const { formattedPrice: currentPrice } = useLiveTicker(symbol);
    return (
      <View style={styles.bodyContainer}>
        <InfoRow
          label="Size"
          value={'$' + formatSmartPrice(size)}
          color={theme.colors.onBackground}
        />
        <InfoRow
          label="Net Value"
          value={'$' + formatSmartPrice(netValue)}
          color={'yellow'}
        />
        <InfoRow
          label="Entry Price"
          value={'$' + formatSmartPrice(entryPrice)}
          color={theme.colors.onBackground}
        />
        <InfoRow
          label="Current Price"
          value={'$' + currentPrice}
          color={isProfit ? theme.colors.primary : theme.colors.error}
        />
        <InfoRow
          label="Liq. Price"
          value={'$' + formatSmartPrice(liqudationPrice)}
          color={theme.colors.secondary}
        />

        {source === 'MANUAL' && (
          <Footer
            positionId={positionId}
            side={side}
            entryPrice={entryPrice}
            tpPrice={tpPrice}
            slPrice={slPrice}
          />
        )}
      </View>
    );
  },
);

const Footer = React.memo(
  ({
    positionId,
    side,
    entryPrice,
    tpPrice,
    slPrice,
  }: {
    positionId: string;
    side: 'LONG' | 'SHORT';
    entryPrice: string;
    tpPrice?: string;
    slPrice?: string;
  }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();

    const handleTpSlSheet = useCallback(
      (
        id: string,
        side: 'LONG' | 'SHORT',
        entryPrice: string,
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
                type={'position'}
                side={side}
                entryPrice={parseFloat(entryPrice)}
                initialTakeProfit={initialTp || ''}
                initialStopLoss={initialSl || ''}
              />
            ),
          },
          {
            snapPoints: ['35%', '65%'],
            wrapWithBase: true,
            initialSnapIndex: 0,
            allowBackdropClose: true,
          },
        );
      },
      [],
    );

    const { mutate: closePosition } = useClosePosition();

    return (
      <View style={[styles.headerRow, { paddingHorizontal: 0 }]}>
        <View style={styles.headerLeft} />
        <TouchableOpacity
          style={styles.headerCenter}
          onPress={() =>
            handleTpSlSheet(positionId, side, entryPrice, tpPrice, slPrice)
          }
        >
          <Text style={[styles.bodyText, { color: theme.colors.onBackground }]}>
            TP / SL
          </Text>
        </TouchableOpacity>
        <Pressable
          style={styles.headerRight}
          onPress={() => closePosition(positionId)}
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
            {t('positionCard.releasePnl')}
          </Text>
        </Pressable>
      </View>
    );
  },
);
