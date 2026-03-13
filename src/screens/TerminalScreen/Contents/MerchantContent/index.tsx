import React from 'react';
import { StyleSheet, View } from 'react-native';
import { verticalScale } from '../../../../utils/metrics';
import MerchantTradePanel from './components/MerchantTradePanel';
import { useMerchantContentController } from './hooks/useMerchantContentController';

const MerchantContent = () => {
  useMerchantContentController();

  return (
    <View style={styles.container}>
      <View style={styles.panelWrap}>
        <MerchantTradePanel />
      </View>
    </View>
  );
};

export default React.memo(MerchantContent);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: verticalScale(8),
  },
  panelWrap: {
    flex: 1,
  },
});
