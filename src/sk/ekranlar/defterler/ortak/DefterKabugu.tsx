/**
 * Defter ekranlarının ortak kabuğu (A-17).
 *
 *   · `DefterEkrani`  — çekmeceden İTİLEN ekran: geri + çekmece satırının
 *     KENDİ adı (kabuğun `SkBosKokEkrani` başlık çubuğuyla aynı rol), altında
 *     kaydırılan gövde (iOS `ScrollView { VStack(spacing: 12) }.padding(12)`).
 *     Çubuk çekmece adını yazar; ekranın ADI gövdededir (X89: her defter kendi
 *     `*.title`ını gövdede çizer, `__tests__/sk-defterler/dolap.test.tsx` tutar).
 *   · `DefterKarti`   — iOS `.cardStyle()` (kart zemini + çizgi + köşe; tema).
 *   · `YuzeyKarti`    — iOS `SKYuzeyKarti`: tek satır durum (hata = BİLGİ, alarm değil).
 *   · `Varis`         — iOS `ProvingVaris`/kardeşleri: tek atış varış, kademe;
 *     azaltılmış harekette kayma ve gecikme SIFIR.
 *
 * Renk ve ölçü yalnız `useTema()`dan; ekranlar hex yazmaz.
 */
import React, { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Text } from '../../../harf/Metin';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import i18next from 'i18next';
import { useTema } from '../../../tema';
import { SkYazi } from '../../../kabuk/SkYazi';
import { skT } from '../../../kabuk/dil';
import { yolAdi, type SkYol } from '../../../kabuk/sozlesme';
import { DEFTER_YAZI } from './stil';

/**
 * iOS `AltSeritAcikligi.pay` (96) yüzen sekme şeridini aşmak içindir. RN'de
 * itilen ekran zaten kapsülün ÜSTÜNDE biter: `SkNavigator` sahneye `altPay`
 * verir. İkinci kez eklemek boşluğu ikiye katlardı → yalnız gövde payı (12).
 */
const GOVDE_ALT_PAYI = 12;

type EkranProps = {
  yol: SkYol;
  testID: string;
  children: ReactNode;
};

export const DefterEkrani: React.FC<EkranProps> = ({ yol, testID, children }) => {
  const t = useTema();
  const r = t.renk;
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const ad = yolAdi(yol);
  return (
    <View testID={testID} style={[styles.ekran, { backgroundColor: r.zemin, paddingTop: insets.top }]}>
      <View style={[styles.baslikCubugu, { borderBottomColor: r.cizgi, height: t.olcu.hedef }]}>
        <Pressable
          testID={`${testID}-geri`}
          accessibilityRole="button"
          accessibilityLabel={i18next.t('tradeCards.goBack')}
          hitSlop={8}
          onPress={() => {
            // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
            navigation.goBack();
          }}
          style={[styles.geri, { width: t.olcu.hedef - 12, height: t.olcu.hedef }]}
        >
          <SkYazi rol="bolum" renk={r.metin}>‹</SkYazi>
        </Pressable>
        {ad ? (
          <SkYazi rol="bolum" renk={r.metin} tekSatir style={styles.baslik}>
            {skT(ad.dilAnahtari, ad.ad)}
          </SkYazi>
        ) : null}
      </View>
      <ScrollView
        style={{ backgroundColor: r.zemin }}
        contentContainerStyle={[styles.govde, { paddingBottom: GOVDE_ALT_PAYI }]}
      >
        {children}
      </ScrollView>
    </View>
  );
};

/** iOS ekran gövdesinin başlık bloğu (`ekranBasligi`): başlık + alt başlık (+ isteğe bağlı mantra). */
export const DefterBasligi: React.FC<{ baslik: string; altBaslik?: string; mantra?: string }> = ({
  baslik,
  altBaslik,
  mantra,
}) => {
  const r = useTema().renk;
  return (
    <View style={styles.basligin}>
      <SkMetin stil={DEFTER_YAZI.ekranBasligi} renk={r.metin} baslikRolu>{baslik}</SkMetin>
      {altBaslik ? <SkMetin stil={DEFTER_YAZI.altBaslik} renk={r.metin} saydamlik={0.6}>{altBaslik}</SkMetin> : null}
      {mantra ? (
        <SkYazi rol="mantra" renk={r.soluk} style={styles.mantra}>{mantra}</SkYazi>
      ) : null}
    </View>
  );
};

/** iOS `Text(...).font(...).foregroundStyle(renk.opacity(x))` — ekran ölçeğindeki metin. */
export const SkMetin: React.FC<{
  stil: TextStyle;
  renk: string;
  saydamlik?: number;
  testID?: string;
  tekSatir?: boolean;
  /** Ekran başlığı rolü (Sefer `EkranBasligi` ile aynı): okuyucu başlık olarak duyurur. */
  baslikRolu?: boolean;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
}> = ({ stil, renk, saydamlik, testID, tekSatir, baslikRolu, style, children }) => (
  <Text
    testID={testID}
    accessibilityRole={baslikRolu ? 'header' : undefined}
    numberOfLines={tekSatir ? 1 : undefined}
    style={[stil, { color: renk }, saydamlik !== undefined ? { opacity: saydamlik } : null, style]}
  >
    {children}
  </Text>
);

export const DefterKarti: React.FC<{ testID?: string; style?: StyleProp<ViewStyle>; children: ReactNode }> = ({
  testID,
  style,
  children,
}) => {
  const t = useTema();
  return (
    <View testID={testID} style={[t.rol.kart, styles.kart, style]}>
      {children}
    </View>
  );
};

/** iOS `SKYuzeyKarti { Text(mesaj) }` — okuma düştüğünde tek satır, sönük. */
export const YuzeyKarti: React.FC<{ mesaj: string; testID?: string }> = ({ mesaj, testID }) => {
  const r = useTema().renk;
  return (
    <DefterKarti testID={testID}>
      <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.solukIkincil}>{mesaj}</SkMetin>
    </DefterKarti>
  );
};

/**
 * iOS `@Environment(\.accessibilityReduceMotion)` — sistem ayarı, canlı.
 * (Reanimated'ın `useReducedMotion`ı yalnız açılış anını okur ve jest
 * sahtesinde yoktur; RN'in kendi kapısı ikisini de karşılar.)
 */
export const useAzHareket = (): boolean => {
  const [az, setAz] = useState(false);
  useEffect(() => {
    let canli = true;
    // Varsayılan `false`; yalnız AÇIKSA yazılır (gereksiz ikinci çizim yok).
    AccessibilityInfo.isReduceMotionEnabled()
      .then(v => {
        if (canli && v) setAz(true);
      })
      .catch(() => {});
    const abone = AccessibilityInfo.addEventListener('reduceMotionChanged', setAz);
    return () => {
      canli = false;
      abone?.remove?.();
    };
  }, []);
  return az;
};

/** iOS `ProvingVaris`: opaklık 0→1, y 6→0, `RDLMotion.reveal` + `staggerDelay(sira)`. */
export const Varis: React.FC<{ sira: number; children: ReactNode }> = ({ sira, children }) => {
  const t = useTema();
  const az = useAzHareket();
  const ilerleme = useSharedValue(az ? 1 : 0);
  useEffect(() => {
    if (az) {
      ilerleme.value = 1;
      return;
    }
    const gecikme = Math.min(sira, t.hareket.staggerCap) * t.hareket.stagger;
    ilerleme.value = withDelay(gecikme, withTiming(1, { duration: t.hareket.reveal }));
  }, [az, sira, t.hareket, ilerleme]);
  const stil = useAnimatedStyle(() => ({
    opacity: ilerleme.value,
    transform: [{ translateY: az ? 0 : (1 - ilerleme.value) * 6 }],
  }));
  return <Animated.View style={stil}>{children}</Animated.View>;
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  baslikCubugu: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, borderBottomWidth: 1 },
  geri: { justifyContent: 'center' },
  baslik: { flex: 1 },
  govde: { padding: 12, gap: 12 },
  basligin: { gap: 4, width: '100%' },
  mantra: { marginTop: 4 },
  // iOS `.padding(normalize(12)).cardStyle()` — iç boşluk ekranın 12'si (rolün 16'sı değil).
  kart: { gap: 8, width: '100%', padding: 12 },
});
