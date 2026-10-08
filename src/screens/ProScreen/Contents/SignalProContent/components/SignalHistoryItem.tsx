import React, { memo, useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ICurrentSignal, ISignalAsset } from '../../../../TerminalScreen/Contents/SignalContent/services/signal.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import { oranMetni, seciliParaDili } from '../../../../../sk/sayi/sayi';

type SignalHistoryItemProps = {
  signal: ICurrentSignal;
};

const SignalHistoryItem = ({ signal }: SignalHistoryItemProps) => {
  const r = useRenk();
  const styles = useStyles();
  const { i18n, t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const toggleExpand = useCallback(() => {
    setExpanded(prev => !prev);
  }, []);

  const formattedDate = useMemo(() => {
    return new Date(signal.createdAt).toLocaleDateString(i18n.language, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }, [signal.createdAt, i18n.language]);

  const variableAssets = useMemo(() => {
    return signal.assets
      .filter((a: ISignalAsset) => a.symbol.toUpperCase() !== 'USDT')
      .sort((a: ISignalAsset, b: ISignalAsset) => b.percentage - a.percentage);
  }, [signal.assets]);

  return (
    <Pressable
      onPress={toggleExpand}
      style={[styles.card, { backgroundColor: r('kart', K.cardBg) }]}
    >
      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryLeft}>
          <Text style={[styles.date, { color: r('solukIkincil', K.white40) }]}>
            {formattedDate}
          </Text>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: r('vurgu', K.cyan) }]}>
              {signal.truePositionLabel}
            </Text>
            <Text style={[styles.trend, { color: r('soluk', K.white60) }]}>
              {signal.marketTrend}
            </Text>
          </View>
        </View>
        <View style={styles.pillsRow}>
          {variableAssets.slice(0, 3).map((asset: ISignalAsset) => (
            <View
              key={asset.id}
              style={[styles.pill, { backgroundColor: r('girdi', K.white5) }]}
            >
              <Text style={styles.pillText}>
                {asset.symbol.toUpperCase()} {oranMetni(asset.percentage, seciliParaDili())}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Expanded detail */}
      {expanded && (
        <View style={styles.detail}>
          <View style={styles.divider} />

          <View style={styles.detailSection}>
            <Text style={[styles.detailLabel, { color: r('solukIkincil', K.white40) }]}>
              {t('signal.currentMarket')}
            </Text>
            <Text style={[styles.detailValue, { color: r('metin', K.white2) }]}>
              {signal.currentMarket}
            </Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={[styles.detailLabel, { color: r('solukIkincil', K.white40) }]}>
              {t('signal.mediumTermProbability')}
            </Text>
            <Text style={[styles.detailValue, { color: r('metin', K.white2) }]}>
              {signal.mediumTermProbability} ({signal.mtpiValue})
            </Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={[styles.detailLabel, { color: r('solukIkincil', K.white40) }]}>
              {t('signal.longTermProbability')}
            </Text>
            <Text style={[styles.detailValue, { color: r('metin', K.white2) }]}>
              {signal.longTermProbability} ({signal.ltpiValue})
            </Text>
          </View>

          <View style={styles.allAssetsRow}>
            {signal.assets.map((asset: ISignalAsset) => (
              <View
                key={asset.id}
                style={[styles.assetPill, { backgroundColor: r('girdi', K.white5) }]}
              >
                <Text style={styles.assetPercent}>%{asset.percentage}</Text>
                <Text style={styles.assetSymbol}>
                  {asset.symbol.toUpperCase() === 'USDT'
                    ? t('pro.signal.cash')
                    : asset.symbol.toUpperCase()}
                </Text>
              </View>
            ))}
          </View>

          {signal.description ? (
            <Text style={[styles.description, { color: r('soluk', K.white60) }]}>
              {signal.description}
            </Text>
          ) : null}
        </View>
      )}
    </Pressable>
  );
};

export default memo(SignalHistoryItem);

const useStyles = ekranStili(r => ({
  card: {
    borderRadius: moderateScale(16),
    padding: moderateScale(12),
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  summaryLeft: {
    flex: 1,
    gap: verticalScale(4),
  },
  date: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
  },
  trend: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
  },
  pillsRow: {
    flexDirection: 'row',
    gap: horizontalScale(4),
  },
  pill: {
    paddingHorizontal: horizontalScale(6),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(4),
  },
  pillText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: r('soluk', K.white60),
  },
  detail: {
    marginTop: verticalScale(8),
  },
  divider: {
    height: 1,
    backgroundColor: r('cizgi', K.white5),
    marginBottom: verticalScale(12),
  },
  detailSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(8),
  },
  detailLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
  },
  detailValue: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
  },
  allAssetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(6),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(8),
  },
  assetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(6),
  },
  assetPercent: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    color: r('metin', K.white),
  },
  assetSymbol: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: r('soluk', K.white60),
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
  },
}));
