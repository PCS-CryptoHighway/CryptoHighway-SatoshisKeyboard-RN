import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import React from 'react';
import LeftCard from './LeftCard';
import Signal from '../../assets/icons/signal.svg';
import Ellipse from '../../assets/icons/ellipse.svg';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import CurrencyCard from './CurrencyCard';

type SubHeaderProps = {
  style?: StyleProp<ViewStyle>;
};

const SubHeader: React.FC<SubHeaderProps> = ({ style }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, style]}>
      <View
        style={{
          flexDirection: 'row',
          paddingVertical: verticalScale(3),
          gap: horizontalScale(8),
        }}
      >
        <LeftCard
          icon={
            <Signal
              fill={theme.colors.text.muted2}
              width={horizontalScale(13)}
              height={horizontalScale(13)}
            />
          }
          number="+097"
        />
        <LeftCard
          icon={
            <Ellipse
              fill={theme.colors.text.muted2}
              width={horizontalScale(8)}
              height={horizontalScale(8)}
            />
          }
          number="587"
        />
      </View>
      <View style={{ flexDirection: 'row' }}>
        <CurrencyCard
          style={{
            ...styles.border,
            borderRightColor: theme.colors.text.muted2,
          }}
          currency="USD"
          number="999K"
        />
        <CurrencyCard
          style={{
            ...styles.border,
            borderRightColor: theme.colors.text.muted2,
          }}
          currency="PCS"
          number="1.25K"
        />
        <CurrencyCard
          style={{
            ...styles.border,
            borderRightColor: theme.colors.text.muted2,
          }}
          currency="USDT"
          number="2.15K"
        />
        <CurrencyCard currency="P1X" number="2.57K" />
      </View>
    </View>
  );
};

export default React.memo(SubHeader);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    paddingLeft: horizontalScale(16),
    justifyContent: 'space-between',
    height: verticalScale(30),
  },
  border: {
    borderRightWidth: 1,
  },
});
