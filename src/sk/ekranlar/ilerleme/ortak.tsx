/**
 * İLERLEME — dört ekranın ortak parçaları (A-18). Tema TEK kapıdan: `useTema()`.
 *
 *   `inter()` / `mono()`  ← iOS `.inter(size, weight)` · `.system(design: .monospaced)`:
 *                           CH ekranları iOS'ta da bu iki SABİT aileyle yazar;
 *                           tema ailesi yalnız `rdlYazi` rollerinde (`Yazi`).
 *   `Kart`                ← `.authenticCard()` — SK kart ROLÜ (`t.rol.kart`)
 *   `HoloCerceve`         ← `HoloFrame` (dolgu %4 · çizgi %18 · köşe parantezi · etiket kapsülü)
 *   `YildizZemin`         ← `StarfieldBackdrop` (aynı deterministik tohum, ANİMASYONSUZ)
 *   `SeriRozeti`          ← `StreakBadgeView` (iOS sanatının kendisi, `varlik/`)
 *   `EkranKabugu`         ← itilen ekran: geri + başlık (kabuğun `SkBosKokEkrani` grameri)
 *   `TorenKatmani`        ← AchievementCelebrationHost'un tek kuyruğu (3,5 sn · taş 5 sn)
 */
import React, { useEffect, useMemo } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Text } from '../../harf/Metin';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import i18next from 'i18next';
import { useTema, type Tema } from '../../tema';
import type { SkYaziRolu } from '../../tema';
import { his } from '../../kabuk/his';
import { fx, type HisTuru } from '../../fx/fx';
import { IlerlemeIkon } from './ikon';
import { KADEME_AKSANI, seriKademesi, type SeriKademesi } from './kurallar';
import { useTorenKuyrugu, type Toren } from './durum';

// ── Yazı ─────────────────────────────────────────────────────────────────

export type InterAgirlik = 'regular' | 'medium' | 'semibold' | 'bold' | 'black';
const INTER_DOSYASI: Record<InterAgirlik, string> = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
  black: 'Inter-Black',
};

/** iOS `.inter(punto, weight:)` — ağırlık DOSYANIN kendisi (`fontWeight` verilmez, platform.ts). */
export const inter = (punto: number, agirlik: InterAgirlik = 'regular'): TextStyle => ({
  fontFamily: INTER_DOSYASI[agirlik],
  fontSize: punto,
  includeFontPadding: false,
});

/** iOS `.system(size:weight:design: .monospaced)`. */
export const mono = (punto: number, agirlik: '500' | '600' | '700' | '900' = '700'): TextStyle => ({
  fontFamily: Platform.OS === 'android' ? 'monospace' : 'Menlo',
  fontWeight: agirlik,
  fontSize: punto,
  fontVariant: ['tabular-nums'],
  includeFontPadding: false,
});

type YaziProps = TextProps & { rol: SkYaziRolu; renk: string; style?: StyleProp<TextStyle> };

/** iOS `.rdlYazi(rol)` — tepkili (tema değişince yeniden çizilir). */
export const Yazi: React.FC<YaziProps> = ({ rol, renk, style, children, ...rest }) => {
  const t = useTema();
  return (
    <Text {...rest} style={[t.yazi[rol], { color: renk }, style]}>
      {children}
    </Text>
  );
};

// ── Renk ─────────────────────────────────────────────────────────────────

/** `#RRGGBB` + alfa → `#RRGGBBAA`. */
export const alfa = (renk: string, a: number): string => {
  if (!/^#[0-9a-fA-F]{6}$/.test(renk)) return renk;
  const h = Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, '0');
  return renk + h;
};
export type RenkRol = keyof Tema['tarif'];
/** Temanın bir renk rolünün OPAK hex'i (`#RRGGBB`) — alfa çağıranda (`alfa()`). */
export const hex = (t: Tema, rol: RenkRol): string => `#${t.tarif[rol].hex}`;
/** Tema rolü ya da kimlik hex'i → `#RRGGBB`. */
export const renkCoz = (t: Tema, r: { rol: RenkRol } | { hex: string }): string =>
  'hex' in r ? `#${r.hex}` : hex(t, r.rol);

export const kademeRengi = (t: Tema, k: SeriKademesi) => renkCoz(t, KADEME_AKSANI[k]);

// ── Kart · HoloFrame ─────────────────────────────────────────────────────

export const Kart: React.FC<{ style?: StyleProp<ViewStyle>; children?: React.ReactNode; testID?: string }> = ({
  style,
  children,
  testID,
}) => {
  const t = useTema();
  return (
    <View testID={testID} style={[t.rol.kart, style]}>
      {children}
    </View>
  );
};

export const HoloCerceve: React.FC<{
  vurgu: string;
  etiket?: string;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  testID?: string;
}> = ({ vurgu, etiket, style, children, testID }) => {
  const t = useTema();
  const kose = { borderColor: alfa(vurgu, 0.85) };
  return (
    <View
      testID={testID}
      style={[
        stiller.holo,
        { backgroundColor: alfa(vurgu, 0.04), borderColor: alfa(vurgu, 0.18), borderRadius: t.olcu.kartKosesi },
        style,
      ]}
    >
      {children}
      <View pointerEvents="none" style={[stiller.kose, stiller.koseSolUst, kose]} />
      <View pointerEvents="none" style={[stiller.kose, stiller.koseSagUst, kose]} />
      <View pointerEvents="none" style={[stiller.kose, stiller.koseSolAlt, kose]} />
      <View pointerEvents="none" style={[stiller.kose, stiller.koseSagAlt, kose]} />
      {etiket ? (
        <View
          pointerEvents="none"
          style={[stiller.holoEtiket, { backgroundColor: t.renk.zemin, borderColor: alfa(vurgu, 0.5) }]}
        >
          <Text style={[mono(9, '900'), stiller.letterSpacing2, { color: vurgu }]} numberOfLines={1}>
            {etiket}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

// ── Yıldız zemini (StarfieldBackdrop) ────────────────────────────────────

/** 64 bit işaretsiz sarma (Swift `&*`): `BigInt.asUintN`, bitwise operatör yok (eslint no-bitwise). */
const u64 = (x: bigint) => BigInt.asUintN(64, x);
/** 64 bit XOR — bit bit aritmetikle (yıldız başına bir kez, önbellekli). */
const xor64 = (a: bigint, b: bigint): bigint => {
  let r = 0n;
  let k = 1n;
  for (let i = 0; i < 64; i++) {
    if ((a / k) % 2n !== (b / k) % 2n) r += k;
    k *= 2n;
  }
  return r;
};
/** iOS `Star.init(index:)` — aynı karıştırıcı, aynı tohumlar; render'da kararlı. */
export const yildizTohumu = (i: number, tuz: number): number => {
  let h = u64(BigInt(i) * 0x9e3779b97f4a7c15n);
  h = xor64(h, u64(BigInt(tuz) * 0xbf58476d1ce4e5b9n));
  h = u64(xor64(h, h / 2n ** 31n) * 0x94d049bb133111ebn);
  return Number(BigInt.asUintN(31, h / 2n ** 33n)) / 0x7fffffff;
};
const yildizOnbellegi = new Map<number, Array<{ x: number; y: number; r: number; a: number }>>();
const yildizlar = (sayi: number) => {
  let l = yildizOnbellegi.get(sayi);
  if (!l) {
    l = Array.from({ length: sayi }, (_, i) => ({
      x: yildizTohumu(i, 1),
      y: yildizTohumu(i, 2),
      r: (0.6 + 1.8 * yildizTohumu(i, 3)) / 2,
      a: 0.4 + 0.5 * yildizTohumu(i, 4),
    }));
    yildizOnbellegi.set(sayi, l);
  }
  return l;
};

export const YildizZemin: React.FC<{ sayi: number; yukseklik: number; vurgu: string }> = ({ sayi, yukseklik, vurgu }) => {
  const t = useTema();
  const pro = t.ad === 'pro';
  // iOS: Pro'da `zeminBosluk` 020617 / `deepNavy` 0A1128; öteki temalarda derinlik/zemin.
  const ust = pro ? '#020617' : hex(t, 'derinlik');
  const orta = pro ? '#0A1128' : hex(t, 'zemin');
  const liste = yildizlar(sayi);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { height: yukseklik }]}>
      <Svg width="100%" height={yukseklik}>
        <Defs>
          <LinearGradient id="zg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={ust} />
            <Stop offset="0.5" stopColor={orta} />
            <Stop offset="1" stopColor={ust} />
          </LinearGradient>
          <RadialGradient id="zp" cx="50%" cy="50%" r="55%">
            <Stop offset="0" stopColor={vurgu} stopOpacity={0.18} />
            <Stop offset="1" stopColor={vurgu} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height={yukseklik} fill="url(#zg)" />
        <Rect x="0" y="0" width="100%" height={yukseklik} fill="url(#zp)" />
        {liste.map((s, i) => (
          <Circle
            key={i}
            cx={`${(s.x * 100).toFixed(3)}%`}
            cy={s.y * yukseklik}
            r={s.r}
            fill={hex(t, 'metin')}
            fillOpacity={s.a}
          />
        ))}
      </Svg>
    </View>
  );
};

// ── Seri rozeti ──────────────────────────────────────────────────────────

/** iOS `StreakBadgeT{n}` — gömülü PNG'nin baytları (`kaynak/cikar.mjs`). */
export const ROZET_GORSELI: Record<SeriKademesi, number> = {
  1: require('./varlik/seri-t1.png'),
  2: require('./varlik/seri-t2.png'),
  3: require('./varlik/seri-t3.png'),
  4: require('./varlik/seri-t4.png'),
  5: require('./varlik/seri-t5.png'),
  6: require('./varlik/seri-t6.png'),
  7: require('./varlik/seri-t7.png'),
};
/** Sunucunun `markAsset`i ("StreakBadgeT3") → kademe; tanınmazsa `undefined`. */
export const rozetAdindanKademe = (ad: string): SeriKademesi | undefined => {
  const m = /^StreakBadgeT([1-7])$/.exec(ad);
  return m ? (Number(m[1]) as SeriKademesi) : undefined;
};

export const Hale: React.FC<{ renk: string; cap: number; yaricap: number }> = ({ renk, cap, yaricap }) => (
  <Svg width={cap} height={cap} style={StyleSheet.absoluteFill as never}>
    <Defs>
      <RadialGradient id="hl" cx="50%" cy="50%" r={yaricap}>
        <Stop offset="0" stopColor={renk} stopOpacity={0.45} />
        <Stop offset="1" stopColor={renk} stopOpacity={0} />
      </RadialGradient>
    </Defs>
    <Rect x="0" y="0" width={cap} height={cap} fill="url(#hl)" />
  </Svg>
);

export const SeriRozeti: React.FC<{ seri?: number; kademe?: SeriKademesi; boy: number; hale?: boolean; soluk?: boolean }> = ({
  seri = 0,
  kademe,
  boy,
  hale,
  soluk,
}) => {
  const t = useTema();
  const k = kademe ?? seriKademesi(seri);
  const cap = boy * 1.6;
  const opaklik = soluk ? 0.35 : 1;
  return (
    <View style={[stiller.alignItemsCenterJustifyContentCenter, { width: hale ? cap : boy, height: hale ? cap : boy }]}>
      {hale ? <Hale renk={kademeRengi(t, k)} cap={cap} yaricap={(boy * 0.85) / cap} /> : null}
      <Image
        source={ROZET_GORSELI[k]}
        style={{ width: boy, height: boy, opacity: opaklik }}
        // Kilitli rozet RENKSİZ (iOS `.saturation(0)`): Android'de doygunluk süzgeci
        // yok; gri ton `tintColor` DEĞİL (rozeti düz siluete çevirirdi) → opaklık + gri örtü.
        accessibilityIgnoresInvertColors
      />
      {soluk ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, stiller.alignItemsCenterJustifyContentCenter]}>
          <View style={{ width: boy, height: boy, borderRadius: boy * 0.22, backgroundColor: alfa('#808080', 0.45) }} />
        </View>
      ) : null}
    </View>
  );
};

// ── İlerleme çubuğu ──────────────────────────────────────────────────────

let cubukSayaci = 0;
export const IlerlemeCubugu: React.FC<{ kesir: number; renkler: [string, string]; yukseklik: number; zemin: string }> = ({
  kesir,
  renkler,
  yukseklik,
  zemin,
}) => {
  const id = useMemo(() => `ic${++cubukSayaci}`, []);
  const k = Math.max(0, Math.min(1, kesir));
  return (
    <View style={[stiller.overflowHidden, { height: yukseklik, borderRadius: yukseklik / 2, backgroundColor: zemin }]}>
      <View style={[stiller.minWidth2OverflowHidden, { width: `${k * 100}%`, height: yukseklik, borderRadius: yukseklik / 2 }]}>
        <Svg width="100%" height={yukseklik}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={renkler[0]} />
              <Stop offset="1" stopColor={renkler[1]} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height={yukseklik} fill={`url(#${id})`} />
        </Svg>
      </View>
    </View>
  );
};

/** Yatay iki renkli dolgu (düğme zemini). */
export const Degrade: React.FC<{ renkler: [string, string]; kose: number }> = ({ renkler, kose }) => {
  const id = useMemo(() => `dg${++cubukSayaci}`, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, stiller.overflowHidden, { borderRadius: kose }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={renkler[0]} />
            <Stop offset="1" stopColor={renkler[1]} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
};

// ── Düğme (LFAPressStyle) ────────────────────────────────────────────────

export const Bas: React.FC<{
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  testID?: string;
  accessibilityLabel?: string;
  /** VoiceOver/TalkBack ipucu (iOS `.accessibilityHint`). */
  accessibilityHint?: string;
  hisTuru?: HisTuru | null;
}> = ({ onPress, disabled, style, children, testID, accessibilityLabel, accessibilityHint, hisTuru = 'light' }) => (
  <Pressable
    testID={testID}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    accessibilityHint={accessibilityHint}
    accessibilityState={{ disabled: !!disabled }}
    disabled={disabled}
    onPress={() => {
      if (hisTuru) his(hisTuru);
      onPress();
    }}
    style={({ pressed }) => [style, pressed ? stiller.basili : null]}
  >
    {children}
  </Pressable>
);

// ── İtilen ekran kabuğu ──────────────────────────────────────────────────

export const EkranKabugu: React.FC<{
  baslik: string;
  testID: string;
  /** Dünya İÇİNDE gömülü çizilirken (A-12) kendi başlık çubuğu yok. */
  gomulu?: boolean;
  yenileniyor?: boolean;
  yenile?: () => void;
  ust?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ baslik, testID, gomulu, yenileniyor, yenile, ust, children }) => {
  const t = useTema();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  // Tören TEK yerde çizilir: küresel `SkTorenHost` takılıysa O çizer; değilse
  // (yalnız ekran testleri) yığında iki ilerleme ekranı varsa yalnız ÖNDEKİ.
  const odakta = useIsFocused();
  const kureselHost = useTorenKuyrugu(s => s.kureselHost > 0);
  const ustPay = gomulu ? 0 : insets.top;
  return (
    <View testID={testID} style={[stiller.ekran, { backgroundColor: t.renk.derinlik, paddingTop: ustPay }]}>
      {gomulu ? null : (
        <View style={[stiller.baslikCubugu, { borderBottomColor: t.renk.cizgi, height: t.olcu.hedef }]}>
          <Pressable
            testID={`${testID}-geri`}
            accessibilityRole="button"
            accessibilityLabel={i18next.t('tradeCards.goBack')}
            hitSlop={8}
            onPress={() => {
              // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
              navigation.goBack();
            }}
            style={[stiller.geri, { height: t.olcu.hedef, width: t.olcu.hedef - 12 }]}
          >
            <Yazi rol="bolum" renk={t.renk.metin}>‹</Yazi>
          </Pressable>
          <Yazi rol="bolum" renk={t.renk.metin} numberOfLines={1} style={stiller.baslik}>
            {baslik}
          </Yazi>
        </View>
      )}
      {ust}
      <ScrollView
        testID={`${testID}-kaydirma`}
        showsVerticalScrollIndicator={false}
        refreshControl={
          yenile ? <RefreshControl refreshing={!!yenileniyor} onRefresh={yenile} tintColor={t.renk.vurgu} colors={[t.renk.vurgu]} /> : undefined
        }
      >
        {children}
      </ScrollView>
      {odakta && !kureselHost ? <TorenKatmani /> : null}
    </View>
  );
};

// ── Tören katmanı ────────────────────────────────────────────────────────

export const TOREN_SURESI_MS = 3500;
export const TAS_SURESI_MS = 5000;

/**
 * iOS `AchievementCelebrationHost.present` sesi + haptiği (kimlik sting'i RN'de
 * yok → iOS'un "worn yoksa" dalı): normal `play(.rare, haptic: .successPop)`;
 * kilometre taşı `play(.rare, haptic: .heavy)` + 0,35 sn sonra `playEnhanced(.win)`.
 */
const torenSesi = (tas: boolean) => {
  if (!tas) {
    fx.sistem('rare', 'success');
    return;
  }
  fx.sistem('rare', 'heavy');
  setTimeout(() => fx.eylem('win'), 350);
};

/** Gösterildi kancası tören başına BİR kez (katman yeniden kurulsa da). */
const gosterilenler = new Set<string>();

export const TorenKatmani: React.FC = () => {
  const t = useTema();
  const tepe: Toren | undefined = useTorenKuyrugu(s => s.kuyruk[0]);
  const kapat = useTorenKuyrugu(s => s.kapat);
  useEffect(() => {
    if (!tepe) return;
    if (!gosterilenler.has(tepe.id)) {
      gosterilenler.add(tepe.id);
      tepe.gosterildi?.();
      torenSesi(tepe.kilometreTasi);
    }
    const z = setTimeout(kapat, tepe.kilometreTasi ? TAS_SURESI_MS : TOREN_SURESI_MS);
    return () => clearTimeout(z);
  }, [tepe, kapat]);
  if (!tepe) return null;
  const renk = renkCoz(t, tepe.renk);
  const kademe = tepe.rozet ? rozetAdindanKademe(tepe.rozet) : undefined;
  return (
    <Modal transparent animationType="fade" visible onRequestClose={kapat} statusBarTranslucent>
      <Pressable testID="ilerleme-toren" style={[stiller.torenPerde, { backgroundColor: alfa(hex(t, 'derinlik'), 0.82) }]} onPress={kapat}>
        <View style={[stiller.torenKart, { borderColor: alfa(renk, 0.6), backgroundColor: t.renk.kart }]}>
          <Text style={[mono(10, '900'), stiller.letterSpacing2, { color: renk }]} numberOfLines={1}>
            {tepe.ust}
          </Text>
          <View style={stiller.torenGlif}>
            {kademe ? <SeriRozeti kademe={kademe} boy={64} hale /> : <IlerlemeIkon ad={tepe.glif ?? 'sparkles'} boy={44} renk={renk} />}
          </View>
          <Text testID="ilerleme-toren-baslik" style={[inter(20, 'black'), stiller.textAlignCenter, { color: t.renk.metin }]}>
            {tepe.baslik}
          </Text>
          <Text style={[inter(13, 'medium'), stiller.textAlignCenter, { color: t.renk.soluk }]}>{tepe.aciklama}</Text>
        </View>
      </Pressable>
    </Modal>
  );
};

const stiller = StyleSheet.create({
  holo: { borderWidth: 0.5 },
  kose: { position: 'absolute', width: 14, height: 14 },
  koseSolUst: { left: 0, top: 0, borderLeftWidth: 1.5, borderTopWidth: 1.5 },
  koseSagUst: { right: 0, top: 0, borderRightWidth: 1.5, borderTopWidth: 1.5 },
  koseSolAlt: { left: 0, bottom: 0, borderLeftWidth: 1.5, borderBottomWidth: 1.5 },
  koseSagAlt: { right: 0, bottom: 0, borderRightWidth: 1.5, borderBottomWidth: 1.5 },
  holoEtiket: {
    position: 'absolute',
    left: 12,
    top: -7,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    borderWidth: 0.5,
  },
  basili: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  ekran: { flex: 1 },
  baslikCubugu: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, borderBottomWidth: 1 },
  geri: { justifyContent: 'center' },
  baslik: { flex: 1 },
  torenPerde: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  torenKart: { width: '100%', maxWidth: 360, alignItems: 'center', gap: 10, padding: 20, borderRadius: 16, borderWidth: 1 },
  torenGlif: { minHeight: 72, alignItems: 'center', justifyContent: 'center' },
  textAlignCenter: { textAlign: 'center' },
  letterSpacing2: { letterSpacing: 2 },
  overflowHidden: { overflow: 'hidden' },
  minWidth2OverflowHidden: { minWidth: 2, overflow: 'hidden' },
  alignItemsCenterJustifyContentCenter: { alignItems: 'center', justifyContent: 'center' },
});
