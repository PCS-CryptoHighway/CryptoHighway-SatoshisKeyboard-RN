import { Text, View } from 'react-native';
import AppContainer from '../../components/AppContainer';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';

const MarketScreen = () => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'market' });
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader />
    </View>
  );
};

export default MarketScreen;
