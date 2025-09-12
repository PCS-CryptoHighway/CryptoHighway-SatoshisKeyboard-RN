import React from 'react';
import { StyleProp, StyleSheet, Text, TextStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, moderateScale } from '../../utils/metrics';

type FormErrorProps = {
  error: string;
  style?: StyleProp<TextStyle>;
};

export const FormError: React.FC<FormErrorProps> = ({ error, style }) => {
  const { theme } = useTheme();
  return (
    <Text style={[styles.inputErrorText, { color: theme.colors.error }, style]}>
      {error}
    </Text>
  );
};

const styles = StyleSheet.create({
  inputErrorText: {
    fontSize: moderateScale(12),
    marginLeft: horizontalScale(4),
    textAlign: 'left',
    alignSelf: 'flex-start',
  },
});
