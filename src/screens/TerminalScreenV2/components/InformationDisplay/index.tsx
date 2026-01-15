import { StyleSheet, View, Pressable } from 'react-native';
import PayAsset from './PayAsset';
import { COLORS } from '../../../../theme/colors';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import Display from './Display';
import { Icon } from '../../../../components/Icon';
import ReceiveAsset from './ReceiveAsset';
import ItemDescription from './ItemDescription';
import { useTerminalStore } from '../../store/terminalStore';

const InformationDisplay = () => {
  const { theme } = useTheme();
  const toggleTradeMode = useTerminalStore(s => s.toggleTradeMode);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  return (
    <>
      <View style={[styles.topContainer, { backgroundColor: COLORS.surface2 }]}>
        <PayAsset />
        <Display />
      </View>
      <Pressable style={styles.swapContainer} onPress={toggleTradeMode}>
        <Icon
          name={tradeMode === 'BUY' ? 'swap-buy' : 'swap-sell'}
          height={24}
          width={24}
        />
      </Pressable>
      <View
        style={[styles.bottomContainer, { backgroundColor: COLORS.surface2 }]}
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
    borderWidth: 1,
    borderColor: COLORS.white + '1A',
    borderRadius: 12,
  },
  swapContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -10.5,
    marginBottom: -10.5,
    zIndex: 10,
  },
  bottomContainer: {
    borderWidth: 1,
    borderColor: COLORS.white + '1A',
    borderRadius: 12,
  },
});
