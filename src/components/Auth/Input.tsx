import React, { Fragment, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { FormError } from './FormError';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';

type InputProps = {
  error?: string;
  placeHolder: string;
  value: string;
  leftIcon?: (focused: boolean) => React.ReactNode;
  rightIcon?: React.ReactNode;
  onChange: (text: string) => void;
  secureTextEntry?: boolean;
};

export const Input: React.FC<InputProps> = ({
  error,
  placeHolder,
  value,
  leftIcon,
  rightIcon,
  onChange,
  secureTextEntry = false,
}) => {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  return (
    <Fragment>
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.text.muted,
          },
          isFocused && { borderColor: theme.colors.primary },
          error && { borderColor: theme.colors.error },
        ]}
      >
        {leftIcon?.(isFocused)}
        <TextInput
          style={[styles.input, { color: theme.colors.text.muted }]}
          placeholder={placeHolder}
          placeholderTextColor={theme.colors.text.muted}
          value={value}
          onChangeText={onChange}
          autoCapitalize="none"
          secureTextEntry={secureTextEntry}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {rightIcon}
      </View>
      {error && <FormError error={error} />}
    </Fragment>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(8),
    borderWidth: 1,
    height: verticalScale(60),
    paddingHorizontal: horizontalScale(12),
  },
  input: {
    ...TYPOGRAPHY.body,
    flex: 1,
    marginLeft: horizontalScale(4),
  },
});
