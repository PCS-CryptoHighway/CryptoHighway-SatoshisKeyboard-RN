import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { kurEtiketi } from '../../sk/para/kurAdi';
import { BAYAT_GORUNURLUK } from '../../services/market/pnlYasi';

type CurrencyCardProps = {
  currency: string;
  number: string;
  style?: StyleProp<ViewStyle>;
  currencyColor?: string;
  numberColor?: string;
  /**
   * X165 · KARAR 153 K3: bayat değerin yaş satırı («son görülen · N sn»). Dar hücrede etiket satırının yerini alır
   * (SK pazar listesinin aynı rolü, RN `SkPazarListesi` / iOS `SKPazarListesi`), değer soluk.
   */
  yasSatiri?: string | null;
};

const CurrencyCard: React.FC<CurrencyCardProps> = ({
  currency,
  number,
  style,
  currencyColor,
  numberColor,
  yasSatiri,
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
        {yasSatiri ?? kurEtiketi(currency)}
      </Text>
      <Text
        style={[
          styles.text,
          { color: numberColor ?? theme.colors.text.muted2 },
          yasSatiri ? styles.bayat : null,
        ]}
        testID={yasSatiri ? 'pnl-bayat' : undefined}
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
  bayat: {
    opacity: BAYAT_GORUNURLUK,
  },
});
