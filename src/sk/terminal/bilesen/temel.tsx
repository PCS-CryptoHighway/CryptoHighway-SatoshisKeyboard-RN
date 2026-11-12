/**
 * Terminalin ortak yüzeyleri (A-9) — iOS `SKIkiKatman` (`SKYuzeyEtiketi` ·
 * `SKYuzeyDegeri` · `SKYuzeyDurumu`) · `SKKotasyonSatiri` · `SKCanliRozeti` ·
 * `SKSanalDolarRozeti` · `SKOyunIciRozeti` · `SKGirdiAlani` · `SKYuzdeCipi` ·
 * `SKIzKodu` (metin) · kart kabı. Aynı rol = aynı görünüm (§0.3); ölçüler
 * `tema.ts` geçidinden, ham renk yok.
 */
import React from 'react';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { Text } from '../../harf/Metin';
import { his } from '../../kabuk/his';
import { OLCU, rdl, YERLESIM, yaziRolu, type TerminalYaziRolu } from '../tema';
import { tT } from '../dil';
import type { BeslemeHali } from '../besleme';
import { SkTerminalBilgi } from './SkTerminalBilgi';

type YaziProps = TextProps & {
  rol: TerminalYaziRolu;
  renk: string;
  /** iOS `skTekSatir`: tek satır, sığmazsa küçülür (asgari 0,76). */
  tekSatir?: boolean;
  /** iOS `monospacedDigit`. */
  sayi?: boolean;
  style?: StyleProp<TextStyle>;
};

export const Yazi: React.FC<YaziProps> = ({ rol, renk, tekSatir, sayi, style, children, ...rest }) => (
  <Text
    {...rest}
    numberOfLines={tekSatir ? 1 : rest.numberOfLines}
    adjustsFontSizeToFit={tekSatir}
    minimumFontScale={0.76}
    style={[yaziRolu(rol), { color: renk }, sayi ? styles.sayi : null, style]}
  >
    {children}
  </Text>
);

/** Kart kabı: `kart` (panel) ya da `girdi` (iç kart: pozisyon, karne). */
export const Kart: React.FC<{ zemin?: 'kart' | 'girdi'; cerceve?: string; style?: StyleProp<ViewStyle>; testID?: string; children: React.ReactNode }> = ({
  zemin = 'kart',
  cerceve,
  style,
  testID,
  children,
}) => {
  const r = rdl();
  return (
    <View testID={testID} style={[styles.kart, { backgroundColor: zemin === 'kart' ? r.kart : r.girdi, borderColor: cerceve ?? r.cizgi }, style]}>
      {children}
    </View>
  );
};

export const Satir: React.FC<{ aralik?: number; style?: StyleProp<ViewStyle>; children: React.ReactNode }> = ({ aralik = 6, style, children }) => (
  <View style={[styles.satir, { gap: aralik }, style]}>{children}</View>
);

export const Bosluk: React.FC = () => <View style={styles.bosluk} />;

/** iOS `SKYuzeyEtiketi`: etiket rolü soluk + isteğe bağlı ⓘ. */
export const YuzeyEtiketi: React.FC<{ metin: string; bilgi?: string }> = ({ metin, bilgi }) => {
  const r = rdl();
  return (
    <View style={[styles.satir, styles.aralik6]}>
      <Yazi rol="etiket" renk={r.soluk} tekSatir>
        {metin}
      </Yazi>
      {bilgi ? <SkTerminalBilgi kimlik={bilgi} /> : null}
    </View>
  );
};

/** iOS `SKYuzeyDegeri`: büyük değer (gövde 700 · 18). */
export const YuzeyDegeri: React.FC<{ metin: string; renk?: string; testID?: string }> = ({ metin, renk, testID }) => {
  const r = rdl();
  return (
    <Yazi testID={testID} rol="buyukDeger" renk={renk ?? r.metin} tekSatir sayi>
      {metin}
    </Yazi>
  );
};

/** iOS `SKYuzeyDurumu`: tek satır dürüst durum (satır metni, varsayılan soluk). */
export const YuzeyDurumu: React.FC<{ metin: string; renk?: string; testID?: string }> = ({ metin, renk, testID }) => {
  const r = rdl();
  return (
    <Yazi testID={testID} rol="satirMetni" renk={renk ?? r.soluk} tekSatir sayi>
      {metin}
    </Yazi>
  );
};

/** iOS `SKKotasyonSatiri`: etiket (+ⓘ) · boşluk · [ek] · değer — 12 px tek satır. */
export const KotasyonSatiri: React.FC<{
  etiket: string;
  deger: string;
  bilgi?: string;
  degerRengi?: string;
  ek?: React.ReactNode;
  testID?: string;
}> = ({ etiket, deger, bilgi, degerRengi, ek, testID }) => {
  const r = rdl();
  return (
    <View style={[styles.satir, styles.kotasyonSatiri]} testID={testID}>
      <Yazi rol="satirMetni" renk={r.soluk} tekSatir style={styles.daralabilir}>
        {etiket}
      </Yazi>
      {bilgi ? <SkTerminalBilgi kimlik={bilgi} /> : null}
      <Bosluk />
      {ek}
      <Yazi rol="satirMetni" renk={degerRengi ?? r.metin} tekSatir sayi>
        {deger}
      </Yazi>
    </View>
  );
};

/** Rozet kabı (rozet rolü, 18 yükseklik, ince çerçeve). */
const Rozet: React.FC<{ metin: string; renk: string; cerceve?: string; nokta?: string; testID?: string }> = ({ metin, renk, cerceve, nokta, testID }) => (
  <View testID={testID} style={[styles.rozet, cerceve ? [styles.rozetCerceve, { borderColor: cerceve }] : null]}>
    {nokta ? <View style={[styles.nokta, { backgroundColor: nokta }]} /> : null}
    <Yazi rol="rozet" renk={renk} tekSatir>
      {metin}
    </Yazi>
  </View>
);

/** iOS `SKCanliRozeti`: LIVE (veri) · CONNECTING (soluk) · LAST TRADE (soluk, çerçeveli) · OFFLINE (amber). */
export const CanliRozeti: React.FC<{ hal: BeslemeHali }> = ({ hal }) => {
  const r = rdl();
  if (hal === 'canli') {
    return <Rozet testID="sk-terminal-rozet-canli" metin={tT('sk.rozet.canli', 'LIVE')} renk={r.veri} cerceve={withAlpha(r.veri, 0.6)} nokta={r.veri} />;
  }
  if (hal === 'baglaniyor') {
    return <Rozet testID="sk-terminal-rozet-baglaniyor" metin={tT('sk.rozet.baglaniyor', 'CONNECTING')} renk={r.soluk} />;
  }
  if (hal === 'sonIslem') {
    // X135: bağlı, akış canlı, bu sembolde son işlem > 5 s — OFFLINE değil, LIVE da değil.
    // Onaylı CH sözü (`terminal.price.lastKnown`), soluk ve çerçeveli (VIRTUAL $ ile aynı sakin dil; amber yok).
    return <Rozet testID="sk-terminal-rozet-sonislem" metin={tT('terminal.price.lastKnown', 'LAST TRADE')} renk={r.soluk} cerceve={r.cizgi} />;
  }
  return <Rozet testID="sk-terminal-rozet-cevrimdisi" metin={tT('sk.rozet.cevrimdisi', 'OFFLINE')} renk={r.amber} cerceve={withAlpha(r.amber, 0.6)} />;
};

export const SanalDolarRozeti: React.FC = () => {
  const r = rdl();
  return <Rozet metin={tT('sk.rozet.sanal', 'VIRTUAL $')} renk={r.soluk} cerceve={r.cizgi} />;
};

export const OyunIciRozeti: React.FC = () => {
  const r = rdl();
  return <Rozet metin={tT('sk.rozet.oyunIci', 'IN-GAME')} renk={r.soluk} cerceve={r.cizgi} />;
};

/** FUN / RANKED rozeti — ASCII ad, yerele sabit büyütme (Türkçe i → İ tuzağı yok). */
export const ModRozeti: React.FC<{ mod: string }> = ({ mod }) => {
  const r = rdl();
  return <Rozet metin={mod === 'ranked' ? 'RANKED' : mod === 'classic' ? 'CLASSIC' : 'FUN'} renk={r.soluk} cerceve={r.cizgi} />;
};

/**
 * Kaynak izi kodu (8 karakter). Kodun iki dokunuşlu balonu (`/sk/kaynak-izi`)
 * A-8'in bileşenidir; burada yalnız kod yazılır — kod ekranda kaybolmaz.
 */
export const IzKodu: React.FC<{ kod: string }> = ({ kod }) => {
  const r = rdl();
  return (
    <Yazi rol="rozet" renk={r.soluk} tekSatir testID={`sk-iz-${kod}`}>
      {kod}
    </Yazi>
  );
};

/** iOS `SKGirdiAlani`: girdi zemini, 12 px, isteğe bağlı sağ ek ("USD" · "%"). */
export const GirdiAlani: React.FC<{ deger: string; degisti: (s: string) => void; yerTutucu: string; ek?: string; testID?: string }> = ({
  deger,
  degisti,
  yerTutucu,
  ek,
  testID,
}) => {
  const r = rdl();
  return (
    <View style={[styles.girdi, { backgroundColor: r.girdi, borderColor: r.cizgi }]}>
      <TextInput
        testID={testID}
        value={deger}
        onChangeText={degisti}
        placeholder={yerTutucu}
        placeholderTextColor={r.soluk}
        keyboardType="decimal-pad"
        style={[yaziRolu('satirMetni'), styles.sayi, styles.girdiMetni, { color: r.metin }]}
      />
      {ek ? (
        <Yazi rol="etiket" renk={r.soluk} tekSatir>
          {ek}
        </Yazi>
      ) : null}
    </View>
  );
};

/** iOS `SKYuzdeCipi`: %10 · %25 · %50 · MAX — rozet rolü, 44 dokunma alanı. */
export const YuzdeCipi: React.FC<{ etiket: string; sec: () => void; testID?: string }> = ({ etiket, sec, testID }) => {
  const r = rdl();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={() => {
        his('light');
        sec();
      }}
      style={[styles.cip, { backgroundColor: r.girdi, borderColor: r.cizgi }]}
    >
      <Yazi rol="rozet" renk={r.soluk} tekSatir>
        {etiket}
      </Yazi>
    </Pressable>
  );
};

/** `rgb(…)` / `#RRGGBB` → aynı renk, `alfa` opaklıkla. */
export const withAlpha = (renk: string, alfa: number): string => {
  if (renk.startsWith('#') && renk.length === 7) {
    const v = (i: number) => parseInt(renk.slice(i, i + 2), 16);
    return `rgba(${v(1)},${v(3)},${v(5)},${alfa})`;
  }
  const m = renk.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  return m ? `rgba(${m[1]},${m[2]},${m[3]},${alfa})` : renk;
};

const styles = StyleSheet.create({
  sayi: { fontVariant: ['tabular-nums'] },
  kart: { padding: YERLESIM.kartIc, borderRadius: OLCU.kartKosesi, borderWidth: 1, gap: YERLESIM.bolum },
  satir: { flexDirection: 'row', alignItems: 'center' },
  aralik6: { gap: 6 },
  rozetCerceve: { borderWidth: 1 },
  kotasyonSatiri: { gap: 6, minHeight: 18 },
  daralabilir: { flexShrink: 1 },
  bosluk: { flex: 1, minWidth: 8 },
  rozet: { height: OLCU.rozetYuksekligi, paddingHorizontal: 6, borderRadius: 2, flexDirection: 'row', alignItems: 'center', gap: 6 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  girdi: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, minHeight: OLCU.hedef, borderRadius: OLCU.kartKosesi, borderWidth: 1 },
  girdiMetni: { flex: 1, paddingVertical: 0 },
  cip: { flex: 1, minHeight: OLCU.hedef, borderRadius: OLCU.kartKosesi, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
});
