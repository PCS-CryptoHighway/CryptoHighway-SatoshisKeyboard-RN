import React from 'react';
import { StyleSheet, View } from 'react-native';
import { verticalScale } from '../../../../../utils/metrics';
import InformationDisplay from './InformationDisplay';
import Action from './Action';

const MerchantTradePanel = () => {
  return (
    <View style={styles.container}>
      <View style={styles.infoArea}>
        <InformationDisplay />
      </View>
      <Action />
    </View>
  );
};

export default React.memo(MerchantTradePanel);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  infoArea: {
    marginTop: verticalScale(8),
  },
});
