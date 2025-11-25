import { View } from 'react-native';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import LineChart from './LineChart';
import ActionPanel from './Action';
import Spacer from '../../components/Spacer';
import { verticalScale } from '../../utils/metrics';

const MarketScreen = () => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'market' });
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader />
      <Spacer height={verticalScale(30)} />
      <LineChart />
      <Spacer height={verticalScale(16)} />
      <ActionPanel />
    </View>
  );
};

export default MarketScreen;
