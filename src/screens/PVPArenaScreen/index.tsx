import { Text, View } from 'react-native';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

const PVPArenaScreen = () => {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Text>PVPArena</Text>
    </View>
  );
};

export default PVPArenaScreen;
