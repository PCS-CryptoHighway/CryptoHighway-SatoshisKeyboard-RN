import { StyleSheet, View } from 'react-native';
import TerminalHeader from './components/TerminalHeader';
import FilterBar from './components/FilterBar';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import InformationDisplay from './components/InformationDisplay';
import Action from './components/Action';

const TerminalScreenV2 = () => {
  const { theme } = useTheme();
  const backgroundColor = theme.colors.background2;
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <TerminalHeader />
      <FilterBar />
      <Spacer height={verticalScale(8)} />
      <InformationDisplay />
      <Action />
    </View>
  );
};

export default TerminalScreenV2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
});
