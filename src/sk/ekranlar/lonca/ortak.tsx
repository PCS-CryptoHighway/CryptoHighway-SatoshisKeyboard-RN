/**
 * Lonca ekranlarının ortak parçaları (A-20): itilen ekran çerçevesi + yazı.
 *
 * ÇERÇEVE: RN kabuğu gerçek ekranı olan çipleri bugün İTER (A-10 DURUM;
 * dünya içine gömme A-12'nin işi). Başlık çubuğu kabuğun itilen boş kökü
 * (`SkBosKokEkrani`) ile aynı rolde: geri + çipin KENDİ adı (ikinci ad doğmaz).
 *
 * YAZI: iOS bu ekranlarda iki şey kullanır — `.rdlYazi(rol)` (tema rolü →
 * `useTema().yazi[rol]`) ve açık `.inter(punto, ağırlık)` / `.system(design:
 * .monospaced)`. İkincisi temaya bağlı değil; aynen taşındı. Inter ağırlık
 * eşlemesi A-7'nin (`platform.ts`): yalnız 400/700/900 paketli →
 * medium/regular 400 · semibold/bold 700 · black 900.
 */
import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18next from 'i18next';
import { aileStili, useTema, OLCU_SABIT } from '../../tema';
import { skT } from '../../kabuk/dil';
import { yolAdi, type SkYol } from '../../kabuk/sozlesme';

export type IosAgirlik = 'regular' | 'medium' | 'semibold' | 'bold' | 'black' | 'light';
const AGIRLIK: Record<IosAgirlik, 400 | 700 | 900> = {
  light: 400,
  regular: 400,
  medium: 400,
  semibold: 700,
  bold: 700,
  black: 900,
};

/** iOS `.inter(punto, weight:)`. */
export const inter = (punto: number, agirlik: IosAgirlik): TextStyle => ({
  ...aileStili('inter', AGIRLIK[agirlik]),
  fontSize: punto,
  includeFontPadding: false,
});

/** iOS `.system(size:, weight:, design: .monospaced)`. */
export const mono = (punto: number, agirlik: IosAgirlik): TextStyle => ({
  ...aileStili('sfMono', AGIRLIK[agirlik]),
  fontSize: punto,
  includeFontPadding: false,
});

/** iOS `.monospacedDigit()`. */
export const SAYI: TextStyle = { fontVariant: ['tabular-nums'] };

type YaziProps = TextProps & {
  stil: StyleProp<TextStyle>;
  renk: string;
  /** iOS `.lineLimit(1).minimumScaleFactor(…)`. */
  tekSatir?: boolean;
  /** iOS `.tracking(n)`. */
  aralik?: number;
};

export const Yazi: React.FC<YaziProps> = ({ stil, renk, tekSatir, aralik, style, children, ...rest }) => (
  <Text
    {...rest}
    numberOfLines={tekSatir ? 1 : rest.numberOfLines}
    adjustsFontSizeToFit={tekSatir}
    minimumFontScale={0.7}
    style={[stil, { color: renk }, aralik !== undefined ? { letterSpacing: aralik } : null, style]}
  >
    {children}
  </Text>
);

type EkranProps = {
  /** Başlık bu yolun KENDİ ray/çekmece adı (`yolAdi`). */
  yol: SkYol;
  testID: string;
  children: React.ReactNode;
};

/** İtilen lonca ekranı: geri + başlık + gövde; zemin `rdlDerinlik` (iOS `.background(Color.rdlDerinlik)`). */
export const LoncaEkrani: React.FC<EkranProps> = ({ yol, testID, children }) => {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const ad = yolAdi(yol);
  return (
    <View testID={testID} style={[styles.ekran, { backgroundColor: t.renk.derinlik, paddingTop: insets.top }]}>
      <View style={[styles.cubuk, { borderBottomColor: t.renk.cizgi, backgroundColor: t.renk.zemin }]}>
        <Pressable
          testID={`${testID}-geri`}
          accessibilityRole="button"
          accessibilityLabel={i18next.t('tradeCards.goBack')}
          hitSlop={8}
          onPress={() => {
            // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
            navigation.goBack();
          }}
          style={styles.geri}
        >
          <Text style={[t.yazi.bolum, { color: t.renk.metin }]}>‹</Text>
        </Pressable>
        {ad ? (
          <Text numberOfLines={1} style={[t.yazi.bolum, styles.baslik, { color: t.renk.metin }]}>
            {skT(ad.dilAnahtari, ad.ad)}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  cubuk: {
    height: OLCU_SABIT.hedef,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
    borderBottomWidth: 1,
  },
  geri: { width: OLCU_SABIT.hedef - 12, height: OLCU_SABIT.hedef, justifyContent: 'center' },
  baslik: { flex: 1 },
});
