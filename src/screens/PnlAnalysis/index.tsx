import { StyleSheet, View } from 'react-native';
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
import {
  PnlFilterList,
  PnlFilterType,
  PositionFilterList,
  PositionFilterType,
} from './types';
import Spacer from '../../components/Spacer';
import PnlCard from './components/PnlCard';

const PnlAnalysis = () => {
  const { goBack } = useAppNavigation();
  const { t } = useTranslation();
  const [activePnlFilter, setActivePnlFilter] = useState<PnlFilterType>('all');
  const [activePositionFilter, setActivePositionFilter] =
    useState<PositionFilterType>('all');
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
        <View style={styles.row}>
          <PnlCard
            title={t('pnlAnalysis.pnl.balance')}
            value="$0,00"
            percentage="0"
          />
          <PnlCard
            title={t('pnlAnalysis.pnl.totalPnl')}
            value="$0,00"
            percentage="0%"
          />
        </View>
        <Spacer height={verticalScale(12)} />
        <View style={styles.row}>
          <PnlCard
            title={t('pnlAnalysis.pnl.unRealizedPnl')}
            value="$0,00"
            percentage="0%"
          />
          <PnlCard
            title={t('pnlAnalysis.pnl.realizedPnl')}
            value="$0,00"
            percentage="0%"
          />
        </View>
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

const styles = StyleSheet.create({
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
});
