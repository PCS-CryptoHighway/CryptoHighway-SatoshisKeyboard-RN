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
import { ThemedCoinPrice } from '../ThemedCoinPrice';
import { InfoRow } from './InfoRow';
import { useLiveTicker } from '../../hook/useLiveTicker';
import { useTranslation } from 'react-i18next';
import { TpSlBody } from '../Sheet/TpSlBody';
import { SheetAPI } from '../../store/sheetStore';
import { useClosePosition } from '../../hook/market/market.hook';
import styles from './styles';
import { formatSmartPrice } from '../../utils/formatter';
// Size, Net Value ve PnL P1X defteridir (Server `activeMission.controller.ts:46-48`; 100 P1X = $1)
// → `p1xKisa`; fiyatlar gerçek $ (aynen).
import { p1xKisa } from '../../sk/para/sanalDolar';
import { useSatirPnl } from '../../hook/market/useSatirPnl';
import { BAYAT_GORUNURLUK, yasSatiri } from '../../services/market/pnlYasi';
import { kaldiracTamMetni, seciliParaDili } from '../../sk/sayi/sayi';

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
  rulesVersion,
  pnlAsOf,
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
        rulesVersion={rulesVersion}
        pnlAsOf={pnlAsOf}
        symbol={symbol}
        entryPrice={entryPrice}
        leverage={leverage}
        side={side}
        size={size}
        source={source}
        expanded={expanded}
        onPress={toggleExpand}
      />

      {expanded && (
        <PositionCardBody
          size={size}
          netValue={netValue}
          entryPrice={entryPrice}
          liqudationPrice={liqudationPrice}
          positionId={positionId}
          pnlSnapshot={pnlSnapshot}
          rulesVersion={rulesVersion}
          pnlAsOf={pnlAsOf}
          symbol={symbol}
          side={side}
          source={source}
          leverage={leverage}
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

    const isSpot = source === 'SIGNAL';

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
    rulesVersion,
    pnlAsOf,
    leverage,
    side,
    size,
    symbol,
    entryPrice,
    source,
    expanded,
    onPress,
  }: {
    positionId: string;
    pnlSnapshot: string;
    rulesVersion?: string;
    pnlAsOf?: string;
    symbol: string;
    entryPrice: string;
    leverage: number;
    side: 'LONG' | 'SHORT';
    size: string;
    source: 'SIGNAL' | 'MANUAL';
    expanded: boolean;
    onPress: () => void;
  }) => {
    const { theme } = useTheme();
    const setSelectedCoin = useCoinStore(state => state.setSelectedCoin);
    const { mutate: closePosition } = useClosePosition();
    // X165: SK_1 satırı Server'ın değeri + yaşı (tek ev `useSatirPnl`); CH_13 bugünkü yol.
    const { pnl, formattedPercent, isProfit, yas } = useSatirPnl({
      positionId,
      symbol,
      entryPrice: parseFloat(entryPrice),
      leverage,
      side,
      sizeUsd: parseFloat(size),
      pnlUsd: pnlSnapshot,
      rulesVersion,
      pnlAsOf,
    });
    const pnlColor = isProfit ? theme.colors.tradeBuy : theme.colors.tradeSell;
    const sign = isProfit ? '+' : '-';
    const displayPnl = sign + p1xKisa(Math.abs(pnl), seciliParaDili());
    const satir = yasSatiri(yas);
    const soluk = satir ? { opacity: BAYAT_GORUNURLUK } : null;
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
          <Text style={[styles.headerText, { color: pnlColor }, soluk]}>
            {formattedPercent}
          </Text>
        </Pressable>
        <Pressable style={styles.headerCenter} onPress={onPress}>
          {!expanded && (
            <ThemedCoinPrice
              symbol={symbol}
              fallbackText={entryPrice}
              prefix="$"
              style={styles.headerText}
            />
          )}
        </Pressable>
        <Pressable
          style={styles.headerRight}
          onPress={() => {
            if (source === 'MANUAL' && !expanded) {
              closePosition(positionId);
            }
          }}
        >
          <Text
            style={[styles.headerText, { color: pnlColor }, soluk]}
            testID={satir ? 'pnl-soluk' : undefined}
          >
            {displayPnl}
          </Text>
          {satir ? (
            <Text
              style={[styles.yasText, { color: theme.colors.text.muted2 }]}
              numberOfLines={1}
              testID="pnl-yas"
            >
              {satir}
            </Text>
          ) : null}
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
    rulesVersion,
    pnlAsOf,
    symbol,
    side,
    source,
    tpPrice,
    slPrice,
    leverage,
  }: {
    size: string;
    netValue: string;
    entryPrice: string;
    liqudationPrice: string;
    positionId: string;
    pnlSnapshot: string;
    rulesVersion?: string;
    pnlAsOf?: string;
    symbol: string;
    side: 'LONG' | 'SHORT';
    source: 'SIGNAL' | 'MANUAL';
    tpPrice?: string;
    slPrice?: string;
    leverage: number;
  }) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { isProfit } = useSatirPnl({
      positionId,
      symbol,
      entryPrice: parseFloat(entryPrice),
      leverage,
      side,
      sizeUsd: parseFloat(size),
      pnlUsd: pnlSnapshot,
      rulesVersion,
      pnlAsOf,
    });
    const { formattedPrice: currentPrice } = useLiveTicker(symbol);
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
          label={t('tradeCards.currentPrice')}
          value={'$' + currentPrice}
          color={isProfit ? theme.colors.tradeBuy : theme.colors.tradeSell}
        />
        <InfoRow
          label={t('tradeCards.liqPrice')}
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
        posSide: 'LONG' | 'SHORT',
        posEntryPrice: string,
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
                side={posSide}
                entryPrice={parseFloat(posEntryPrice)}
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
