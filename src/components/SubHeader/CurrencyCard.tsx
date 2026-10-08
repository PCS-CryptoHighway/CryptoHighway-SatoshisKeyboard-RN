import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { kurEtiketi } from '../../sk/para/kurAdi';

type CurrencyCardProps = {
  currency: string;
  number: string;
  style?: StyleProp<ViewStyle>;
  currencyColor?: string;
  numberColor?: string;
};

const CurrencyCard: React.FC<CurrencyCardProps> = ({
  currency,
  number,
  style,
  currencyColor,
  numberColor,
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
      <Text
        style={[
          styles.text,
          { color: currencyColor ?? theme.colors.text.muted2 },
        ]}
      >
        {kurEtiketi(currency)}
      </Text>
      <Text
        style={[
          styles.text,
          { color: numberColor ?? theme.colors.text.muted2 },
        ]}
      >
        {number}
      </Text>
    </View>
  );
};

export default React.memo(CurrencyCard);

const styles = StyleSheet.create({
  container: {
    minWidth: horizontalScale(52),
    paddingHorizontal: horizontalScale(6),
    height: verticalScale(30),
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  text: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
  },
});
