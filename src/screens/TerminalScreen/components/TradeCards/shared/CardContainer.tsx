import React from 'react';
import { View, StyleSheet } from 'react-native';
import { moderateScale } from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';

type CardContainerProps = {
  children: React.ReactNode;
};

const CardContainer = ({ children }: CardContainerProps) => (
  <View style={styles.container}>{children}</View>
);

export default React.memo(CardContainer);

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(16),
    padding: moderateScale(12),
  },
});
