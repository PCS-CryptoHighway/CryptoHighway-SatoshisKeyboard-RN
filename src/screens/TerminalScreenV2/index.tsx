import { StyleSheet, View } from 'react-native';
import TerminalHeader from './components/TerminalHeader';
import FilterBar from './components/FilterBar';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import InformationDisplay from '../TerminalScreen/Contents/MerchantContent/components/InformationDisplay';
import Action from '../TerminalScreen/Contents/MerchantContent/components/Action';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TerminalScreenV2 = () => {
  const { theme } = useTheme();
  const backgroundColor = theme.colors.background2;
  const { top } = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.container,
        { backgroundColor, paddingTop: top + verticalScale(16) },
      ]}
    >
      <View style={styles.content}>
        <TerminalHeader />
        <Spacer height={verticalScale(8)} />
        <FilterBar />
        <Spacer height={verticalScale(8)} />
        <InformationDisplay />
      </View>
      <Action />
    </View>
  );
};

export default TerminalScreenV2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(16),
  },
  content: {
    flex: 1,
  },
});
