import { View } from 'react-native';
import TerminalHeader from './components/TerminalHeader';
import FilterBar from './components/FilterBar';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import Spacer from '../../components/Spacer';
import { verticalScale } from '../../utils/metrics';

const TerminalScreenV2 = () => {
  const { theme } = useTheme();
  const backgroundColor = theme.colors.background2;
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <TerminalHeader />
      <Spacer height={verticalScale(16)} />
      <FilterBar />
    </View>
  );
};

export default TerminalScreenV2;
