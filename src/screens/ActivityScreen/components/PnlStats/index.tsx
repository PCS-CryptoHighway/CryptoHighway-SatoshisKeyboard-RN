import { Pressable, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { Icon } from '../../../../components/Icon';
import Spacer from '../../../../components/Spacer';
import Pnl24h from './Pnl24h';
import Pnl7d from './Pnl7d';
import { usePnL } from '../../hooks/usePnL';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useTranslation } from 'react-i18next';

const PnlStats = () => {
  const r = useRenk();
  const styles = useStyles();
  const { t } = useTranslation();
  const { data } = usePnL();

  // Determine percentage values
  // If loading, show 0 or maybe a loader if desired, but user didn't ask for loader.
  // Let's show 0.00% or empty if loading.
  // Maybe better to show existing UI with 0 if loading to avoid layout shift.
  const pnl24h = data?.pnl24h.percentage || 0;
  const pnl7d = data?.pnl7d.percentage || 0;
  const { navigateTo } = useAppNavigation();

  return (
    <Pressable
      style={styles.container}
      onPress={() => navigateTo('PnlAnalysis')}
    >
      <Icon name="chart" height={16} width={16} />
      <Spacer width={horizontalScale(2)} />
      <Text style={styles.title}>{t('activity.pnl.title')}</Text>
      <Spacer width={horizontalScale(24)} />
      <Text style={styles.pnlText}>{t('activity.pnl.range24h')}</Text>
      <Spacer width={horizontalScale(8)} />
      <Pnl24h percentage={pnl24h} />
      <Spacer width={horizontalScale(8)} />
      <View style={styles.dot} />
      <Spacer width={horizontalScale(8)} />
      <Text style={styles.pnlText}>{t('activity.pnl.range7d')}</Text>
      <Spacer width={horizontalScale(8)} />
      <Pnl7d percentage={pnl7d} />
      <View style={styles.flex} />
      <Icon name="right" height={16} width={16} color={r('solukIkincil', K.white20)} />
    </Pressable>
  );
};

export default PnlStats;

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    marginHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(12),
    backgroundColor: r('kart', K.aFFFFFF_05),
    borderRadius: 14,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: r('vurgu', K.cyan),
  },
  pnlText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: r('soluk', K.white60),
  },
  dot: {
    width: horizontalScale(4),
    height: horizontalScale(4),
    borderRadius: 8,
    backgroundColor: r('cizgi', K.white20),
  },
  flex: {
    flex: 1,
  },
}));
