import React, { memo, useMemo } from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ISignalCard } from '../../../../TerminalScreen/Contents/SignalContent/services/signal.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import { oranMetni, seciliParaDili, yuzdeSabit } from '../../../../../sk/sayi/sayi';

type SignalCardItemProps = {
  card: ISignalCard;
};

const SignalCardItem = ({ card }: SignalCardItemProps) => {
  const r = useRenk();
  const styles = useStyles();
  const { i18n, t } = useTranslation();

  const isOpen = card.status === 'OPEN';

  const formatDate = useMemo(() => {
    const opts: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    };
    return (dateStr: string | null) => {
      if (!dateStr) return '-';
      return new Date(dateStr).toLocaleDateString(i18n.language, opts);
    };
  }, [i18n.language]);

  const officialPnl = card.officialPnlPercent;
  const playerPnl = card.playerPnlPercent;
  const officialIsProfit = officialPnl !== null && officialPnl >= 0;
  const playerIsProfit = playerPnl !== null && playerPnl >= 0;

  return (
    <View style={[styles.card, { backgroundColor: r('kart', K.cardBg) }]}>
      <View style={styles.headerRow}>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: isOpen
                ? r('kazanc', K.pnlPositiveBg, 0.1)
                : r('girdi', K.white5),
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color: isOpen
                  ? r('kazanc', K.pnlPositive)
                  : r('solukIkincil', K.white40),
              },
            ]}
          >
            {isOpen ? t('pro.signal.statusOpen') : t('pro.signal.statusClosed')}
          </Text>
        </View>
        <View style={styles.assetsRow}>
          {card.assets.map((asset, idx) => (
            <Text key={idx} style={styles.assetText}>
              {asset.symbol.toUpperCase()} {oranMetni(asset.percentage, seciliParaDili())}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.datesRow}>
        <View style={styles.dateCol}>
          <Text style={styles.dateLabel}>{t('signal.cards.entry')}</Text>
          <Text style={[styles.dateValue, { color: r('metin', K.white2) }]}>
            {formatDate(card.entryAt)}
          </Text>
        </View>
        <View style={[styles.dateCol, styles.dateColRight]}>
          <Text style={styles.dateLabel}>{t('signal.cards.exit')}</Text>
          <Text style={[styles.dateValue, { color: r('metin', K.white2) }]}>
            {formatDate(card.exitAt)}
          </Text>
        </View>
      </View>

      <View style={styles.pnlRow}>
        <View style={styles.pnlCol}>
          <Text style={styles.pnlLabel}>{t('signal.cards.signalPnl')}</Text>
          {officialPnl !== null ? (
            <Text
              style={[
                styles.pnlValue,
                {
                  color: officialIsProfit
                    ? r('kazanc', K.pnlPositive)
                    : r('zarar', K.pnlNegative),
                },
              ]}
            >
              {officialIsProfit ? '+' : ''}
              {yuzdeSabit(officialPnl, seciliParaDili())}
            </Text>
          ) : (
            <Text style={[styles.pnlValue, { color: r('solukIkincil', K.white40) }]}>-</Text>
          )}
        </View>
        <View style={[styles.pnlCol, styles.pnlColRight]}>
          <Text style={styles.pnlLabel}>{t('signal.cards.myPnl')}</Text>
          {playerPnl !== null ? (
            <Text
              style={[
                styles.pnlValue,
                {
                  color: playerIsProfit
                    ? r('kazanc', K.pnlPositive)
                    : r('zarar', K.pnlNegative),
                },
              ]}
            >
              {playerIsProfit ? '+' : ''}
              {yuzdeSabit(playerPnl, seciliParaDili())}
            </Text>
          ) : (
            <Text style={[styles.pnlValue, { color: r('solukIkincil', K.white40) }]}>-</Text>
          )}
        </View>
      </View>
    </View>
  );
};

export default memo(SignalCardItem);

const useStyles = ekranStili(r => ({
  card: {
    borderRadius: moderateScale(16),
    padding: moderateScale(12),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(12),
  },
  statusBadge: {
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(3),
    borderRadius: moderateScale(6),
  },
  statusText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
  assetsRow: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  assetText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: r('soluk', K.white60),
  },
  datesRow: {
    flexDirection: 'row',
    marginBottom: verticalScale(12),
  },
  dateCol: {
    flex: 1,
  },
  dateColRight: {
    alignItems: 'flex-end',
  },
  dateLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: r('solukIkincil', K.white40),
    marginBottom: verticalScale(4),
  },
  dateValue: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
  },
  pnlRow: {
    flexDirection: 'row',
    paddingTop: verticalScale(12),
    borderTopWidth: 1,
    borderTopColor: r('cizgi', K.white5),
  },
  pnlCol: {
    flex: 1,
  },
  pnlColRight: {
    alignItems: 'flex-end',
  },
  pnlLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: r('solukIkincil', K.white40),
    marginBottom: verticalScale(4),
  },
  pnlValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
  },
}));
