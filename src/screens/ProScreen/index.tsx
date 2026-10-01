import React from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import ProLockedScreen from './components/ProLockedScreen';
import { ekranStili, useSkIcinde } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import SkProGovde from '../../sk/ekran/ekranlar/SkProGovde';

/**
 * Pro. Classic: 1.3'ün kilitli matris ekranı (aynen). SK: Pro dünyasının
 * kökü — MARKET OPS · BLOCKCHAIN (A-12 · plan §0.3 Pro KARAR'ları).
 */
const ProScreen = () => {
  const styles = useStyles();
  const isFocused = useIsFocused();
  const sk = useSkIcinde();

  if (sk) return <SkProGovde />;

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
