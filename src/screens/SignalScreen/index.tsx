import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { View, Text } from 'react-native';
import styles from './styles';

const SignalScreen = () => {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Text>Signal</Text>
    </View>
  );
};

export default SignalScreen;
