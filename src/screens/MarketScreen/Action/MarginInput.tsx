import React, { useMemo, useState } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { formatNumberShort } from '../../../utils/price';
import { kurEtiketi } from '../../../sk/para/kurAdi';

const MAX_MARGIN_DIGITS = 12;

// --- Helper Functions ---

const sanitizeMarginInput = (text: string) => {
  if (!text) return '';
  // Remove everything except numbers (Integer only usually for margin)
  // If you need decimals for margin, change regex to /[^0-9.]/g
  const normalized = text.replace(/[^0-9]/g, '');

  // Remove leading zeros
  const noLeadingZero = normalized.replace(/^0+(?=\d)/, '');

  return noLeadingZero.slice(0, MAX_MARGIN_DIGITS);
};

// --- Component ---

type MarginInputProps = {
  value: string;
  onChange: (value: string) => void;
  currency?: string;
};

const MarginInput = ({
  value,
  onChange,
  currency = 'USD',
}: MarginInputProps) => {
  const r = useRenk();
  const [isFocused, setIsFocused] = useState(false);

  const displayValue = useMemo(() => {
    if (!value) return '';

    // While typing, show raw number
    if (isFocused) return value;

    // When blurred, try to show "Short Format" (e.g. 1.2k, 5M)
    const numValue = Number(value);
    if (!Number.isFinite(numValue)) return value;

    return formatNumberShort(numValue);
  }, [value, isFocused]);

  const handleChange = (text: string) => {
    const sanitized = sanitizeMarginInput(text);
    onChange(sanitized);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: r('girdi', K.surfaceDark4) },
      ]}
    >
      <TextInput
        value={displayValue}
        onChangeText={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardType="number-pad"
        style={[styles.input, { color: r('metin', K.white2) }]}
      />

      {/* Right Currency Symbol */}
      <Text style={[styles.currency, { color: r('soluk', K.textMutedDark2) }]}>
        {kurEtiketi(currency)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: verticalScale(20),
    width: horizontalScale(140),
    borderRadius: moderateScale(4),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(8),
  },
  input: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    flex: 1,
    height: '100%',
    padding: 0,
  },
  currency: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    marginLeft: horizontalScale(4),
  },
});

export default React.memo(MarginInput);
