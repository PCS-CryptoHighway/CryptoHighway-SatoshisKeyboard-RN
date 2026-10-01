import { View } from 'react-native';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import styles from './styles';
import React from 'react';

export default function CryptoHighwayScreen() {
  const r = useRenk();
  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      {/* <SubHeader style={{ paddingLeft: horizontalScale(16) }} />
      <TimeMachine />
      <HighwayStore /> */}
    </View>
  );
}
