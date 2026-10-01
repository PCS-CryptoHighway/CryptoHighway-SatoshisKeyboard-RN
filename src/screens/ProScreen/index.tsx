import React from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import ProLockedScreen from './components/ProLockedScreen';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

const ProScreen = () => {
  const styles = useStyles();
  const isFocused = useIsFocused();

  return (
    <View style={styles.container}>
      {isFocused && <ProLockedScreen />}
    </View>
  );
};

export default React.memo(ProScreen);

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    backgroundColor: r('zemin', K.dark),
  },
}));
