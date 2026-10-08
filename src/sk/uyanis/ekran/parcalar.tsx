/**
 * Uyanışın ORTAK parçaları (A-8) — iOS `RDLYazi` rolleri, `SKRozet`,
 * `SKAksiyonTusu`, kart kabuğu, `Ring.tsx` halkası, imleç ve nabız.
 *
 * Roller kabuğun tablosundan (`kabuk/tema.ts`, geçici ev — kalıcı ev A-7);
 * kabukta olmayan üç rol (`istem` · `buyukDeger` · `sonucDegeri`) iOS
 * `RDLYazi.swift`ten burada tanımlı ve A-7 temayı taşırken buraya gelir.
 * "Aynı rol = aynı görünüm" (§0.3): LONG/SHORT ve UP/DOWN aynı tuş rolü.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { Text } from '../../harf/Metin';
import Svg, { Circle, Path } from 'react-native-svg';
import { OLCU, rdl, yaziRolu, type SkYaziRolu } from '../../kabuk/tema';
import { fx, type HisTuru } from '../../fx/fx';

export const r = () => rdl();

/**
 * Duruma bağlı (render anında hesaplanan) stil. Sabit stil `StyleSheet`te durur;
 * bu yalnız tema rengi, opaklık ya da ölçü gibi değişen değerler içindir.
 */
export const dinamik = (o: ViewStyle & TextStyle): ViewStyle & TextStyle => o;

/** `#RRGGBB` + alfa → `#RRGGBBAA` (iOS `.opacity(a)`); başka biçim olduğu gibi. */
export const alfa = (renk: string, a: number): string =>
  /^#[0-9a-fA-F]{6}$/.test(renk) ? renk + Math.round(a * 255).toString(16).padStart(2, '0') : renk;

/** iOS `rdlTusGolgesi`: koyu temada kart %55 (M0 `--keyshadow`). */
export const tusGolgesi = (): string => 'rgb(6,19,26)';

// ── Yazı ────────────────────────────────────────────────────────────────────
export type UyanisRolu = SkYaziRolu | 'istem' | 'buyukDeger' | 'sonucDegeri' | 'govde';

const MONO = yaziRolu('etiket').fontFamily;

const ekRol = (rol: UyanisRolu): TextStyle => {
  switch (rol) {
    case 'istem':
      return { fontFamily: MONO, fontSize: 12, letterSpacing: 0.3 * 12, fontWeight: '400', textTransform: 'uppercase', includeFontPadding: false };
    case 'buyukDeger':
      return { fontFamily: MONO, fontSize: 18, letterSpacing: 0, fontWeight: '700', includeFontPadding: false };
    case 'sonucDegeri':
      return { fontFamily: MONO, fontSize: 30, letterSpacing: 0, fontWeight: '700', includeFontPadding: false };
    case 'govde':
      return { fontFamily: MONO, fontSize: 14, letterSpacing: 0, fontWeight: '400', lineHeight: 22, includeFontPadding: false };
    default:
      return yaziRolu(rol) as TextStyle;
  }
};

type YaziProps = TextProps & { rol: UyanisRolu; renk: string; tekSatir?: boolean; mono?: boolean; style?: StyleProp<TextStyle> };

export const UYazi: React.FC<YaziProps> = ({ rol, renk, tekSatir, mono, style, children, ...rest }) => (
  <Text
    {...rest}
    numberOfLines={tekSatir ? 1 : rest.numberOfLines}
    adjustsFontSizeToFit={tekSatir}
    minimumFontScale={0.7}
    style={[ekRol(rol), { color: renk }, mono ? { fontVariant: ['tabular-nums'] } : null, style]}
  >
    {children}
  </Text>
);

// ── Rozet (iOS `SKRozet`) ───────────────────────────────────────────────────
export const Rozet: React.FC<{ metin: string; renk: string; bicim?: 'cerceve' | 'ciplak' | 'dolgu'; nokta?: boolean }> = ({
  metin, renk, bicim = 'cerceve', nokta,
}) => (
  <View
    style={[
      s.rozet,
      bicim === 'cerceve' && dinamik({ borderWidth: 1, borderColor: alfa(renk, 0.6) }),
      bicim === 'dolgu' && { backgroundColor: renk },
    ]}
  >
    {nokta && <View style={[s.nokta, { backgroundColor: renk }]} />}
    <UYazi rol="rozet" renk={bicim === 'dolgu' ? r().vurguUstu : renk} tekSatir>
      {metin}
    </UYazi>
  </View>
);

// ── Aksiyon tuşu (iOS `SKAksiyonTusu`) ──────────────────────────────────────
/**
 * Eylem BASIŞTA koşar (iOS `SKBasisMandali`: basıştan sonra parmağı kaydırıp
 * bırakmak eylemi iptal etmez; en hızlı tepki). Haptik `.medium`.
 */
export const AksiyonTusu: React.FC<{
  etiket: string;
  ikon?: string;
  ikonYanda?: boolean;
  altYazi?: string;
  renk?: string;
  bicim?: 'tus' | 'birincil';
  golge?: number;
  genislik?: number;
  yukseklik?: number;
  asgariYukseklik?: number;
  acik?: boolean;
  secili?: boolean;
  basildi: () => void;
  testID?: string;
}> = ({ etiket, ikon, ikonYanda, altYazi, renk, bicim = 'tus', golge = 6, genislik, yukseklik, asgariYukseklik = 72, acik = true, secili, basildi, testID }) => {
  const c = r();
  const tusRengi = renk ?? c.vurgu;
  const etkin = acik || !!secili;
  const bas = () => {
    if (!acik) return;
    fx.his('medium');
    basildi();
  };
  if (bicim === 'birincil') {
    return (
      <Pressable testID={testID} accessibilityRole="button" onPressIn={bas} disabled={!acik} style={[s.birincil, dinamik({ backgroundColor: c.vurgu, opacity: etkin ? 1 : 0.4 })]}>
        <UYazi rol="dugme" renk={c.vurguUstu} tekSatir>{etiket}</UYazi>
      </Pressable>
    );
  }
  const boy: ViewStyle = genislik != null && yukseklik != null ? { width: genislik, height: yukseklik } : { flex: 1, minHeight: asgariYukseklik };
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ disabled: !etkin, selected: !!secili }} onPressIn={bas} disabled={!acik} style={[boy, dinamik({ opacity: etkin ? 1 : 0.4 })]}>
      <View style={[StyleSheet.absoluteFill, s.tusGolge, { backgroundColor: tusGolgesi(), top: golge, bottom: -golge }]} />
      <View style={[StyleSheet.absoluteFill, s.tus, { borderColor: tusRengi, backgroundColor: secili ? c.vurgu10 : c.girdi }]}>
        {ikon && !ikonYanda && <UYazi rol="tus" renk={tusRengi}>{ikon}</UYazi>}
        <View style={s.satir}>
          {ikon && ikonYanda && <UYazi rol="rozet" renk={tusRengi}>{ikon}</UYazi>}
          <UYazi rol="tus" renk={tusRengi} tekSatir>{etiket}</UYazi>
        </View>
        {altYazi != null && <UYazi rol="etiket" renk={c.soluk} tekSatir mono>{altYazi}</UYazi>}
      </View>
    </Pressable>
  );
};

/**
 * Sessiz düğme rolü (`.dugme` + soluk) — CLOSE NOW · Not now · Cancel aynı rol.
 * `hisTuru`: iOS çağrı yerinin haptiği (varsayılan light); geri / kapatma `null` (iOS
 * `GuestEntryView` "his:[YOK] — GERİ / KAPATMA").
 */
export const SessizDugme: React.FC<{
  etiket: string; renk?: string; basildi: () => void; acik?: boolean; cerceve?: string; testID?: string; hisTuru?: HisTuru | null;
}> = ({
  etiket, renk, basildi, acik = true, cerceve, testID, hisTuru = 'light',
}) => (
  <Pressable
    testID={testID}
    accessibilityRole="button"
    disabled={!acik}
    onPress={() => {
      if (hisTuru) fx.his(hisTuru);
      basildi();
    }}
    style={[s.sessiz, cerceve ? dinamik({ borderWidth: 1, borderColor: cerceve, borderRadius: OLCU.dugmeKosesi, marginVertical: 0, paddingHorizontal: 12 }) : null]}
  >
    <UYazi rol="dugme" renk={renk ?? r().soluk} tekSatir>{etiket}</UYazi>
  </Pressable>
);

// ── Kart kabuğu ─────────────────────────────────────────────────────────────
export const Kart: React.FC<{ cerceve?: string; kalin?: boolean; kose?: number; ic?: number; style?: StyleProp<ViewStyle>; children: React.ReactNode }> = ({
  cerceve, kalin, kose = 8, ic = 16, style, children,
}) => {
  const c = r();
  return (
    <View style={[dinamik({ backgroundColor: c.kart, borderRadius: kose, borderWidth: kalin ? 2 : 1, borderColor: cerceve ?? c.cizgi, padding: ic, alignSelf: 'stretch' }), style]}>
      {children}
    </View>
  );
};

// ── Halka (`Ring.tsx`) ──────────────────────────────────────────────────────
/** `kalan` 0…1 — tepeden saat yönünde. */
export const Halka: React.FC<{ cap: number; kalan: number; renk: string; iz: string; cizgi?: number; children?: React.ReactNode }> = ({
  cap, kalan, renk, iz, cizgi = 3, children,
}) => {
  const yaricap = (cap - cizgi) / 2;
  const cevre = 2 * Math.PI * yaricap;
  return (
    <View style={dinamik({ width: cap, height: cap, alignItems: 'center', justifyContent: 'center' })}>
      <Svg width={cap} height={cap} style={StyleSheet.absoluteFill}>
        <Circle cx={cap / 2} cy={cap / 2} r={yaricap} stroke={iz} strokeWidth={cizgi} fill="none" />
        <Circle
          cx={cap / 2}
          cy={cap / 2}
          r={yaricap}
          stroke={renk}
          strokeWidth={cizgi}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${cevre} ${cevre}`}
          strokeDashoffset={cevre * (1 - Math.max(0, Math.min(1, kalan)))}
          transform={`rotate(-90 ${cap / 2} ${cap / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
};

// ── Alev (iOS SF Symbol `flame.fill` — rolün rengini taşır) ─────────────────
export const Alev: React.FC<{ boy?: number; renk?: string }> = ({ boy = 14, renk }) => (
  <Svg width={boy} height={boy} viewBox="0 0 24 24" accessibilityElementsHidden>
    <Path
      d="M12 2c.6 3.2-1.4 5-3 6.8C7.4 10.6 6 12.4 6 15a6 6 0 0 0 12 0c0-2.4-1-4.3-2.4-5.9-.2 1.5-.9 2.6-2.1 3.2.6-3.4-.2-7.2-1.5-10.3Z"
      fill={renk ?? r().vurgu}
    />
  </Svg>
);

// ── Saat kancası: `ms` kadansında yeniden çizer (iOS `TimelineView(.periodic)`) ──
export const useKadans = (ms: number, etkin = true): number => {
  const [an, setAn] = useState(() => Date.now());
  useEffect(() => {
    if (!etkin) return;
    const t = setInterval(() => setAn(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms, etkin]);
  return an;
};

// ── İmleç (`Cursor`: 1,05 sn, steps(1)) ─────────────────────────────────────
export const Imlec: React.FC = () => {
  const an = useKadans(525);
  return <View accessibilityElementsHidden style={[s.imlec, dinamik({ backgroundColor: r().vurgu, opacity: Math.floor(an / 525) % 2 === 0 ? 1 : 0 })]} />;
};

// ── Nabız (`pulse-amber` 1,6 sn, 0,55 ↔ 1) — native sürücü, JS kare yok ─────
export const Nabiz: React.FC<{ children: React.ReactNode; style?: StyleProp<ViewStyle> }> = ({ children, style }) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [v]);
  return <Animated.View style={[style, { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }]}>{children}</Animated.View>;
};

/** Yay girişi (iOS `RDLMotion.panel` 0,34 / 0,86): ölçek + opaklık + kayma. */
export const Giris: React.FC<{ olcek?: number; y?: number; x?: number; children: React.ReactNode; style?: StyleProp<ViewStyle> }> = ({
  olcek = 1, y = 0, x = 0, children, style,
}) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, damping: 20, stiffness: 240, mass: 1, useNativeDriver: true }).start();
  }, [v]);
  const ara = (a: number, b: number) => v.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ scale: ara(olcek, 1) }, { translateY: ara(y, 0) }, { translateX: ara(x, 0) }] }]}>
      {children}
    </Animated.View>
  );
};

const s = StyleSheet.create({
  rozet: { flexDirection: 'row', alignItems: 'center', gap: 4, height: OLCU.rozetYuksekligi, paddingHorizontal: 6, borderRadius: OLCU.cipKosesi, alignSelf: 'flex-start' },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  birincil: { minHeight: OLCU.hedef, paddingHorizontal: 20, borderRadius: OLCU.dugmeKosesi, alignItems: 'center', justifyContent: 'center' },
  tus: { borderRadius: OLCU.tusKosesi, borderWidth: 2, alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 12 },
  tusGolge: { borderRadius: OLCU.tusKosesi },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sessiz: { minHeight: OLCU.hedef, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  imlec: { width: 8, height: 16, marginLeft: 2 },
});
