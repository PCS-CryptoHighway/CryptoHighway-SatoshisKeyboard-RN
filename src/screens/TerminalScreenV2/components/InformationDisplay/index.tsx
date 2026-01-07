import { StyleSheet, View } from 'react-native';
import BaseAsset from './BaseAsset';
import { COLORS } from '../../../../theme/colors';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import Display from './Display';
import { Icon } from '../../../../components/Icon';
import QuoteAsset from './QuoteAsset';
import ItemDescription from './ItemDescription';

const InformationDisplay = () => {
  const { theme } = useTheme();
  return (
    <>
      <View style={[styles.topContainer, { backgroundColor: COLORS.surface2 }]}>
        <BaseAsset />
        <Display />
      </View>
      <View style={styles.swapContainer}>
        <Icon name="swap-buy" height={24} width={24} />
      </View>
      <View
        style={[styles.bottomContainer, { backgroundColor: COLORS.surface2 }]}
      >
        <QuoteAsset />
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
