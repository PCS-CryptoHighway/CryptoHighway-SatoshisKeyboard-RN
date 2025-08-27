import { View } from 'react-native';
import AppContainer from '../../components/AppContainer';
import Logo from '../../components/Logo';
import { horizontalScale } from '../../utils/metrics';
import styles from './styles';
import React from 'react';

const WelcomeScreen = () => {
  return (
    <AppContainer>
      <View style={styles.container}>
        <Logo size={horizontalScale(100)} style={styles.logo} />
      </View>
    </AppContainer>
  );
};

export default React.memo(WelcomeScreen);
