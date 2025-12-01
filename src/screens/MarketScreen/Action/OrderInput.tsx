import React, { useMemo, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { formatNumberShort } from '../../../utils/price';

const MAX_INTEGER_DIGITS = 9;
const MAX_DECIMAL_DIGITS = 6;

export const sanitizeOrderInputValue = (
  raw: string,
  integerLimit: number = MAX_INTEGER_DIGITS,
  decimalLimit: number = MAX_DECIMAL_DIGITS,
) => {
  if (!raw) return '';

  const normalized = raw
    .replace(/\s+/g, '')
    .replace(/,/g, '')
    .replace(/[^0-9.]/g, '');

  if (!normalized) return '';

  const segments = normalized.split('.');
  const integerPartRaw = segments[0] ?? '';
  const decimalCombined = segments.slice(1).join('');
  const hasDecimalPoint = normalized.includes('.');

  const integerLimited = integerPartRaw.slice(0, integerLimit);
  let sanitizedInteger = integerLimited.replace(/^0+(?=\d)/, '');
  if (!sanitizedInteger && (decimalCombined || hasDecimalPoint)) {
    sanitizedInteger = '0';
  }

  const trimmedDecimal = decimalCombined.slice(0, decimalLimit);

  if (hasDecimalPoint && trimmedDecimal.length === 0) {
    return `${sanitizedInteger}.`;
  }

  if (!hasDecimalPoint || trimmedDecimal.length === 0) {
    return sanitizedInteger;
  }

  return `${sanitizedInteger}.${trimmedDecimal}`;
};

const sanitizeIntegerValue = (
  raw: string,
  integerLimit: number = MAX_INTEGER_DIGITS,
) => {
  if (!raw) return '';
  const normalized = raw.replace(/\s+/g, '').replace(/[^0-9]/g, '');
  if (!normalized) return '';
  return normalized.slice(0, integerLimit);
};
const formatIntegerShort = (value: string) => {
  if (!value) return '';
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  return formatNumberShort(numeric);
};

const formatWithSeparators = (
  raw: string,
  integerLimit: number = MAX_INTEGER_DIGITS,
  decimalLimit: number = MAX_DECIMAL_DIGITS,
) => {
  if (!raw) return '';
  const sanitized = sanitizeOrderInputValue(raw, integerLimit, decimalLimit);
  if (!sanitized) return '';

  const hasTrailingDot =
    sanitized.endsWith('.') && sanitized.indexOf('.') === sanitized.length - 1;
  const [integerRaw, decimal] = sanitized.split('.');
  const integerPart = (integerRaw || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (hasTrailingDot) {
    return `${integerPart}.`;
  }

  return decimal !== undefined && decimal.length > 0
    ? `${integerPart}.${decimal}`
    : integerPart;
};

export const formatOrderInputNumber = (
  value: number,
  options?: { decimals?: number },
) => {
  if (!Number.isFinite(value)) return '';
  const decimals =
    typeof options?.decimals === 'number'
      ? Math.min(Math.max(options.decimals, 0), MAX_DECIMAL_DIGITS)
      : MAX_DECIMAL_DIGITS;
  return formatWithSeparators(value.toFixed(decimals));
};

type OrderInputProps = {
  value: string;
  onChange: (value: string) => void;
  enabled: boolean;
  currency?: string;
  left?: boolean;
  inputProps?: TextInputProps;
  placeholder?: string;
  variant?: 'price' | 'integer';
  formatValue?: (value: string) => string;
  maxIntegerDigits?: number;
  maxDecimalDigits?: number;
  disableAutoFormat?: boolean;
};

const OrderInput = ({
  value,
  onChange,
  enabled,
  currency,
  left = false,
  inputProps,
  placeholder,
  variant = 'price',
  formatValue,
  maxIntegerDigits = MAX_INTEGER_DIGITS,
  maxDecimalDigits = MAX_DECIMAL_DIGITS,
  disableAutoFormat = false,
}: OrderInputProps) => {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const formatter = useMemo(() => {
    if (formatValue) {
      return formatValue;
    }
    if (variant === 'price') {
      return (val: string) =>
        formatWithSeparators(val, maxIntegerDigits, maxDecimalDigits);
    }
    return formatIntegerShort;
  }, [formatValue, maxDecimalDigits, maxIntegerDigits, variant]);

  const sanitizeFn = useMemo(() => {
    if (variant === 'price') {
      return (text: string) =>
        sanitizeOrderInputValue(text, maxIntegerDigits, maxDecimalDigits);
    }
    return (text: string) => sanitizeIntegerValue(text, maxIntegerDigits);
  }, [variant, maxIntegerDigits, maxDecimalDigits]);

  const displayValue = useMemo(() => {
    // Value boşsa placeholder gösterilsin diye kesinlikle boş string döndür
    if (!value || value.trim() === '') {
      return '';
    }
    
    if (isFocused || disableAutoFormat) {
      return value;
    }
    
    const formatted = formatter(value);
    return formatted || '';
  }, [disableAutoFormat, formatter, isFocused, value]);

  const handleChange = (text: string) => {
    const sanitized = sanitizeFn(text);
    onChange(sanitized);
  };

  return (
    <View
      style={[
        styles.inputContainer,
        { backgroundColor: theme.colors.surfaceVariant },
      ]}
    >
      {left && currency && (
        <Text
          style={[styles.currencyText, { color: theme.colors.text.muted2 }]}
        >
          {currency}
        </Text>
      )}

      <TextInput
        editable={enabled}
        value={displayValue}
        onChangeText={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.text.muted2}
        keyboardType="decimal-pad"
        style={[styles.input, { color: theme.colors.onBackground }]}
        {...inputProps}
      />

      {!left && currency && (
        <Text
          style={[styles.currencyText, { color: theme.colors.text.muted2 }]}
        >
          {currency}
        </Text>
      )}
    </View>
  );
};

export default React.memo(OrderInput);

const styles = StyleSheet.create({
  inputContainer: {
    height: verticalScale(20),
    width: horizontalScale(140),
    borderRadius: moderateScale(4),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(8),
  },
  input: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    flex: 1,
    height: '100%',
    padding: 0,
  },
  currencyText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
    marginHorizontal: horizontalScale(2),
  },
});
