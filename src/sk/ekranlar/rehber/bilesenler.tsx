/**
 * Rehber ekranlarının ortak parçaları (A-23). Her parça iOS'taki karşılığının
 * adını taşır; aynı rol = aynı görünüm (§0.3) — beş rehber bu parçaları paylaşır,
 * kendi kopyasını yazmaz.
 *
 * Yazı: iOS `.font(.inter(n, weight:))` SABİT Inter'dir (temaya bağlı değil) →
 * `inter()`; `.system(…, design: .monospaced)` → `mono()`; `.rdlYazi(.bolum)` →
 * temanın rol stili (`useTema().yazi`). Ölçü iOS `normalize(n)`in tasarım
 * değeri (kabuk gibi ölçeklenmez).
 */
import React from 'react';
import { Pressable, StyleSheet, View, type TextStyle, type ViewStyle } from 'react-native';
import { Text } from '../../harf/Metin';
import { aileStili, type Tema } from '../../tema';
import { his } from '../../kabuk/his';
import { RehberIkon } from './ikon';
import { metin, type Anahtar } from './dil';
import { metinA, renk, type RenkAdi } from './renk';
import type { Metin, Satir } from './icerik';

type Agirlik = 'regular' | 'medium' | 'semibold' | 'bold' | 'black';
const INTER: Record<Agirlik, string> = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semibold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
  black: 'Inter-Black',
};

/** iOS `Font.inter(n, weight:)` — `Inter18pt-<Ağırlık>`; RN'de ağırlık dosyanın kendisi (`fontWeight` YOK, platform.ts notu). */
export const inter = (punto: number, agirlik: Agirlik = 'regular'): TextStyle => ({ fontFamily: INTER[agirlik], fontSize: punto });

/** iOS `.system(size:weight:design: .monospaced)`. */
export const mono = (punto: number, agirlik: 700 | 900): TextStyle => ({ ...aileStili('sfMono', agirlik), fontSize: punto });

/** `.tracking(n)`. */
export const aralik = (n: number): TextStyle => ({ letterSpacing: n });

/** Rehber ekranlarının ortak stil atomları (satır içi sabit stil yok — eslint `no-inline-styles`). */
export const O = StyleSheet.create({
  esnek: { flex: 1 },
  ortala: { alignItems: 'center' },
  ortalaTam: { alignItems: 'center', justifyContent: 'center' },
  satir: { flexDirection: 'row', alignItems: 'center' },
  satirUst: { flexDirection: 'row', alignItems: 'flex-start' },
  ortaYazi: { textAlign: 'center' },
  /** Büyütme `buyuk()` ile oyun dilinde yapılır; rol stilinin `uppercase`i kapatılır. */
  donusumYok: { textTransform: 'none' },
  yatay16: { paddingHorizontal: 16 },
  ustBosluk2: { paddingTop: 2 },
  bosluk2: { gap: 2 },
  bosluk4: { gap: 4 },
  bosluk8: { gap: 8 },
  bosluk12: { gap: 12 },
  /** iOS bölümü: `VStack(spacing: 12)` + yatay 16. */
  bolum: { gap: 12, paddingHorizontal: 16 },
  /** iOS kaydırma gövdesi: `VStack(spacing: 20)` + alt 40. */
  govde20: { gap: 20, paddingBottom: 40 },
  kart12: { padding: 12, borderRadius: 12 },
});

/**
 * iOS `DoctrineAtmosphere(worn:)` — kuşanılmış kimlik yoksa `rdlDerinlik`.
 * RN'de kimlik kuşanma hattı YOK (ölçüldü: `identityAmbienceLine` 0 isabet) →
 * her zaman iOS'un kuşanmasız hâli. Kimlik hattı Android'e gelince tek yer burası.
 */
export const Atmosfer: React.FC<{ t: Tema }> = ({ t }) => (
  <View testID="rehber-atmosfer" pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: t.renk.derinlik }]} />
);

/** Rehber sayfasının başlığı + kapat (iOS `header`: inter 20 bold + `xmark.circle.fill` 24 soluk). */
export const RehberBasligi: React.FC<{ t: Tema; baslik: Anahtar; kapat: () => void; testID?: string }> = ({ t, baslik, kapat, testID }) => (
  <View style={stil.baslik}>
    <Text style={[inter(20, 'bold'), O.esnek, { color: t.renk.metin }]}>{metin(baslik)}</Text>
    {/* his:[YOK] — eğitim sheet'i kapatma. */}
    <Pressable testID={testID ?? 'rehber-kapat'} accessibilityRole="button" hitSlop={8} onPress={kapat}>
      <RehberIkon ad="xmark.circle.fill" boy={24} renk={t.renk.soluk} />
    </Pressable>
  </View>
);

/** iOS `heroBlock` — 60 pt gradyanlı ikon + başlık + açıklama. */
export const Kahraman: React.FC<{
  t: Tema;
  ikon: string;
  gradyan: [RenkAdi, RenkAdi];
  baslik: Anahtar;
  aciklama: Anahtar;
  bosluk: number;
  yatay: number;
}> = ({ t, ikon, gradyan, baslik, aciklama, bosluk, yatay }) => (
  <View style={[O.ortala, { gap: bosluk }]}>
    <View style={stil.kahramanIkon}>
      <RehberIkon ad={ikon} boy={60} renk={renk(gradyan[0], t)} gradyan={[renk(gradyan[0], t), renk(gradyan[1], t)]} />
    </View>
    <Text style={[inter(16, 'bold'), O.ortaYazi, { color: t.renk.metin }]}>{metin(baslik)}</Text>
    <Text style={[inter(13, 'regular'), O.ortaYazi, { color: metinA(t, 0.6), paddingHorizontal: yatay }]}>{metin(aciklama)}</Text>
  </View>
);

/** Renkli dairede ikon (iOS `Circle().fill(color.opacity(0.15))` + `Image(systemName:)`). */
export const IkonDaire: React.FC<{ t: Tema; ikon: string; renkAdi: RenkAdi; cap: number; boy: number; alfa?: number }> = ({
  t,
  ikon,
  renkAdi,
  cap,
  boy,
  alfa = 0.15,
}) => (
  <View style={[O.ortalaTam, { width: cap, height: cap, borderRadius: cap / 2, backgroundColor: renk(renkAdi, t, alfa) }]}>
    <RehberIkon ad={ikon} boy={boy} renk={renk(renkAdi, t)} />
  </View>
);

/**
 * iOS `tutorialRow` / `tutorialItemRow` — üstten hizalı ikon dairesi + başlık + açıklama, `rdlKart` zemin.
 * Ölçüler iki rehber arasında farklı (Forge 40/16 · LFA 44/20); çağıran verir.
 */
export const SatirKarti: React.FC<{
  t: Tema;
  satir: Satir;
  cap: number;
  ikonBoy: number;
  aciklamaPunto: number;
  aciklamaAlfa: number;
  dikey: number;
}> = ({ t, satir, cap, ikonBoy, aciklamaPunto, aciklamaAlfa, dikey }) => (
  <View style={[stil.kart, { backgroundColor: t.renk.kart }]}>
    <IkonDaire t={t} ikon={satir.ikon} renkAdi={satir.renk} cap={cap} boy={ikonBoy} />
    <View style={[O.esnek, { gap: dikey }]}>
      <Text style={[inter(14, 'bold'), { color: t.renk.metin }]}>{metin(satir.baslik)}</Text>
      <Text style={[inter(aciklamaPunto, 'regular'), { color: metinA(t, aciklamaAlfa) }]}>{metin(satir.aciklama)}</Text>
    </View>
  </View>
);

/** Bölüm başlığı + alt satırı (iOS `sectionView` üst bloğu). */
export const BolumBasligi: React.FC<{ t: Tema; baslik: Metin; alt: Metin; baslikPunto: number; altPunto: number; dikey: number }> = ({
  t,
  baslik,
  alt,
  baslikPunto,
  altPunto,
  dikey,
}) => (
  <View style={{ gap: dikey }}>
    <Text style={[inter(baslikPunto, 'bold'), { color: t.renk.metin }]}>{metin(baslik)}</Text>
    <Text style={[inter(altPunto, 'medium'), { color: t.renk.soluk }]}>{metin(alt)}</Text>
  </View>
);

/** iOS çerçeveli mono CTA (`forge.tut.footer.cta.*`): brandCyan yazı + brandCyan %45 çerçeve. */
export const CerceveliDugme: React.FC<{ t: Tema; yazi: Anahtar; bas: () => void; tamGenislik?: boolean; testID?: string }> = ({
  t,
  yazi,
  bas,
  tamGenislik,
  testID,
}) => (
  <Pressable
    testID={testID}
    accessibilityRole="button"
    onPress={() => {
      his();
      bas();
    }}
    style={({ pressed }) => [
      stil.cerceveli,
      { borderColor: renk('brandCyan', t, 0.45), opacity: pressed ? 0.85 : 1 } as ViewStyle,
      tamGenislik ? stil.tamGenislik : stil.ortaDugme,
    ]}
  >
    <Text style={[mono(12, 900), aralik(2), O.ortaYazi, { color: renk('brandCyan', t) }]}>{metin(yazi)}</Text>
  </Pressable>
);

const stil = StyleSheet.create({
  baslik: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  kart: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12, borderRadius: 12 },
  cerceveli: { paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  kahramanIkon: { paddingTop: 12 },
  tamGenislik: { alignSelf: 'stretch' },
  ortaDugme: { alignSelf: 'center', paddingHorizontal: 20 },
});
