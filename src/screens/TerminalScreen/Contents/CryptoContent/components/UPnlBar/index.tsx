import { useTranslation } from 'react-i18next';
import React from 'react';
import {
  Pressable,
  Text,
  View,
} from 'react-native';
import { BAYAT_GORUNURLUK, yasSatiri } from '../../../../../../services/market/pnlYasi';
import { useUnrealizedPnl } from '../../../../../../hook/useUnrealizedPnl';
import { useMarketFeed } from '../../../../../../hook/market/market.hook';
import { IPosition } from '../../../../../../services/market/market.types';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../../utils/metrics';
import { useMemo } from 'react';
import {
  ekranStili,
  useRenk,
  type RenkFn,
} from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { p1xIsaretli, p1xMetni, seciliParaDili } from '../../../../../../sk/para/sanalDolar';

// ── Color logic ──────────────────────────────────────────
const getPnlColor = (pnl: number, r: RenkFn) => {
  if (pnl === 0) return r('soluk', K.aFFFFFF_50);
  if (pnl > 0) return r('kazanc', K.success);
  return r('zarar', K.hFF3B30);
};

const getBgColor = (pnl: number, r: RenkFn) => {
  if (pnl === 0) return r('kart', K.aFFFFFF_03);
  if (pnl > 0) return r('kazanc', K.a32D77E_06, 0.06);
  return r('zarar', K.aFF3B30_06, 0.06);
};

// uPNL equity akışından gelir ve P1X defteridir (`equity.wire.ts`; 100 P1X = $1).
const formatPnl = (pnl: number): string =>
  pnl === 0 ? p1xMetni(0, seciliParaDili()) : p1xIsaretli(pnl, seciliParaDili());

// ── Props ────────────────────────────────────────────────
interface UPnlBarProps {
  onPress: () => void;
}

const UPnlBar = ({ onPress }: UPnlBarProps) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const { unrealizedPnlUsd, hasPositions, yas } = useUnrealizedPnl();
  const { data: positionsData } = useMarketFeed('positions');

  // Get open positions count
  const openCount = useMemo(() => {
    if (!positionsData?.pages) return 0;
    return positionsData.pages.reduce(
      (sum, page) => sum + (page.data as IPosition[]).length,
      0,
    );
  }, [positionsData]);

  // Don't render if no open positions
  if (!hasPositions || openCount === 0) return null;

  const pnl = parseFloat(unrealizedPnlUsd) || 0;
  const pnlColor = getPnlColor(pnl, r);
  const bgColor = getBgColor(pnl, r);
  // X165 · KARAR 153 K3: SK_1 toplamı > 5 sn eskiyse soluk + «son görülen · N sn».
  const satir = yasSatiri(yas);

  return (
    <Pressable
      style={[styles.container, { backgroundColor: bgColor }]}
      onPress={onPress}
    >
      <Text style={styles.label}>uPNL</Text>
      <Text
        style={[styles.value, { color: pnlColor }, satir ? styles.bayat : null]}
        testID={satir ? 'pnl-soluk' : undefined}
      >
        {formatPnl(pnl)}
      </Text>
      {satir ? (
        <Text style={styles.yas} numberOfLines={1} testID="pnl-yas">
          {satir}
        </Text>
      ) : null}
      <View style={styles.spacer} />
      <Text style={styles.openCount}>
        {t('upnlBar.openCount', { count: openCount })}
      </Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
};

export default React.memo(UPnlBar);

// ── Styles ───────────────────────────────────────────────
const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(8),
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(8),
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    color: r('soluk', K.aFFFFFF_50),
  },
  value: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    marginLeft: horizontalScale(8),
  },
  bayat: {
    opacity: BAYAT_GORUNURLUK,
  },
  yas: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: r('soluk', K.aFFFFFF_50),
    marginLeft: horizontalScale(8),
  },
  spacer: {
    flex: 1,
  },
  openCount: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.aFFFFFF_40),
  },
  chevron: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(10),
    color: r('solukIkincil', K.aFFFFFF_30),
    marginLeft: horizontalScale(4),
  },
}));
