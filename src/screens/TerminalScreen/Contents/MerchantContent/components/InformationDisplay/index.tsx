import { StyleSheet, View, Pressable } from 'react-native';
import PayAsset from './PayAsset';
import { useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import Display from './Display';
import { Icon } from '../../../../../../components/Icon';
import ReceiveAsset from './ReceiveAsset';
import ItemDescription from './ItemDescription';
import { useTerminalStore } from '../../../../store/terminalStore';
import { verticalScale } from '../../../../../../utils/metrics';

const InformationDisplay = () => {
  const r = useRenk();
  const toggleTradeMode = useTerminalStore(s => s.toggleTradeMode);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  return (
    <>
      <View style={[styles.topContainer, { backgroundColor: r('kart', K.black20) }]}>
        <PayAsset />
        <Display />
      </View>
      <Pressable style={styles.swapContainer} onPress={toggleTradeMode}>
        <Icon
          name={tradeMode === 'BUY' ? 'swap-buy' : 'swap-sell'}
          height={32}
          width={32}
        />
      </Pressable>
      <View
        style={[styles.bottomContainer, { backgroundColor: r('kart', K.black20) }]}
      >
        <ReceiveAsset />
        <ItemDescription />
      </View>
    </>
  );
};

export default InformationDisplay;

const styles = StyleSheet.create({
  topContainer: {
    borderRadius: 12,
  },
  swapContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: -verticalScale(14),
    zIndex: 10,
  },
  bottomContainer: {
    borderRadius: 12,
  },
});
