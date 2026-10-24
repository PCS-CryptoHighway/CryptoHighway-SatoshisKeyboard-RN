import React, { useMemo, useState } from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { kurEtiketi } from '../../../sk/para/kurAdi';
import { girdiKanonik } from '../../../sk/terminal/bicim';

const MAX_INTEGER_DIGITS = 9;
const MAX_DECIMAL_DIGITS = 6;

// --- Helper Functions ---

export const sanitizePriceInput = (text: string) => {
  if (!text) return '';
  // TR "12,5" → "12.5" (eskiden virgül silinir, "125" olurdu).
  let normalized = girdiKanonik(text);

  const parts = normalized.split('.');
  if (parts.length > 2) {
    normalized = parts[0] + '.' + parts.slice(1).join('');
  }

  const [integer, decimal] = normalized.split('.');
  const limitedInteger = integer.slice(0, MAX_INTEGER_DIGITS);

  if (decimal !== undefined) {
    return `${limitedInteger}.${decimal.slice(0, MAX_DECIMAL_DIGITS)}`;
  }

  if (normalized.endsWith('.')) {
    return `${limitedInteger}.`;
  }

  return limitedInteger;
};

const formatPriceWithCommas = (text: string) => {
  if (!text) return '';
  const [integer, decimal] = text.split('.');
  const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (text.endsWith('.')) return `${formattedInteger}.`;
  if (decimal !== undefined) return `${formattedInteger}.${decimal}`;
  return formattedInteger;
};

// --- Component ---

type OrderInputProps = {
  value: string;
  onChange: (value: string) => void;
  enabled: boolean;
  placeholder?: string;
  currency?: string;
};

const OrderInput = ({
  value,
  onChange,
  enabled,
  placeholder,
  currency = '$',
}: OrderInputProps) => {
  const r = useRenk();
  const [isFocused, setIsFocused] = useState(false);

  const displayValue = useMemo(() => {
    if (!value) return '';
    if (isFocused) return value;
    return formatPriceWithCommas(value);
  }, [value, isFocused]);

  const handleChange = (text: string) => {
    const sanitized = sanitizePriceInput(text);
    onChange(sanitized);
  };

  // Placeholder'ı gösterme koşulu: Değer boşsa GÖSTER
  const showPlaceholder = !displayValue || displayValue.length === 0;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: r('girdi', K.surfaceDark4) },
        !enabled && styles.disabledContainer,
      ]}
    >
      <Text style={[styles.currency, { color: r('soluk', K.textMutedDark2) }]}>
        {kurEtiketi(currency)}
      </Text>

      {/* Input ve Custom Placeholder için Wrapper */}
      <View style={styles.inputWrapper}>
        {/* CUSTOM PLACEHOLDER: Native prop yerine bunu kullanıyoruz */}
        {showPlaceholder && placeholder ? (
          <Text
            style={[
              styles.input,
              styles.customPlaceholder,
              { color: r('solukIkincil', K.textMutedDark2) },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit // Fiyat çok uzunsa küçülsün
          >
            {placeholder}
          </Text>
        ) : null}

        <TextInput
          editable={enabled}
          value={displayValue}
          onChangeText={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          // placeholder={placeholder} <--- BUNU KALDIRDIK
          placeholderTextColor="transparent" // Garanti olsun diye transparent yaptık
          keyboardType="decimal-pad"
          style={[styles.input, { color: r('metin', K.white2) }]}
        />
      </View>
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
  disabledContainer: {
    opacity: 0.7,
  },
  currency: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    marginRight: horizontalScale(4),
  },
  // Wrapper: Input ve Text'in üst üste binmesini sağlar
  inputWrapper: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  input: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    padding: 0,
    height: '100%',
  },
  // Custom Placeholder: Input'un arkasında durur
  customPlaceholder: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    textAlign: 'center', // Input ile aynı hizada olması için
    textAlignVertical: 'center', // Android için dikey ortalama
    zIndex: -1, // Input'un arkasında kalsın, tıklamayı engellemesin
  },
});

export default React.memo(OrderInput);
