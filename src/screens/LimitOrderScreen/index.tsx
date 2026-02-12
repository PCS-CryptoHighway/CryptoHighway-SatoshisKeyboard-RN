import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import Action from './Action';
import Header from './Header';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import OrderSummary from './OrderSummary';
import { COLORS } from '../../theme/colors';
import LimitForm from './LimitForm';
import Spacer from '../../components/Spacer';
const LimitOrderScreen = () => {
  const { theme } = useTheme();
  const backgroundColor = theme.colors.background2;
  const { goBack } = useAppNavigation();
  const { top } = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor, paddingTop: top, paddingBottom: verticalScale(16) },
      ]}
    >
      <View style={styles.mainContainer}>
        <Header />
        <Spacer height={verticalScale(16)} />
        <LimitForm />
        <View style={styles.separator} />
        <OrderSummary />
      </View>
      <Action />
    </View>
  );
};

export default LimitOrderScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mainContainer: {
    flex: 1,
  },
  separator: {
    marginVertical: verticalScale(28),
    marginHorizontal: horizontalScale(24),
    height: horizontalScale(1),
    backgroundColor: COLORS.white10,
  },
});
