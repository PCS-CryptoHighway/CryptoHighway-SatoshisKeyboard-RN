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

/**
 * X165 · K3: yaş taşıyabilen hücrenin (uPNL) SABİT genişliği — taze ve bayat aynı → durum değişince üst bar
 * kaymaz, komşu düğmeye değmez. `sonGorulenKisa` saniyeyi hep «%d sn» yazar (dakikaya geçmez): akış ≥ 100 sn
 * kesikse üç hane görülür («son görülen · 125 sn» / «last seen · 125 s»). Metin tek satırdır ve
 * `YAS_EN_KUCUK_OLCEK`e dek küçülür; TR üç hane bu sınırın içinde kalır (kare: `X165-kare/rn/hucre-*`).
 */
export const YAS_HUCRESI_GENISLIGI = horizontalScale(76);
export const YAS_EN_KUCUK_OLCEK = 0.6;

type CurrencyCardProps = {
  currency: string;
  number: string;
  style?: StyleProp<ViewStyle>;
  currencyColor?: string;
  numberColor?: string;
  /**
   * X165 · KARAR 153 K3: bayat değerin yaş satırı («son görülen · N sn»). Dar hücrede etiket satırının yerini alır
   * (SK pazar listesinin aynı rolü, RN `SkPazarListesi` / iOS `SKPazarListesi`), değer soluk. Prop VERİLEN hücre
   * (null dahil) her durumda `YAS_HUCRESI_GENISLIGI` genişliğindedir; metin tek satır, sığmazsa küçülür.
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
  const yasHucresi = yasSatiri !== undefined;
  const tekSatir = yasHucresi
    ? { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: YAS_EN_KUCUK_OLCEK }
    : {};
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.surface },
        style,
        yasHucresi ? styles.yasHucresi : null,
      ]}
      testID={yasHucresi ? 'yas-hucresi' : undefined}
    >
      <Text
        style={[
          styles.text,
          { color: currencyColor ?? theme.colors.text.muted2 },
        ]}
        {...tekSatir}
      >
        {yasSatiri ?? kurEtiketi(currency)}
      </Text>
      <Text
        style={[
          styles.text,
          { color: numberColor ?? theme.colors.text.muted2 },
          yasSatiri ? styles.bayat : null,
        ]}
        testID={yasSatiri ? 'pnl-soluk' : undefined}
        {...tekSatir}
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
  yasHucresi: {
    width: YAS_HUCRESI_GENISLIGI,
    minWidth: YAS_HUCRESI_GENISLIGI,
    maxWidth: YAS_HUCRESI_GENISLIGI,
  },
});
