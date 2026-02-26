import { useState, useMemo } from 'react';
import { View } from 'react-native';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import FilterPickers from './FilterPickers';
import LeaderboardTable from './LeaderboardTable';
import {
  LeaderboardPeriod,
  LeaderboardTitle,
} from '../../services/leaderboard/leaderboard.types';
import BackHeader from '../../components/BackHeader';
import { useTranslation } from 'react-i18next';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import Spacer from '../../components/Spacer';
import { verticalScale } from '../../utils/metrics';

const DEFAULT_TITLE: LeaderboardTitle = 'wallet';
const DEFAULT_PERIOD: LeaderboardPeriod = 'ALL_TIME';

const LeaderboardScreen = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { goBack } = useAppNavigation();
  const [selectedTitle, setSelectedTitle] =
    useState<LeaderboardTitle>(DEFAULT_TITLE);
  const [selectedPeriod, setSelectedPeriod] =
    useState<LeaderboardPeriod>(DEFAULT_PERIOD);

  const allowedPeriods = useMemo<LeaderboardPeriod[]>(() => {
    if (selectedTitle === 'wallet') {
      return ['ALL_TIME'];
    }
    return ['DAILY', 'WEEKLY', 'MONTHLY', 'ALL_TIME'];
  }, [selectedTitle]);

  const handleGameChange = (nextTitle: LeaderboardTitle) => {
    setSelectedTitle(nextTitle);
    if (nextTitle === 'wallet') {
      setSelectedPeriod('ALL_TIME');
    } else if (selectedPeriod === 'ALL_TIME') {
      setSelectedPeriod('DAILY');
    }
  };

  const handleRangeChange = (nextPeriod: LeaderboardPeriod) => {
    setSelectedPeriod(nextPeriod);
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <BackHeader title={t('leaderboard.title')} onPress={goBack} />
      <Spacer height={verticalScale(16)} />
      <FilterPickers
        selectedRange={selectedPeriod}
        selectedGame={selectedTitle}
        rangeOptions={allowedPeriods}
        onRangeChange={handleRangeChange}
        onGameChange={handleGameChange}
      />
      <LeaderboardTable title={selectedTitle} period={selectedPeriod} />
    </View>
  );
};

export default LeaderboardScreen;
