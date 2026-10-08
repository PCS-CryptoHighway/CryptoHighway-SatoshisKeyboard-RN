/**
 * SEFER + HUNT ortak parçaları (A-22). Tema yalnız `useTema()`den (A-7);
 * renk/ölçü literali yok. iOS karşılıkları:
 *
 *   iOS                                   burada
 *   .rdlYazi(.bolum/.satir/.eylem/.ad/…)  <Yazi rol="bolum" …>   (temanın rolü)
 *   .interOlcekli(n, weight:)             <Yazi inter={[n, w]}>  (sabit Inter)
 *   .monoOlcekli(n, weight:)              <Yazi mono={[n, w]}>   (sabit mono)
 *   .cardStyle()                          <Kart>                  (`t.rol.kart`)
 *   SKYuzeyKarti { durum }                <DurumKarti>
 *   SKParaCipi(.p1x)                      <ParaCipi>
 *   UnvanMuhruKapsulu(PROVEN, true)       <MuhurKapsulu>
 *   private struct Varis / HuntVaris      <Varis sira={i}>
 *
 * ⚠ iOS `normalize()` (ekran genişliğine ölçek) taşınmadı: RN SK kabuğu da
 *   düz punto kullanır (`OLCU`); iki ölçek kuralı bir ekranda karışmaz.
 */
import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18next from 'i18next';
import { aileStili, renkDizesi, useTema, type Tema } from '../../tema';
import type { SkYaziRolu } from '../../tema/cekirdek';
import { his } from '../../kabuk/his';
import { p1xMetni, seciliParaDili } from '../../para/sanalDolar';

type Agirlik = 400 | 700 | 900;

/** iOS `Color.rdlMetin.opacity(x)`: rolün kendi alfasıyla çarpılır. */
export const metinAlfa = (t: Tema, x: number): string => renkDizesi(t.tarif.metin.hex, t.tarif.metin.alfa * x);

// ── Yazı ─────────────────────────────────────────────────────────────────

type YaziProps = TextProps & {
  renk: string;
  /** Temanın rolü (iOS `.rdlYazi`). */
  rol?: SkYaziRolu;
  /** Sabit Inter (iOS `.interOlcekli`). */
  inter?: [number, Agirlik];
  /** Sabit mono (iOS `.monoOlcekli`). */
  mono?: [number, Agirlik];
  style?: StyleProp<TextStyle>;
  children?: ReactNode;
};

export const Yazi: React.FC<YaziProps> = ({ renk, rol, inter, mono, style, children, ...rest }) => {
  const t = useTema();
  const taban: TextStyle = rol
    ? t.yazi[rol]
    : inter
      ? { ...aileStili('inter', inter[1]), fontSize: inter[0] }
      : mono
        ? { ...aileStili('sfMono', mono[1]), fontSize: mono[0], fontVariant: ['tabular-nums'] }
        : t.yazi.satirMetni;
  return (
    <Text {...rest} style={[taban, { color: renk }, style]}>
      {children}
    </Text>
  );
};

// ── Kart ─────────────────────────────────────────────────────────────────

export const Kart: React.FC<{ children: ReactNode; style?: StyleProp<ViewStyle>; testID?: string; bosluk?: number }> = ({
  children,
  style,
  testID,
  bosluk = 8,
}) => {
  const t = useTema();
  return (
    <View testID={testID} style={[t.rol.kart, { gap: bosluk }, style]}>
      {children}
    </View>
  );
};

/** iOS `SKYuzeyKarti { Text(mesaj) }` — başlıksız tek satır durum (ret sebebi). */
export const DurumKarti: React.FC<{ mesaj: string; testID?: string }> = ({ mesaj, testID }) => {
  const t = useTema();
  return (
    <Kart testID={testID}>
      <Yazi inter={[11, 400]} renk={t.renk.solukIkincil}>
        {mesaj}
      </Yazi>
    </Kart>
  );
};

// ── Para çipi (iOS `SKParaCipi`; değer P1X, yazım sanal $ — h.34 · KARAR 52) ──

export const ParaCipi: React.FC<{ deger: number; renk: string; testID?: string }> = ({ deger, renk, testID }) => {
  const t = useTema();
  return (
    <Text
      testID={testID}
      numberOfLines={1}
      style={[t.yazi.satirMetni, { color: renk, fontVariant: ['tabular-nums'] }]}
    >
      {p1xMetni(deger, seciliParaDili())}
    </Text>
  );
};

// ── PROVEN mührü (iOS `UnvanMuhruKapsulu`, kazanılmış hâl) ─────────────────

/** EN kanonik doktrin damgası; çeviri tablosuna girmez (iOS `UnvanMuhruDili.damga`). */
export const MUHUR_DAMGASI = 'PROVEN';

export const MuhurKapsulu: React.FC = () => {
  const t = useTema();
  return (
    <View
      testID="sefer-muhur"
      accessible
      accessibilityLabel={MUHUR_DAMGASI}
      style={[stil.muhur, { backgroundColor: t.renk.brandGold }]}
    >
      <Text style={[aileStili('sfMono', 900), stil.muhurYazi, { color: t.renk.inkOnGold }]}>✓ {MUHUR_DAMGASI}</Text>
    </View>
  );
};

/** Ulaşılmış basamağın mühür glifi (iOS `kazanilmisGlif`, altın). */
export const MuhurGlifi: React.FC = () => {
  const t = useTema();
  return <Text style={[aileStili('sfMono', 700), stil.glif, { color: t.renk.brandGold }]}>✓</Text>;
};

// ── Eylem (44 pt hedef, iOS `.frame(minHeight: 44)`) ───────────────────────

export const Eylem: React.FC<{
  metin: string;
  renk: string;
  rol?: SkYaziRolu;
  onPress: () => void;
  hisTuru?: 'light' | 'medium';
  testID?: string;
  erisimEtiketi?: string;
  devreDisi?: boolean;
}> = ({ metin, renk, rol = 'eylem', onPress, hisTuru = 'light', testID, erisimEtiketi, devreDisi }) => {
  const t = useTema();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={erisimEtiketi}
      accessibilityState={{ disabled: !!devreDisi }}
      disabled={devreDisi}
      onPress={() => {
        his(hisTuru);
        onPress();
      }}
      style={[stil.eylem, { minHeight: t.olcu.hedef }]}
    >
      <Yazi rol={rol} renk={renk}>
        {metin}
      </Yazi>
    </Pressable>
  );
};

// ── Varış (tek atış, kademeli; Reduce Motion'da kayma sıfır) ────────────────

const useAzHareket = () => {
  const [az, setAz] = useState(false);
  useEffect(() => {
    let canli = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then(v => canli && setAz(v))
      .catch(() => {});
    const abone = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setAz);
    return () => {
      canli = false;
      abone?.remove?.();
    };
  }, []);
  return az;
};

/**
 * iOS `Varis`: opaklık 0→1, y 6→0, `RDLMotion.reveal` (easeOut) + kademe
 * `min(sira, staggerCap) × stagger`. Reduce Motion'da yol yok, kısa geçiş
 * (`RDLMotion.honest`: easeInOut 0,12 sn). Yerel sürücü — JS ipliği boşta.
 */
export const Varis: React.FC<{ sira: number; children: ReactNode }> = ({ sira, children }) => {
  const t = useTema();
  const az = useAzHareket();
  const ilerleme = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.timing(ilerleme, {
      toValue: 1,
      duration: az ? 120 : t.hareket.reveal,
      delay: az ? 0 : Math.min(sira, t.hareket.staggerCap) * t.hareket.stagger,
      easing: az ? Easing.inOut(Easing.ease) : Easing.out(Easing.ease),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [ilerleme, az, sira, t.hareket]);
  const kayma = az ? 0 : ilerleme.interpolate({ inputRange: [0, 1], outputRange: [6, 0] });
  return <Animated.View style={{ opacity: ilerleme, transform: [{ translateY: kayma }] }}>{children}</Animated.View>;
};

// ── Ekran çerçevesi (itilen okuma yüzeyi) ──────────────────────────────────

/**
 * İtilen yüzey: geri tuşu + kaydırılan gövde. Başlık GÖVDEDE çizilir (iOS:
 * itilen okuma yüzeyinde üst çubuk yok, başlık `ekranBasligi`) — çubuğa
 * ikinci kez yazılmaz. Alt pay kapsülün sahne payından gelir (`SkNavigator`).
 */
export const EkranCercevesi: React.FC<{ testID: string; children: ReactNode }> = ({ testID, children }) => {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  return (
    <View testID={testID} style={[stil.ekran, { backgroundColor: t.renk.zemin, paddingTop: insets.top }]}>
      <View style={[stil.cubuk, { height: t.olcu.hedef, borderBottomColor: t.renk.cizgi }]}>
        <Pressable
          testID={`${testID}-geri`}
          accessibilityRole="button"
          accessibilityLabel={i18next.t('tradeCards.goBack')}
          hitSlop={8}
          onPress={() => {
            // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
            navigation.goBack();
          }}
          style={[stil.geri, { width: t.olcu.hedef, height: t.olcu.hedef }]}
        >
          <Yazi rol="bolum" renk={t.renk.metin}>
            ‹
          </Yazi>
        </Pressable>
      </View>
      <ScrollView style={stil.ekran} contentContainerStyle={stil.govde}>
        {children}
      </ScrollView>
    </View>
  );
};

/** iOS gövde başlığı: Inter 20 bold + alt satır Inter 12 (metin %60). */
export const EkranBasligi: React.FC<{ baslik: string; alt: string; ek?: ReactNode }> = ({ baslik, alt, ek }) => {
  const t = useTema();
  return (
    <View style={stil.baslik}>
      <Yazi inter={[20, 700]} renk={t.renk.metin} accessibilityRole="header">
        {baslik}
      </Yazi>
      <Yazi inter={[12, 400]} renk={metinAlfa(t, 0.6)}>
        {alt}
      </Yazi>
      {ek}
    </View>
  );
};

/** İki sütunlu satır (iOS `satir(_:_:)`): etiket rolü `.satir`, değer mono 10. */
export const EtiketSatiri: React.FC<{ etiket: string; deger: string; testID?: string }> = ({ etiket, deger, testID }) => {
  const t = useTema();
  return (
    <View style={stil.satir} testID={testID}>
      <Yazi rol="satir" renk={t.renk.solukIkincil}>
        {etiket}
      </Yazi>
      <Yazi mono={[10, 400]} renk={metinAlfa(t, 0.72)}>
        {deger}
      </Yazi>
    </View>
  );
};

const stil = StyleSheet.create({
  ekran: { flex: 1 },
  cubuk: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderBottomWidth: 1 },
  geri: { justifyContent: 'center' },
  govde: { padding: 12, gap: 12 },
  baslik: { gap: 4 },
  satir: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 },
  eylem: { justifyContent: 'center', alignSelf: 'stretch' },
  muhur: { borderRadius: 999, paddingHorizontal: 4, paddingVertical: 2, alignSelf: 'center' },
  muhurYazi: { fontSize: 7, letterSpacing: 0.5 },
  glif: { fontSize: 8 },
});
