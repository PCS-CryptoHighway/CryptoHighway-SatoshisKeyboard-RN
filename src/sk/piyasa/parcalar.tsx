/**
 * Manipulation + Token Launch ortak yüzey parçaları (A-25; iOS
 * `SKPiyasaParcalari` + `SKYuzeyKarti` + `SKRozet` + `SKIkiKatman`).
 *
 * Kart, rozet, etiket, değer, durum satırı, seçim çipi, birincil/ikincil tuş,
 * token glifi, etiket–değer satırı, hata satırı, sayı girdisi. Hepsi
 * `useTema()`den (tepkili): rol kuralı "aynı rol = aynı görünüm" — yeni rol,
 * yeni malzeme doğmaz. Tek satır sözleşmesi: kırılmaz, en çok %76'ya küçülür.
 */
import React from 'react';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Text } from '../harf/Metin';
import { useTema, type Rdl } from '../tema';
import type { SkYaziRolu } from '../tema/tokens';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { his } from '../kabuk/his';
import { piyasaT } from './metin';
import { oranYonu, yon } from './bicim';
import type { EnstrumanDurumu, TokenDurumu } from './tipler';

/** iOS `SKMetinSozlesmesi.asgariOlcek`. */
export const ASGARI_OLCEK = 0.76;

// ── Yazı ────────────────────────────────────────────────────────────────

type YaziProps = {
  rol: SkYaziRolu;
  renk: string;
  tekSatir?: boolean;
  /** Sarılan yazının satır sınırı (`tekSatir={false}` iken; yoksa sınırsız). */
  satirSiniri?: number;
  /** Rakamlar eşit genişlikte (`monospacedDigit`). */
  rakam?: boolean;
  kalin?: boolean;
  style?: StyleProp<TextStyle>;
  testID?: string;
  children: React.ReactNode;
};

export const PYazi: React.FC<YaziProps> = ({ rol, renk, tekSatir = true, satirSiniri, rakam, kalin, style, testID, children }) => {
  const t = useTema();
  return (
    <Text
      testID={testID}
      numberOfLines={tekSatir ? 1 : satirSiniri}
      adjustsFontSizeToFit={tekSatir}
      minimumFontScale={ASGARI_OLCEK}
      style={[
        t.yazi[rol],
        { color: renk },
        rakam ? stiller.rakam : null,
        kalin ? stiller.kalin : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
};

// ── Renk rolleri ────────────────────────────────────────────────────────

/** Kâr/zarar rengi YUVARLANMIŞ değerden (iOS `skPiyasaRengi`). */
export const pnlRengi = (r: Rdl, n: number) => (yon(n) > 0 ? r.veri : yon(n) < 0 ? r.zarar : r.soluk);
export const oranRengi = (r: Rdl, oran: number) => (oranYonu(oran) > 0 ? r.veri : oranYonu(oran) < 0 ? r.zarar : r.soluk);

// ── Rozet (iOS `SKRozet`: 700 · 10 · 0,15 em · büyük harf · 18 px, köşe 4) ──

type RozetProps = {
  metin: string;
  renk: string;
  bicim?: 'cerceve' | 'dolgu' | 'ciplak';
  /** Yalnız `dolgu`: dolgunun mürekkebi (varsayılan vurgu üstü). */
  murekkep?: string;
  nokta?: boolean;
  testID?: string;
};

export const PRozet: React.FC<RozetProps> = ({ metin, renk, bicim = 'cerceve', murekkep, nokta, testID }) => {
  const t = useTema();
  const yazi = bicim === 'dolgu' ? murekkep ?? t.renk.vurguUstu : renk;
  return (
    <View
      testID={testID}
      style={[
        stiller.rozet,
        { height: t.olcu.rozetYuksekligi },
        bicim === 'dolgu' ? { backgroundColor: renk } : null,
      ]}
    >
      {bicim === 'cerceve' ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, stiller.rozetCerceve, { borderColor: renk }]} /> : null}
      {nokta ? <View style={[stiller.nokta, { backgroundColor: renk }]} /> : null}
      <PYazi rol="rozet" renk={yazi}>
        {metin}
      </PYazi>
    </View>
  );
};

/** Rengin saydam zemini (iOS `renk.opacity(x)`): dizenin biçimine dokunmadan, katmanla. */
export const PSaydamZemin: React.FC<{ renk: string; oran: number; kose?: number }> = ({ renk, oran, kose = 4 }) => (
  <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: renk, opacity: oran, borderRadius: kose }]} />
);

// ── Kart (iOS `SKYuzeyKarti`) ─────────────────────────────────────────────

type KartProps = {
  baslik?: string;
  dilAnahtari?: string;
  bilgi?: string;
  rozet?: React.ReactNode;
  testID?: string;
  children?: React.ReactNode;
};

export const PKart: React.FC<KartProps> = ({ baslik, dilAnahtari, bilgi, rozet, testID, children }) => {
  const t = useTema();
  return (
    <View testID={testID} style={[t.rol.kart, stiller.kart]}>
      {baslik !== undefined || rozet ? (
        <View style={stiller.baslikSatiri}>
          {baslik !== undefined ? (
            <PYazi testID={testID ? `${testID}-baslik` : undefined} rol="kartBasligi" renk={t.renk.metin} style={stiller.esnek0}>
              {dilAnahtari ? piyasaT(dilAnahtari, baslik) : baslik}
            </PYazi>
          ) : null}
          {bilgi ? <SkBilgiDugmesi kimlik={bilgi} /> : null}
          <View style={stiller.bosluk} />
          {rozet}
        </View>
      ) : null}
      {children}
    </View>
  );
};

/** iOS `SKYuzeyEtiketi`: etiket rolü + isteğe bağlı ⓘ. */
export const PEtiket: React.FC<{ metin: string; dilAnahtari?: string; bilgi?: string }> = ({ metin, dilAnahtari, bilgi }) => {
  const t = useTema();
  return (
    <View style={stiller.satir6}>
      <PYazi rol="etiket" renk={t.renk.soluk} style={stiller.esnek0}>
        {dilAnahtari ? piyasaT(dilAnahtari, metin) : metin}
      </PYazi>
      {bilgi ? <SkBilgiDugmesi kimlik={bilgi} /> : null}
    </View>
  );
};

/** iOS `SKYuzeyDegeri`: büyük değer rolü (gövde 700 · 18). */
export const PDeger: React.FC<{ metin: string; renk?: string; testID?: string }> = ({ metin, renk, testID }) => {
  const t = useTema();
  return (
    <PYazi testID={testID} rol="buyukDeger" renk={renk ?? t.renk.metin} rakam>
      {metin}
    </PYazi>
  );
};

/** iOS `SKYuzeyDurumu`: tek satır durum (satır metni, soluk). */
export const PDurum: React.FC<{ metin: string; renk?: string; testID?: string }> = ({ metin, renk, testID }) => {
  const t = useTema();
  return (
    <PYazi testID={testID} rol="satirMetni" renk={renk ?? t.renk.soluk}>
      {metin}
    </PYazi>
  );
};

/** Etiket solda soluk, değer sağda (iOS `SKPiyasaSatiri`). */
export const PSatir: React.FC<{ etiket: string; deger: string; renk?: string; bilgi?: string; testID?: string }> = ({
  etiket,
  deger,
  renk,
  bilgi,
  testID,
}) => {
  const t = useTema();
  return (
    <View style={stiller.satir6}>
      <PYazi rol="satirMetni" renk={t.renk.soluk} style={stiller.esnek0}>
        {etiket}
      </PYazi>
      {bilgi ? <SkBilgiDugmesi kimlik={bilgi} /> : null}
      <View style={stiller.bosluk} />
      <PYazi testID={testID} rol="satirMetni" renk={renk ?? t.renk.metin} rakam>
        {deger}
      </PYazi>
    </View>
  );
};

/** Sunucunun tek satır dürüst hatası (iOS `SKPiyasaHataSatiri`, kor rengi). */
export const PHata: React.FC<{ metin: string | null }> = ({ metin }) => {
  const t = useTema();
  if (!metin) return null;
  return (
    <PYazi testID="sk-piyasa-hata" rol="satirMetni" renk={t.renk.kor}>
      {metin}
    </PYazi>
  );
};

export const PAyrac: React.FC = () => {
  const t = useTema();
  return <View style={[stiller.ayrac, { backgroundColor: t.renk.cizgi }]} />;
};

// ── Seçim çipi (iOS `SKSecimCipi`) ──────────────────────────────────────

export const PSecimCipi: React.FC<{ metin: string; secili: boolean; sec: () => void; testID?: string; style?: StyleProp<ViewStyle> }> = ({
  metin,
  secili,
  sec,
  testID,
  style,
}) => {
  const t = useTema();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: secili }}
      onPress={() => {
        his('light');
        sec();
      }}
      style={[
        stiller.cip,
        {
          backgroundColor: t.renk.girdi,
          borderColor: secili ? t.renk.vurgu : t.renk.cizgi,
        },
        secili ? stiller.cerceve2 : stiller.cerceve1,
        style,
      ]}
    >
      {secili ? <PSaydamZemin renk={t.renk.vurgu} oran={0.15} /> : null}
      <PYazi rol="dugme" renk={secili ? t.renk.vurgu : t.renk.metin} rakam>
        {metin}
      </PYazi>
    </Pressable>
  );
};

// ── Tuşlar ──────────────────────────────────────────────────────────────

type TusProps = {
  metin: string;
  acik?: boolean;
  /** `acik === false` iken oyuncuya söylenen sebep; kapı sessiz kalmaz. */
  sebep?: string | null;
  yukleniyor?: boolean;
  bas: () => void;
  testID?: string;
};

/** Ekranın TEK birincil eylemi: dolu vurgu, tam genişlik (iOS `SKPiyasaBirincilTus`). */
export const PBirincilTus: React.FC<TusProps> = ({ metin, acik = true, sebep, yukleniyor, bas, testID }) => {
  const t = useTema();
  const etkin = acik && !yukleniyor;
  return (
    <View style={stiller.tusKap}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ disabled: !etkin, busy: !!yukleniyor }}
        disabled={!etkin}
        onPress={() => {
          his('medium');
          bas();
        }}
        style={[stiller.tus, t.rol.dugmeKutu, etkin ? null : stiller.kapali]}
      >
        <PYazi rol="dugme" renk={t.renk.vurguUstu}>
          {metin}
        </PYazi>
      </Pressable>
      {!acik && sebep ? (
        // Rol kuralı (iOS `SKPiyasaParcalari` I-P14a, KARAR 2026-11-06 · Onay 230; RN X40 aynası): kilit sebebi bir
        // CÜMLEDİR, etiket değil — `satirMetni` (sarılan rol), en çok 2 satır; büyük harf ve tek satır kesiği yok.
        <PYazi rol="satirMetni" renk={t.renk.soluk} tekSatir={false} satirSiniri={2}>
          {sebep}
        </PYazi>
      ) : null}
    </View>
  );
};

/** İkincil eylem: kenarlık, saydam zemin; `renk` rolü (kapatma/satış zarar). */
export const PIkincilTus: React.FC<TusProps & { renk?: string; style?: StyleProp<ViewStyle> }> = ({
  metin,
  renk,
  acik = true,
  sebep,
  yukleniyor,
  bas,
  testID,
  style,
}) => {
  const t = useTema();
  const r = renk ?? t.renk.vurgu;
  const etkin = acik && !yukleniyor;
  return (
    <View style={[stiller.tusKap, style]}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ disabled: !etkin, busy: !!yukleniyor }}
        disabled={!etkin}
        onPress={() => {
          his('light');
          bas();
        }}
        style={[stiller.tus, stiller.cerceve1, { borderRadius: t.olcu.dugmeKosesi, borderColor: r }, etkin ? null : stiller.kapali]}
      >
        <PYazi rol="dugme" renk={r}>
          {metin}
        </PYazi>
      </Pressable>
      {!acik && sebep ? (
        // Rol kuralı (iOS `SKPiyasaParcalari` I-P14a, KARAR 2026-11-06 · Onay 230; RN X40 aynası): kilit sebebi bir
        // CÜMLEDİR, etiket değil — `satirMetni` (sarılan rol), en çok 2 satır; büyük harf ve tek satır kesiği yok.
        <PYazi rol="satirMetni" renk={t.renk.soluk} tekSatir={false} satirSiniri={2}>
          {sebep}
        </PYazi>
      ) : null}
    </View>
  );
};

// ── Girdi (iOS `SKPiyasaGirdisi`) ────────────────────────────────────────

export const PGirdi: React.FC<{
  yerTutucu: string;
  metin: string;
  degistir: (s: string) => void;
  ondalik?: boolean;
  buyukHarf?: boolean;
  enFazla?: number;
  testID?: string;
}> = ({ yerTutucu, metin, degistir, ondalik, buyukHarf, enFazla = 24, testID }) => {
  const t = useTema();
  return (
    <TextInput
      testID={testID}
      value={metin}
      onChangeText={s => degistir(s.slice(0, enFazla))}
      placeholder={yerTutucu}
      placeholderTextColor={t.renk.soluk}
      keyboardType={ondalik ? 'decimal-pad' : 'default'}
      autoCapitalize={buyukHarf ? 'characters' : 'none'}
      autoCorrect={false}
      maxLength={enFazla}
      style={[
        t.yazi.satirMetni,
        stiller.girdi,
        { color: t.renk.metin, backgroundColor: t.renk.girdi, borderColor: t.renk.cizgi },
      ]}
    />
  );
};

// ── Token durumu + glif ─────────────────────────────────────────────────

/**
 * Token durumu → rozet (iOS `SKTokenDurum.rozet`): NEW · PUMPING · DUMPING ·
 * ON THE CURVE · GRADUATED · RUGGED · EXPIRED. Manipulation enstrümanının
 * Prisma durumu (ACTIVE/GRADUATED/RUGGED/EXPIRED) aynı rozetlere iner.
 */
export const durumKucuk = (d: TokenDurumu | EnstrumanDurumu): TokenDurumu => {
  switch (d) {
    case 'ACTIVE':
      return 'bonding';
    case 'GRADUATED':
      return 'graduated';
    case 'RUGGED':
      return 'rugged';
    case 'EXPIRED':
      return 'expired';
    default:
      return d;
  }
};

export const PDurumRozeti: React.FC<{ durum: TokenDurumu | EnstrumanDurumu }> = ({ durum }) => {
  const t = useTema();
  const r = t.renk;
  const d = durumKucuk(durum);
  const id = `sk-piyasa-durum-${d}`;
  switch (d) {
    case 'new':
      return <PRozet testID={id} metin={piyasaT('sk.m3.piyasa.durum.new', 'NEW')} renk={r.amber} />;
    case 'pumping':
      return <PRozet testID={id} metin={piyasaT('sk.m3.piyasa.durum.pumping', 'PUMPING')} renk={r.amber} bicim="dolgu" murekkep={r.zemin} />;
    case 'dumping':
      return <PRozet testID={id} metin={piyasaT('sk.m3.piyasa.durum.dumping', 'DUMPING')} renk={r.zarar} />;
    case 'graduated':
      return <PRozet testID={id} metin={piyasaT('sk.m3.piyasa.durum.graduated', 'GRADUATED')} renk={r.veri} bicim="dolgu" murekkep={r.zemin} />;
    case 'rugged':
      return <PRozet testID={id} metin={piyasaT('sk.m3.piyasa.durum.rugged', 'RUGGED')} renk={r.zarar} bicim="dolgu" murekkep={r.zemin} />;
    case 'expired':
      return <PRozet testID={id} metin={piyasaT('sk.m3.piyasa.durum.expired', 'EXPIRED')} renk={r.soluk} />;
    default:
      return <PRozet testID={id} metin={piyasaT('sk.m3.piyasa.durum.bonding', 'ON THE CURVE')} renk={r.soluk} />;
  }
};

/** Prototip `TokenGlyph`: ticker'ın ilk iki harfi, üç renkten biri (`glyph % 3`). */
export const PTokenGlifi: React.FC<{ ticker: string; glyph: number; buyuk?: boolean }> = ({ ticker, glyph, buyuk }) => {
  const t = useTema();
  const renk = [t.renk.amber, t.renk.veri, t.renk.zarar][((glyph % 3) + 3) % 3];
  const boy = buyuk ? 48 : 36;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[stiller.glif, { width: boy, height: boy, backgroundColor: t.renk.girdi, borderColor: renk }]}
    >
      <PYazi rol={buyuk ? 'kartBasligi' : 'rozet'} renk={renk}>
        {ticker.slice(0, 2)}
      </PYazi>
    </View>
  );
};

/** Mezuniyet çubuğu: dolu kısım eğrinin oranı; mezun kâr, rug zarar rengi. */
export const PMezuniyetCubugu: React.FC<{ oran: number; durum: TokenDurumu | EnstrumanDurumu }> = ({ oran, durum }) => {
  const t = useTema();
  const d = durumKucuk(durum);
  const renk = d === 'graduated' ? t.renk.veri : d === 'rugged' ? t.renk.zarar : t.renk.vurgu;
  const pay = Math.min(1, Math.max(0, oran));
  return (
    <View accessibilityElementsHidden style={[stiller.cubuk, { backgroundColor: t.renk.girdi }]}>
      <View style={[stiller.cubukDolu, { backgroundColor: renk, width: `${pay * 100}%` }]} />
    </View>
  );
};

const stiller = StyleSheet.create({
  rakam: { fontVariant: ['tabular-nums'] },
  kalin: { fontWeight: '700' },
  rozet: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, borderRadius: 4, alignSelf: 'flex-start' },
  rozetCerceve: { borderWidth: 1, borderRadius: 4, opacity: 0.6 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  kart: { gap: 8 },
  baslikSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  esnek0: { flexShrink: 1 },
  bosluk: { flex: 1 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ayrac: { height: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  cip: { flex: 1, minHeight: 44, borderRadius: 4, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  tusKap: { gap: 4, alignSelf: 'stretch' },
  tus: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  girdi: { flex: 1, minHeight: 44, borderWidth: 1, borderRadius: 4, paddingHorizontal: 12, paddingVertical: 0 },
  glif: { borderWidth: 2, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  cubuk: { height: 6, borderRadius: 3, overflow: 'hidden' },
  cubukDolu: { height: 6, borderRadius: 3, minWidth: 3 },
  cerceve1: { borderWidth: 1 },
  cerceve2: { borderWidth: 2 },
  kapali: { opacity: 0.45 },
});
