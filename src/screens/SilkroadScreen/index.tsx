import { View } from 'react-native';
import AppContainer from '../../components/AppContainer';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import Caravan from './Caravan';
import React from 'react';
import Merchant from './Merchant';

const SilkroadScreen = () => {
  return (
    <AppContainer style={{ paddingBottom: 0 }}>
      <SubHeader />
      <View style={styles.container}>
        <Caravan />
        <Merchant />
      </View>
    </AppContainer>
  );
};

export default SilkroadScreen;
