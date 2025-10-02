import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

type CurrencyCardProps = {
  currency: string;
  number: string;
  style?: StyleProp<ViewStyle>;
};

const CurrencyCard: React.FC<CurrencyCardProps> = ({
  currency,
  number,
  style,
}) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.surface },
        style,
      ]}
    >
      <Text style={[styles.text, { color: theme.colors.text.muted2 }]}>
        {currency}
      </Text>
      <Text style={[styles.text, { color: theme.colors.text.muted2 }]}>
        {number}
      </Text>
    </View>
  );
};

export default React.memo(CurrencyCard);

const styles = StyleSheet.create({
  container: {
    width: horizontalScale(40),
    height: verticalScale(30),
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  text: {
    fontFamily: 'DM-Sans-Medium',
    fontSize: moderateScale(10),
  },
});
