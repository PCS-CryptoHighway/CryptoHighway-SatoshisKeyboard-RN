import { Text, View } from 'react-native';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

const MergeFallScreen = () => {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Text>MergeFall</Text>
    </View>
  );
};

export default MergeFallScreen;
