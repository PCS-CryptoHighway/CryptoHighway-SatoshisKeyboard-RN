import React from 'react';
import { View } from 'react-native';
import { moderateScale } from '../../../../../utils/metrics';
import { ekranStili } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

type CardContainerProps = {
  children: React.ReactNode;
};

const CardContainer = ({ children }: CardContainerProps) => {
  const styles = useStyles();
  return <View style={styles.container}>{children}</View>;
};

export default React.memo(CardContainer);

const useStyles = ekranStili(r => ({
  container: {
    backgroundColor: r('kart', K.cardBg),
    borderRadius: moderateScale(16),
    padding: moderateScale(12),
  },
}));
