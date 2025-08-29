import { Text, View } from 'react-native';
import AppContainer from '../../components/AppContainer';
import styles from './styles';

const GameScreen = () => {
  return (
    <AppContainer>
      <View style={styles.container}>
        <Text>GameScreen</Text>
      </View>
    </AppContainer>
  );
};

export default GameScreen;
