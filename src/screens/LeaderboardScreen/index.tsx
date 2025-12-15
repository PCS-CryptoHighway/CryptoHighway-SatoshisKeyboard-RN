import { useState, useMemo } from 'react';
import { View } from 'react-native';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import SubHeader from '../../components/SubHeader';
import FilterPickers from './FilterPickers';
import LeaderboardTable from './LeaderboardTable';
import {
  LeaderboardPeriod,
  LeaderboardTitle,
} from '../../services/leaderboard/leaderboard.types';
import { horizontalScale } from '../../utils/metrics';

const DEFAULT_TITLE: LeaderboardTitle = 'wallet';
const DEFAULT_PERIOD: LeaderboardPeriod = 'ALL_TIME';

const LeaderboardScreen = () => {
  const { theme } = useTheme();
  const [selectedTitle, setSelectedTitle] =
    useState<LeaderboardTitle>(DEFAULT_TITLE);
  const [selectedPeriod, setSelectedPeriod] =
    useState<LeaderboardPeriod>(DEFAULT_PERIOD);

  const allowedPeriods = useMemo<LeaderboardPeriod[]>(() => {
    if (selectedTitle === 'wallet') {
      return ['ALL_TIME'];
    }
    return ['DAILY', 'WEEKLY', 'MOUNTHLY', 'ALL_TIME'];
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
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} />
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
