import { View } from 'react-native';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import SubHeader from '../../components/SubHeader';
import FilterPickers from './FilterPickers';
import LeaderboardTable from './LeaderboardTable';

const MergeFallScreen = () => {
  const { theme } = useTheme();

  const handleRangeChange = (range: string) => {
    console.log('Range changed:', range);
  };

  const handleGameChange = (game: string) => {
    console.log('Game changed:', game);
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader />
      <FilterPickers
        onRangeChange={handleRangeChange}
        onGameChange={handleGameChange}
      />
      <LeaderboardTable />
    </View>
  );
};

export default MergeFallScreen;
