// TODO: project-template taşınacak
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../utils/metrics';

type FormErrorProps = {
  error: string;
};

export const FormError: React.FC<FormErrorProps> = ({ error }) => {
  const { theme } = useTheme();
  return (
    <Text style={[styles.inputErrorText, { color: theme.colors.error }]}>
      {error}
    </Text>
  );
};

const styles = StyleSheet.create({
  inputErrorText: {
    fontSize: moderateScale(12),
    marginLeft: horizontalScale(4),
    marginTop: -verticalScale(10),
    textAlign: 'left',
    alignSelf: 'flex-start',
  },
});
