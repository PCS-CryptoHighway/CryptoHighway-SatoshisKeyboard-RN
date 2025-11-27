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

type OrderInputProps = {
  value: string;
  onChange: (value: string) => void;
  enabled: boolean;
  currency?: string; // Opsiyonel string (örn: "$", "USDT")
  left?: boolean; // true ise solda, false ise sağda
  formatValue?: (value: string) => string;
  inputProps?: TextInputProps;
};

const OrderInput = ({
  value,
  onChange,
  enabled,
  currency,
  left = false, // Varsayılan olarak sağda olsun
  formatValue,
  inputProps,
}: OrderInputProps) => {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const displayValue = useMemo(() => {
    if (!formatValue || isFocused) {
      return value;
    }
    return formatValue(value);
  }, [formatValue, isFocused, value]);

  return (
    <View
      style={[
        styles.inputContainer,
        { backgroundColor: theme.colors.surfaceVariant },
      ]}
    >
      {/* SOL TARAFTA İSE BURADA GÖSTER */}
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
        onChangeText={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        // flex: 1 ekledik ki currency varsa kalan alanı doldursun
        style={[styles.input, { color: theme.colors.onBackground }]}
        {...inputProps}
      />

      {/* SAĞ TARAFTA İSE (ve sol true değilse) BURADA GÖSTER */}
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
    // İçerikleri yan yana dizmek için row yapıyoruz
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(8), // Kenarlardan biraz boşluk
  },
  input: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    // width: '100%' yerine flex: 1 kullanıyoruz ki currency ile sığsın
    flex: 1,
    height: '100%',
    padding: 0,
  },
  currencyText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
    // Input ile text arasına hafif boşluk bırakmak istersen margin ekleyebilirsin
    marginHorizontal: horizontalScale(2),
  },
});
