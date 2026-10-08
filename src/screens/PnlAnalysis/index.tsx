import { View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import BackHeader from '../../components/BackHeader';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useTranslation } from 'react-i18next';
import Filter from './components/Filter';
import { useState } from 'react';
import { useUnifiedPnl } from './hooks/useUnifiedPnl';
import { Text, ActivityIndicator } from 'react-native';
import { ekranStili, useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import {
  PnlFilterList,
  PnlFilterType,
  PositionFilterList,
  PositionFilterType,
} from './types';
import Spacer from '../../components/Spacer';
import PnlCard from './components/PnlCard';
import { seciliParaDili, yuzdeSabit } from '../../sk/sayi/sayi';
import { p1xMetni } from '../../sk/para/sanalDolar';
import { bilinenMetin } from '../../sk/sifir/yokluk';

const PnlAnalysis = () => {
  const r = useRenk();
  const styles = useStyles();
  const { goBack } = useAppNavigation();
  const { t } = useTranslation();
  const [activePnlFilter, setActivePnlFilter] = useState<PnlFilterType>('all');
  const [activePositionFilter, setActivePositionFilter] =
    useState<PositionFilterType>('all');

  const {
    data: unifiedData,
    isLoading,
    isError,
  } = useUnifiedPnl(activePnlFilter);

  // Formatting helpers
  // Bakiye ve PnL P1X defteridir (Server `p1xelScore.service.ts`: `p1xBalance`, `craftedP1x`;
  // 100 P1X = $1) → `p1xMetni`. Okunamazsa 0 değil (RN-okunamaz): "—", "$0.00" değil.
  const formatCurrency = (val: number | undefined) =>
    bilinenMetin(val, v => p1xMetni(v, seciliParaDili()));

  const formatPercentage = (
    val: number | undefined,
    trend: string | undefined,
  ) => {
    if (!val) return yuzdeSabit(0, seciliParaDili());
    const sign = trend === 'negative' ? '-' : trend === 'positive' ? '+' : '';
    return `${sign}${yuzdeSabit(Math.abs(val), seciliParaDili())}`;
  };
  return (
    <View style={styles.container}>
      <BackHeader title={t('pnlAnalysis.title')} onPress={goBack} />
      <View style={styles.content}>
        <Filter
          activeFilter={activePnlFilter}
          setActiveFilter={setActivePnlFilter}
          filters={PnlFilterList}
        />
        <Spacer height={verticalScale(16)} />
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color={r('metin', K.white)}
            style={styles.centerLoading}
          />
        ) : isError ? (
          <Text style={styles.errorText}>{t('common.error')}</Text>
        ) : (
          <View>
            <View style={styles.row}>
              <PnlCard
                title={t('pnlAnalysis.pnl.balance')}
                value={formatCurrency(unifiedData?.balance.value)}
                percentage={`Gold: ${
                  unifiedData?.balance.goldValue?.toFixed(2) ?? '0.00'
                }`}
              />
              <PnlCard
                title={t('pnlAnalysis.pnl.totalPnl')}
                value={formatCurrency(unifiedData?.totalPnl.value)}
                percentage={formatPercentage(
                  unifiedData?.totalPnl.percentage,
                  unifiedData?.totalPnl.trend,
                )}
              />
            </View>
            <Spacer height={verticalScale(12)} />
            <View style={styles.row}>
              <PnlCard
                title={t('pnlAnalysis.pnl.unrealizedPnl')}
                value={formatCurrency(unifiedData?.unrealizedPnl.value)}
                percentage={formatPercentage(
                  unifiedData?.unrealizedPnl.percentage,
                  unifiedData?.unrealizedPnl.trend,
                )}
              />
              <PnlCard
                title={t('pnlAnalysis.pnl.realizedPnl')}
                value={formatCurrency(unifiedData?.realizedPnl.value)}
                percentage={formatPercentage(
                  unifiedData?.realizedPnl.percentage,
                  unifiedData?.realizedPnl.trend,
                )}
              />
            </View>
          </View>
        )}
        <Spacer height={verticalScale(34)} />
        <Filter
          activeFilter={activePositionFilter}
          setActiveFilter={setActivePositionFilter}
          filters={PositionFilterList}
        />
      </View>
    </View>
  );
};

export default PnlAnalysis;

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(16),
  },
  content: {
    flex: 1,
    paddingVertical: verticalScale(16),
  },
  row: {
    flexDirection: 'row',
    gap: moderateScale(12),
  },
  centerLoading: {
    marginTop: verticalScale(50),
  },
  errorText: {
    color: r('zarar', K.error),
    textAlign: 'center',
    marginTop: verticalScale(50),
    fontFamily: 'Inter-Medium',
  },
}));
