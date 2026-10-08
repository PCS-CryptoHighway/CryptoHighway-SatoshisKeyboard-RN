/**
 * Sezon ekranlarının ortak parçaları (A-19). Tema TEK kapıdan: `useTema()`.
 *
 * iOS adı → burada:
 *   `.pageTitle` + sistem geri tuşu ... `SezonSayfasi`
 *   `.rdlYazi(rol)` ................... `SezonYazi`
 *   `StarfieldBackdrop` ............... `YildizAlani` (tohumlu, kare başına aynı yer)
 *   `GradientButton` .................. `GradyanDugme`
 *   SF Symbol ......................... `SezonIkon` (yollar kod; pakete varlık eklenmez)
 *   `.showInAppToast` / kutlama sahnesi  `DuyuruSeridi` (kutlama.ts gerekçesi)
 */
import React, { useEffect, useMemo, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import i18next from 'i18next';
import { aileCoz, aileStili, useTema, type Tema } from '../../tema';
import type { Agirlik } from '../../tema/platform';
import type { SkYaziRolu } from '../../tema/tokens';
import { his } from '../../kabuk/his';
import { useSezonDuyurusu, type DuyuruTonu } from './kutlama';

// ── Renk ────────────────────────────────────────────────────────────────

/**
 * Tema rolleri + iOS'un TEMAYA BAĞLANMAYAN kimlik sabitleri. Değerler iOS
 * `Extensions&Enums/Color.swift` (`origin/sk`): `brandBlue` 60A5FA ·
 * `tierPremium` 00BFFF · `brandAmberBright` FBBF24 · `statusRehber` 8AA0AA.
 * Tema rolü olanlar (`brandPurple`=menekşe, `brandGreen`=kazanç,
 * `brandAmber`=amber, `brandCyan`=vurgu) temadan okunur.
 */
export const KIMLIK = {
  brandBlue: '#60A5FA',
  tierPremium: '#00BFFF',
  brandAmberBright: '#FBBF24',
  statusRehber: '#8AA0AA',
} as const;

export const sezonRenkleri = (t: Tema) => ({
  ...t.renk,
  menekse: t.renk.menekse,
  kazanc: t.renk.kazanc,
  mavi: KIMLIK.brandBlue,
  premium: KIMLIK.tierPremium,
  amberParlak: KIMLIK.brandAmberBright,
  rehber: KIMLIK.statusRehber,
});
export type SezonRenkleri = ReturnType<typeof sezonRenkleri>;

export const useSezonRenkleri = () => {
  const t = useTema();
  return useMemo(() => sezonRenkleri(t), [t]);
};

/** `#RRGGBB` ya da `rgba(r,g,b,a)` → aynı rengin `a` saydamlığı (iOS `.opacity(a)`). */
export const saydam = (renk: string, a: number): string => {
  const k = Math.max(0, Math.min(1, a));
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(renk);
  if (hex) {
    return `rgba(${parseInt(hex[1], 16)},${parseInt(hex[2], 16)},${parseInt(hex[3], 16)},${k})`;
  }
  const rgba = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(renk);
  if (rgba) {
    const taban = rgba[4] === undefined ? 1 : Number(rgba[4]);
    return `rgba(${rgba[1]},${rgba[2]},${rgba[3]},${taban * k})`;
  }
  return renk;
};

/** Sunucu rengi ("8B5CF6" / "#8B5CF6") → `#RRGGBB`; geçersizse `undefined` (iOS `Color(hex:)` boşta düşer). */
export const sunucuRengi = (hex: string | undefined): string | undefined => {
  if (!hex) return undefined;
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  return m ? `#${m[1].toUpperCase()}` : undefined;
};

// ── Yazı ────────────────────────────────────────────────────────────────

type YaziProps = {
  rol?: SkYaziRolu;
  renk: string;
  boy?: number;
  agirlik?: TextStyle['fontWeight'];
  mono?: boolean;
  tekSatir?: boolean;
  ortala?: boolean;
  style?: StyleProp<TextStyle>;
  testID?: string;
  accessibilityLabel?: string;
  children: React.ReactNode;
};

/** Serbest ağırlık → ailenin kesimi (400 · 700 · 900; A-7 `platform.ts` üç kesim taşır). */
export const agirlikEsle = (a: TextStyle['fontWeight'] | number | undefined): Agirlik => {
  const n = a === 'bold' ? 700 : a === 'normal' || a === undefined ? 400 : Number(a);
  return !Number.isFinite(n) ? 400 : n >= 900 ? 900 : n >= 600 ? 700 : 400;
};

/**
 * Rol varsa iOS `.rdlYazi(rol)` (punto/aralık/kasa temadan); yoksa iOS
 * `.font(.inter(n))` / `.system(n, .monospaced)` karşılığı serbest punto.
 *
 * Aile + ağırlık `aileStili`nden: Inter'e `fontWeight` VERİLMEZ (Android
 * ağırlıklı istekte sistem sans'ına düşer — A-7 bulgusu); kesim dosyanın kendisi.
 * `mono` = iOS `.monospaced` → `sfMono` ailesi.
 */
export const SezonYazi: React.FC<YaziProps> = ({
  rol,
  renk,
  boy,
  agirlik,
  mono,
  tekSatir,
  ortala,
  style,
  testID,
  accessibilityLabel,
  children,
}) => {
  const t = useTema();
  const rolStili = rol ? t.yazi[rol] : undefined;
  const kesim = agirlikEsle(agirlik ?? (rolStili ? aileCoz(rolStili)?.agirlik : undefined));
  const aile = mono ? 'sfMono' : rolStili ? undefined : t.preset.govde;
  const taban: TextStyle = rolStili
    ? { ...rolStili, ...(aile || agirlik ? aileStili(aile ?? aileCoz(rolStili)?.aile ?? t.preset.govde, kesim) : null) }
    : { fontSize: boy ?? 12, letterSpacing: 0, includeFontPadding: false, ...aileStili(aile ?? t.preset.govde, kesim) };
  return (
    <Text
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      numberOfLines={tekSatir ? 1 : undefined}
      adjustsFontSizeToFit={tekSatir}
      minimumFontScale={0.7}
      style={[
        taban,
        boy && rol ? { fontSize: boy } : null,
        mono ? styles.mono : null,
        ortala ? styles.ortala : null,
        { color: renk },
        style,
      ]}
    >
      {children}
    </Text>
  );
};

// ── İkon (SF Symbol → yol) ──────────────────────────────────────────────

const YOL: Record<string, string> = {
  'flag.checkered':
    'M5 3h2v18H5V3zm3 1h11l-2 4 2 4H8V4zm2 1v2h2V5h-2zm4 0v2h2V5h-2zm-2 2v2h2V7h-2zm4 0v2h1.5l-.5-1 .5-1H16zm-6 2v2h2V9h-2zm4 0v2h2V9h-2z',
  'calendar.badge.clock':
    'M7 2h2v2h6V2h2v2h3v8.3A6 6 0 0 0 12.3 20H4V4h3V2zm-1 7v9h6.1A6 6 0 0 1 18 11.1V9H6zm12 4a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm-.75 2v3.3l2.4 1.4.75-1.3-1.65-.95V15h-1.5z',
  calendar: 'M7 2h2v2h6V2h2v2h3v16H4V4h3V2zM6 9v9h12V9H6z',
  'crown.fill': 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7zm2 13h14v2H5v-2z',
  crown: 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5L3 7zm3.6 4.6L7.7 16h8.6l1.1-4.4-1.5 1.3L12 7.8 8.1 12.9l-1.5-1.3z',
  'lock.fill': 'M7 10V7a5 5 0 0 1 10 0v3h2v12H5V10h2zm2 0h6V7a3 3 0 0 0-6 0v3z',
  'checkmark.seal.fill':
    'M12 1l2.4 2.1 3.1-.4.9 3 2.8 1.5-.9 3 1.5 2.8-2.4 2 .1 3.2-3.1.6-1.5 2.8L12 20.4l-2.9 1.2-1.5-2.8-3.1-.6.1-3.2-2.4-2L3.7 10l-.9-3 2.8-1.5.9-3 3.1.4L12 1zm-1.2 13.6L7.6 11.4 6.2 12.8l4.6 4.6 7-7-1.4-1.4-5.6 5.6z',
  'checkmark.circle.fill': 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1.2 13.6L7.6 12.4 6.2 13.8l4.6 4.6 7-7-1.4-1.4-5.6 5.6z',
  'archivebox.fill': 'M3 3h18v5H3V3zm1 6h16v12H4V9zm5 3v2h6v-2H9z',
  'bolt.fill': 'M13 2 4 14h6l-1 8 9-12h-6l1-8z',
  'sunrise.fill':
    'M12 2l3 3h-2v4h-2V5H9l3-3zM2 18h20v2H2v-2zm4.9-2a5.1 5.1 0 0 1 10.2 0H6.9zM3.5 9.9l1.4-1.4 2.1 2.1-1.4 1.4-2.1-2.1zm13 .7 2.1-2.1 1.4 1.4-2.1 2.1-1.4-1.4z',
  'gift.fill': 'M4 8h16v4H4V8zm1 5h6v8H5v-8zm8 0h6v8h-6v-8zM8.5 3a2.5 2.5 0 0 1 3.5 1.2A2.5 2.5 0 1 1 15.5 7h-7a2 2 0 0 1 0-4z',
  'arrow.left.arrow.right': 'M7 4l1.4 1.4L6.8 7H20v2H6.8l1.6 1.6L7 12 3 8l4-4zm10 8 4 4-4 4-1.4-1.4 1.6-1.6H4v-2h13.2l-1.6-1.6L17 12z',
  'figure.martial.arts':
    'M13 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm-3 5h5l4 3-1.2 1.6L15 10v4l3 7h-2.2L13 15h-1l-2.5 6H7.3L10 13V9.5L6.7 12 5.5 10.4 10 7z',
  sparkles: 'M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8L10 2zm8 10 .9 2.1L21 15l-2.1.9L18 18l-.9-2.1L15 15l2.1-.9L18 12z',
  'dot.radiowaves.left.and.right':
    'M12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM6.3 6.3l1.4 1.4a6 6 0 0 0 0 8.6l-1.4 1.4a8 8 0 0 1 0-11.4zm11.4 0a8 8 0 0 1 0 11.4l-1.4-1.4a6 6 0 0 0 0-8.6l1.4-1.4z',
  'person.3.fill':
    'M12 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM5 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm14 0a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM12 12c3.3 0 6 1.8 6 4v2H6v-2c0-2.2 2.7-4 6-4zM5 13c.6 0 1.1.1 1.6.2A5 5 0 0 0 4.5 16v2H1v-2c0-1.7 1.8-3 4-3zm14 0c2.2 0 4 1.3 4 3v2h-3.5v-2a5 5 0 0 0-2.1-2.8c.5-.1 1-.2 1.6-.2z',
  'star.fill': 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2z',
  'chart.line.uptrend.xyaxis': 'M3 3v18h18v-2H5V3H3zm15.3 4-4.3 4.3-3-3L6 13.3 7.4 14.7 11 11l3 3 5.7-5.7L18.3 7z',
  'arrow.clockwise': 'M12 4a8 8 0 1 0 8 8h-2a6 6 0 1 1-1.8-4.3L14 10h6V4l-2.4 2.4A8 8 0 0 0 12 4z',
  'chevron.right': 'M9 5l7 7-7 7-1.4-1.4 5.6-5.6-5.6-5.6L9 5z',
  'seal.fill':
    'M12 1l2.4 2.1 3.1-.4.9 3 2.8 1.5-.9 3 1.5 2.8-2.4 2 .1 3.2-3.1.6-1.5 2.8L12 20.4l-2.9 1.2-1.5-2.8-3.1-.6.1-3.2-2.4-2L3.7 10l-.9-3 2.8-1.5.9-3 3.1.4L12 1z',
  'circle.hexagongrid.fill':
    'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-2.5 5L8 9.5l1.5 2.5h3L14 9.5 12.5 7h-3zm-4 6L4 15.5 5.5 18h3l1.5-2.5L8.5 13h-3zm8 0L12 15.5l1.5 2.5h3l1.5-2.5-1.5-2.5h-3z',
  'shippingbox.fill': 'M12 2l9 4.5v11L12 22l-9-4.5v-11L12 2zm0 2.2L6.3 7 12 9.8 17.7 7 12 4.2zM5 8.6v7.7l6 3V11.6l-6-3zm14 0-6 3v7.7l6-3V8.6z',
  'person.crop.circle.badge.exclamationmark':
    'M10 2a8 8 0 0 1 7.9 6.6A6 6 0 0 0 11 18.9 8 8 0 1 1 10 2zm0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm8 6a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm-.8 2v4h1.6v-4h-1.6zm0 5v1.5h1.6V18h-1.6z',
  'chevron.up.circle.fill': 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 6-5 5 1.4 1.4 3.6-3.6 3.6 3.6L17 13l-5-5z',
  'shield.lefthalf.filled': 'M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3zm0 2.1v15.8c3.4-1.4 6-5 6-8.9V6.4l-6-2.3z',
};

export const SezonIkon: React.FC<{ ad: string; boy: number; renk: string; style?: StyleProp<ViewStyle> }> = ({
  ad,
  boy,
  renk,
  style,
}) => {
  const d = YOL[ad];
  return (
    <View style={[{ width: boy, height: boy }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={boy} height={boy} viewBox="0 0 24 24">
        {d ? <Path d={d} fill={renk} fillRule="evenodd" /> : null}
      </Svg>
    </View>
  );
};
/** Test ve denetim: çizilebilen glif adları (bilinmeyen ad boş çizer — uydurma yok). */
export const SEZON_IKONLARI = Object.keys(YOL);

// ── Yıldız alanı (StarfieldBackdrop) ────────────────────────────────────

/** Tohumlu üreteç — yıldızların yeri her çizimde AYNI (titreme yok, veri değil süs). */
const MOD32 = 4294967296;
const tohumlu = (tohum: number) => {
  let s = Math.abs(Math.trunc(tohum)) % MOD32;
  return () => {
    s = (s * 1664525 + 1013904223) % MOD32;
    return s / MOD32;
  };
};

export const YildizAlani: React.FC<{ adet: number; yukseklik: number; vurgu: string; tohum?: number }> = ({
  adet,
  yukseklik,
  vurgu,
  tohum = 7,
}) => {
  const yildizlar = useMemo(() => {
    const r = tohumlu(tohum + adet);
    return Array.from({ length: adet }, () => ({ x: r() * 100, y: r() * 100, ap: 0.4 + r() * 1.2, op: 0.15 + r() * 0.55 }));
  }, [adet, tohum]);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { height: yukseklik }]}>
      <Svg width="100%" height={yukseklik} viewBox={`0 0 100 ${100}`} preserveAspectRatio="none">
        {yildizlar.map((y, i) => (
          <Circle key={i} cx={y.x} cy={y.y} r={y.ap / 3} fill={i % 7 === 0 ? vurgu : '#FFFFFF'} opacity={y.op} />
        ))}
        <Rect x="0" y="0" width="100" height="100" fill={saydam(vurgu, 0.04)} />
      </Svg>
    </View>
  );
};

// ── Düğme ───────────────────────────────────────────────────────────────

export const GradyanDugme: React.FC<{
  baslik: string;
  renkler: [string, string];
  murekkep?: string;
  onPress: () => void;
  testID?: string;
  devreDisi?: boolean;
}> = ({ baslik, renkler, murekkep, onPress, testID, devreDisi }) => {
  const t = useTema();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!devreDisi }}
      disabled={devreDisi}
      onPress={() => {
        his('light');
        onPress();
      }}
      style={({ pressed }) => [styles.dugmeDis, { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
    >
      <LinearGradient colors={renkler} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.dugme, { borderRadius: t.olcu.dugmeKosesi }]}>
        <Text style={[t.yazi.dugme, { color: murekkep ?? '#FFFFFF' }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {baslik}
        </Text>
      </LinearGradient>
    </Pressable>
  );
};

// ── İlerleme çubuğu (HeroXPBar · SpacedLinearProgressStyle) ─────────────

/**
 * Dolum `scaleX` ile (yerel sürücü, 120 Hz bütçesinde düzen hesabı yok);
 * iOS'un easeOut 0,7 sn dolumu. Shimmer tek atış — `repeatForever` YOK.
 */
export const IlerlemeCubugu: React.FC<{ oran: number; dolgu: string; zemin: string; yukseklik?: number; testID?: string; parilti?: boolean }> = ({
  oran,
  dolgu,
  zemin,
  yukseklik = 6,
  testID,
  parilti,
}) => {
  const hedef = Math.max(0, Math.min(1, Number.isFinite(oran) ? oran : 0));
  const dolum = useRef(new Animated.Value(0)).current;
  const isik = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(dolum, { toValue: hedef, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    if (parilti) {
      isik.setValue(0);
      Animated.timing(isik, { toValue: 1, duration: 850, delay: 180, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
    }
  }, [hedef, dolum, isik, parilti]);
  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(hedef * 100) }}
      style={[styles.cubuk, { height: yukseklik, backgroundColor: zemin, borderRadius: yukseklik / 2 }]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          styles.solKoken,
          { backgroundColor: dolgu, borderRadius: yukseklik / 2, transform: [{ scaleX: dolum }] },
        ]}
      />
      {parilti ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.parilti,
            {
              opacity: isik.interpolate({ inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 0.85, 0.85, 0] }),
              transform: [{ translateX: isik.interpolate({ inputRange: [0, 1], outputRange: [-60, 360] }) }],
            },
          ]}
        />
      ) : null}
    </View>
  );
};

// ── Durum parçaları ─────────────────────────────────────────────────────

export const Yukleniyor: React.FC<{ renk: string }> = ({ renk }) => (
  <View style={styles.orta} testID="sezon-yukleniyor">
    <ActivityIndicator color={renk} />
  </View>
);

/** iOS "Sealed." boş durum kalıbı: glif + başlık + sebep (buton yok). */
export const MuhurluDurum: React.FC<{ ikon: string; baslik: string; govde: string; testID: string }> = ({ ikon, baslik, govde, testID }) => {
  const r = useSezonRenkleri();
  return (
    <View style={styles.orta} testID={testID}>
      <SezonIkon ad={ikon} boy={32} renk={saydam(r.solukIkincil, 0.5)} />
      <SezonYazi renk={r.metin} boy={16} agirlik="700" ortala style={styles.ustBosluk}>
        {baslik}
      </SezonYazi>
      <SezonYazi renk={r.solukIkincil} boy={12} ortala style={styles.muhurGovde}>
        {govde}
      </SezonYazi>
    </View>
  );
};

// ── Duyuru şeridi ───────────────────────────────────────────────────────

const DUYURU_SURE_MS = 2600;

const tonRengi = (ton: DuyuruTonu, r: SezonRenkleri) =>
  ton === 'premium' ? r.premium : ton === 'uyari' ? r.rehber : r.brandGold;

export const DuyuruSeridi: React.FC = () => {
  const r = useSezonRenkleri();
  const duyuru = useSezonDuyurusu(s => s.duyuru);
  const kapat = useSezonDuyurusu(s => s.kapat);
  const giris = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!duyuru) return;
    his(duyuru.his);
    giris.setValue(0);
    Animated.timing(giris, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    const kimlik = duyuru.kimlik;
    const z = setTimeout(() => kapat(kimlik), DUYURU_SURE_MS);
    return () => clearTimeout(z);
  }, [duyuru, giris, kapat]);
  if (!duyuru) return null;
  const vurgu = tonRengi(duyuru.ton, r);
  return (
    <Animated.View
      testID="sezon-duyuru"
      accessibilityLiveRegion="polite"
      style={[
        styles.duyuru,
        {
          backgroundColor: r.kart,
          borderColor: saydam(vurgu, 0.6),
          shadowColor: vurgu,
          opacity: giris,
          transform: [{ translateY: giris.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) }],
        },
      ]}
    >
      <Pressable onPress={() => kapat(duyuru.kimlik)} accessibilityRole="button">
        {duyuru.ust ? (
          <SezonYazi rol="satir" renk={saydam(vurgu, 0.8)} ortala>
            {duyuru.ust}
          </SezonYazi>
        ) : null}
        <SezonYazi renk={vurgu} boy={14} agirlik="800" ortala testID="sezon-duyuru-baslik">
          {duyuru.baslik}
        </SezonYazi>
        {duyuru.govde ? (
          <SezonYazi renk={r.metin} boy={11} ortala>
            {duyuru.govde}
          </SezonYazi>
        ) : null}
      </Pressable>
    </Animated.View>
  );
};

// ── Sayfa ───────────────────────────────────────────────────────────────

/** İtilen ekranın çerçevesi: geri tuşu + başlık (iOS `.pageTitle`) + duyuru şeridi. */
export const SezonSayfasi: React.FC<{ baslik: string; testID: string; children: React.ReactNode }> = ({
  baslik,
  testID,
  children,
}) => {
  const r = useSezonRenkleri();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  return (
    <View testID={testID} style={[styles.sayfa, { backgroundColor: r.zemin, paddingTop: insets.top }]}>
      <View style={[styles.baslikCubugu, { borderBottomColor: r.cizgi }]}>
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
          <SezonYazi rol="bolum" renk={r.metin}>
            ‹
          </SezonYazi>
        </Pressable>
        <SezonYazi rol="bolum" renk={r.metin} tekSatir style={styles.baslik}>
          {baslik}
        </SezonYazi>
      </View>
      <View style={styles.sayfa}>{children}</View>
      <View pointerEvents="box-none" style={[styles.duyuruKatmani, { top: insets.top + 52 }]}>
        <DuyuruSeridi />
      </View>
    </View>
  );
};

export const styles = StyleSheet.create({
  mono: { fontVariant: ['tabular-nums'] },
  ortala: { textAlign: 'center' },
  solKoken: { transformOrigin: 'left' },
  sayfa: { flex: 1 },
  baslikCubugu: { height: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, borderBottomWidth: 1 },
  geri: { width: 32, height: 44, justifyContent: 'center' },
  baslik: { flex: 1 },
  orta: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 8 },
  ustBosluk: { marginTop: 4 },
  muhurGovde: { paddingHorizontal: 16 },
  dugmeDis: { marginHorizontal: 16 },
  dugme: { height: 46, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  cubuk: { width: '100%', overflow: 'hidden' },
  parilti: { position: 'absolute', top: 0, bottom: 0, width: 60, backgroundColor: 'rgba(255,255,255,0.85)' },
  duyuruKatmani: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  duyuru: {
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 2,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
    minWidth: 240,
  },
});
