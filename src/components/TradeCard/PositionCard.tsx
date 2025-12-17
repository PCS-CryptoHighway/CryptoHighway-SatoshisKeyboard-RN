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
      />
      <PositionCardSummaryBody
        positionId={positionId}
        pnlSnapshot={pnlSnapshot}
        size={size}
        symbol={symbol}
        entryPrice={entryPrice}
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
        />
      )}
    </View>
  );
};

export default PositionCard;

const PositionCardHeader = ({
  symbol,
  leverage,
  side,
  expanded,
  toggleExpand,
}: {
  symbol: string;
  leverage: number; // Artık number geliyor
  side: 'LONG' | 'SHORT'; // Artık LONG | SHORT geliyor
  expanded: boolean;
  toggleExpand: () => void;
}) => {
  const { theme } = useTheme();
  const setSelectedCoin = useCoinStore(state => state.setSelectedCoin);

  // --- GÖSTERİM MANTIĞI BURADA ---
  const isSpot = leverage === 1 && side === 'LONG';

  const displayLeverage = isSpot ? 'SPOT' : `${leverage}x`;
  const displaySide = isSpot ? 'HOLD' : side === 'LONG' ? 'BULL' : 'BEAR';

  // Renk Mantığı:
  // Short ise Kırmızı (Error)
  // Long ise Yeşil (Primary)
  // Hold ise Gri (Muted) veya Yeşil (Primary) - Genelde Hold da pozitiftir o yüzden Primary bıraktım, istersen değiştirebilirsin.
  const sideColor = useMemo(() => {
    if (side === 'SHORT') return theme.colors.error;
    if (isSpot) return theme.colors.text.muted; // Hold için gri renk daha uygun olabilir
    return theme.colors.primary;
  }, [side, isSpot, theme.colors]);

  return (
    <View style={[styles.headerRow, { backgroundColor: theme.colors.surface }]}>
      <Pressable
        style={styles.headerLeft}
        onPress={() => setSelectedCoin(symbol)}
      >
        <Text style={[styles.headerText, { color: theme.colors.onBackground }]}>
          {symbol + ' ' + displayLeverage}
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
};

const PositionCardSummaryBody = ({
  positionId,
  pnlSnapshot,
  size,
  symbol,
  entryPrice,
}: {
  positionId: string;
  pnlSnapshot: string;
  size: string;
  symbol: string;
  entryPrice: string;
}) => {
  const { theme } = useTheme();
  const { formattedPnl, formattedPercent, isProfit } = useLivePnL(
    positionId,
    pnlSnapshot,
    size,
  );
  const setSelectedCoin = useCoinStore(state => state.setSelectedCoin);
  const pnlColor = isProfit ? theme.colors.primary : theme.colors.error;
  return (
    <View style={[styles.headerRow]}>
      <Pressable
        style={styles.headerLeft}
        onPress={() => setSelectedCoin(symbol)}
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
      <Pressable style={styles.headerRight}>
        <Text style={[styles.headerText, { color: pnlColor }]}>
          {formattedPnl}
        </Text>
      </Pressable>
    </View>
  );
};

const PositionCardBody = ({
  size,
  netValue,
  entryPrice,
  liqudationPrice,
  positionId,
  pnlSnapshot,
  symbol,
  side,
}: {
  size: string;
  netValue: string;
  entryPrice: string;
  liqudationPrice: string;
  positionId: string;
  pnlSnapshot: string;
  symbol: string;
  side: 'LONG' | 'SHORT';
}) => {
  const { theme } = useTheme();
  const { isProfit } = useLivePnL(positionId, pnlSnapshot, size);
  const { formattedPrice: currentPrice } = useLiveTicker(symbol);
  return (
    <View style={styles.bodyContainer}>
      <InfoRow label="Size" value={size} color={theme.colors.onBackground} />
      <InfoRow label="Net Value" value={netValue} color={'yellow'} />
      <InfoRow
        label="Entry Price"
        value={'$' + formatSmartPrice(entryPrice)}
        color={theme.colors.onBackground}
      />
      <InfoRow
        label="Current Price"
        value={currentPrice}
        color={isProfit ? theme.colors.primary : theme.colors.error}
      />
      <InfoRow
        label="Liq. Price"
        value={liqudationPrice}
        color={theme.colors.secondary}
      />

      <Footer positionId={positionId} side={side} entryPrice={entryPrice} />
    </View>
  );
};

const Footer = ({
  positionId,
  side,
  entryPrice,
}: {
  positionId: string;
  side: 'LONG' | 'SHORT';
  entryPrice: string;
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
          snapPoints: ['40%', '75%'],
          wrapWithBase: true,
          initialSnapIndex: 0,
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
        onPress={() => handleTpSlSheet(positionId, side, entryPrice)}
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
};
