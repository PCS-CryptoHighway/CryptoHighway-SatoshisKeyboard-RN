import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

const PVPArenaScreen = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Text>{t('pvpArena.title')}</Text>
    </View>
  );
};

export default PVPArenaScreen;
