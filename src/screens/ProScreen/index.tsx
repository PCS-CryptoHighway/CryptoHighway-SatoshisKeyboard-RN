import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import ProLockedScreen from './components/ProLockedScreen';

const ProScreen = () => {
  const isFocused = useIsFocused();

  return (
    <View style={styles.container}>
      {isFocused && <ProLockedScreen />}
    </View>
  );
};

export default React.memo(ProScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
});
