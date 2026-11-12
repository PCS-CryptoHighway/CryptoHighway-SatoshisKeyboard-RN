/**
 * Aksiyon rayı (X114-D4-1 · Blok 563 görsel eşlik; iOS `LFAPlayView.actionButtons` L1488–1761).
 *
 * ULTI · TAP · ONE/OMEG. Davranış iOS ile aynı:
 *   ULTI      → `sendUltimate()`, yalnız `canUltimate` penceresinde açık (iOS `.disabled(!canUltimate)`).
 *   TAP       → `sendNormal()` (yüzeyle aynı eylem; iOS TAP hapı yalnız orta titreşim).
 *   ONE/OMEG  → `canOmegatsu` ise Omegatsu, değilse Onegetsu; Omegatsu fazı sürerken kapalı.
 * Alt etiketler iOS anahtarlarıyla (`lfa.action.*.sub`, `etiket.*`), oyun dil tablosundan (D4-2,
 * `dil.ts › oyunT`; iOS baytı, üreteç `dil/uret.mjs`). ONE/OMEG adları iOS'ta da sabit İngilizce.
 *
 * GÖRÜNÜM (Blok 563, iOS değerleri):
 * · RAY PLAKASI (V20): üç hap TEK plakada — köşe 32, siyah %22 dolgu, üstten beyaz %35 → saydam →
 *   siyah %45 kenar çizgisi; altında oturma gölgesi (siyah %45 elips, 18 pt). Plaka dokunuşa kapalı.
 * · Ölçüler (X60-E C12/C13): hap 94 × 56, aralık 8, plaka kenarı 16, ikon kutusu 26, alt yazı iç payı 8.
 * · İkonlar: ULTI şimşek-üçgen, TAP CryptoHighway halkaları, ONE kesikli halka / OMEG nişangâh.
 * · Etkin yuva (iOS `activeActionSlot`): OMEG penceresi → sağ, ULTI penceresi → sol, değilse orta.
 *   Etkin hap: rengin %30'u (ONE %32) dolgu + %50–55 kenar; edilgen hap: %6 / %8 dolgu + ince kenar.
 * · Yazı (X60-548b): ad `eylem` rolü, alt yazı `rozet` ölçüsü kasasız; renk etkinken renk %95, değilse
 *   renk metne %45 karışır (pasif de okunur — sönüklüğü ikon ve dolgu söyler, yazı değil).
 * Bilinen farklar (Reader görsel kabulü): iOS hap zemini `.ultraThinMaterial` (bulanık cam) → RN'de
 * `rdlCam` (zemin %62, M0 `.chrome`); oturma gölgesinin bulanıklığı (blur 14) → yumuşak radyal elips;
 * etkin hapın renkli gölgesi, cam parıltısı süpürmesi ve yuva göstergesinin kayması yok (Android'de
 * renkli gölge / bulanıklık ek ekran dışı geçiş ister — sıcak ekranda yasak sınıfı). TAP ikonu iOS'ta
 * `cryptohighway2` görseli; RN'de aynı logonun yolları (pakete varlık eklenmez).
 *
 * ALT PAY (X97 #1 eşi): SK kabuğunda `altPay` = kapsülün örttüğü yükseklik (iOS
 * `SKAltNavigator.ortuPayi` = normalize(yükseklik + altPay + insetUst); RN `SkKabuk` aynı formül).
 * Kabuk dışında iOS gibi 40. Ray yüzeyden SONRA çizilir: Android dokunuşu en üstteki kardeşe verir,
 * ray hapları yüzeyin altında kalmaz (X94b ölçümü).
 */
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useLFAStore } from '../../../store/LFA/LFAStore';
import { LFA_SABITLERI } from '../../../store/LFA/lfaSabitleri';
import { ONEGETSU_P1X_BEDELI } from '../../../components/LFA/LfaSoketKoprusu';
import { cukurTarifi, golgeTarifi, useTema, renkDizesi, type Tema } from '../../tema';
import { karisim } from '../../tema/roller';
import { SkYazi } from '../../kabuk/SkYazi';
import { fx } from '../../fx/fx';
import { kisa, seciliParaDili } from '../../para/sanalDolar';
import { sayiMetni } from '../../sayi/sayi';
import { RehberIkon } from '../../ekranlar/rehber/ikon';
import { SABIT } from '../../ekranlar/rehber/renk';
import { oyunT, oyunTf } from './dil';
import { kocDokunus } from './koc/KocKatmani';
import { odaDokunus } from './oda/OdaAurasi';
import { amblemDokunus } from './oda/Amblem';
import { LOGO_DIS, LOGO_IC, LOGO_ORTA } from './oda/dunya';
import { apsKaydet } from './aps';

export const KABUK_DISI_ALT_PAY = 40;
const P1X_DOLAR = 100;

/** iOS X60-E C12/C13 — RAY ÖLÇÜLERİ TEK KAYNAK. */
export const RAY = {
  hapGenislik: 94,
  hapYukseklik: 56,
  hapAraligi: 8,
  plakaKenari: 16,
  altYaziIcBosluk: 8,
  ikonKutusu: 26,
  ikonBoyu: 20,
  plakaKosesi: 32,
  ustPay: 8,
} as const;

/** iOS `LFAActionSlot`: OMEG penceresi → sağ, ULTI penceresi → sol, değilse orta. */
export type RayYuvasi = 'sol' | 'orta' | 'sag';
export const etkinYuva = (canUltimate: boolean, canOmegatsu: boolean): RayYuvasi =>
  canOmegatsu ? 'sag' : canUltimate ? 'sol' : 'orta';

/** iOS hap zemini — etkin / edilgen (dolgu alfası, kenar alfası, kenar kalınlığı). */
export const HAP_TONU = {
  sol: { etkin: [0.3, 0.5, 0.6], edilgen: [0.06, 0.14, 0.5] },
  orta: { etkin: [0.3, 0.55, 0.6], edilgen: [0, 0.1, 0.5] },
  sag: { etkin: [0.32, 0.55, 0.6], edilgen: [0.08, 0.18, 0.5] },
} as const;

/** iOS `lfaDugmeYazisi`: etkinken renk %95, değilse renk metne %45 karışır. */
export const dugmeYazisi = (renkHex: string, metinHex: string, etkin: boolean): string =>
  etkin ? renkDizesi(renkHex, 0.95) : renkDizesi(karisim(renkHex, metinHex, 0.45));

/** iOS `P1XSymbol.kisaBedel`: bedel yukarı yuvarlanır (küçük görünmez) — `kisa(-x)` aynası. */
export const kisaBedel = (p1x: number): string => kisa(-p1x / P1X_DOLAR, seciliParaDili()).replace(/^-/, '');

/** Ray hapına her dokunuş: oyunun APS'i ve amblemin yön çevirmesi (iOS `recordTap` + `GlobalTapMonitor`). */
const rayDokunusu = () => {
  apsKaydet();
  amblemDokunus(false);
};

export const AksiyonRayi: React.FC<{ altPay?: number }> = ({ altPay }) => {
  const t = useTema();
  const canUltimate = useLFAStore(s => s.canUltimate);
  const canOmegatsu = useLFAStore(s => s.canOmegatsu);
  const omegatsuSuruyor = useLFAStore(s => s.isOmegatsuActive);
  const yuva = etkinYuva(canUltimate, canOmegatsu);
  // iOS `fazGercegi`: pencere AÇIK ya da faz KOŞUYOR — OMEG künyesinin doğru olduğu iki hâl.
  const fazGercegi = canOmegatsu || omegatsuSuruyor;

  const ulti = () => {
    fx.his('heavy');
    useLFAStore.getState().sendUltimate();
    rayDokunusu();
  };
  const tap = () => {
    fx.his('medium');
    useLFAStore.getState().sendNormal();
    kocDokunus(); // iOS TAP hapı da `triggerPump` → koçun 28. dokunuş sayacı
    odaDokunus(); // ve odanın vuruş ışığı (`chamberFlash`)
    apsKaydet();
    amblemDokunus(true); // ve halkaların içine giriş (`.chwWarpPulse`)
  };
  const sag = () => {
    if (useLFAStore.getState().isOmegatsuActive) return;
    if (useLFAStore.getState().canOmegatsu) {
      fx.his('success');
      useLFAStore.getState().sendOmegatsu();
    } else {
      fx.his('heavy');
      useLFAStore.getState().sendOnegetsu();
    }
    rayDokunusu();
  };

  const saniye = sayiMetni(LFA_SABITLERI.OMEGATSU_PHASE_MS / 1000, seciliParaDili(), { min: 1, max: 1 });
  const sagAlt = fazGercegi
    ? oyunTf('lfa.action.omeg.sub', saniye)
    : oyunTf('lfa.action.one.sub', kisaBedel(ONEGETSU_P1X_BEDELI));

  const metin = t.tarif.metin.hex;
  const amber = t.tarif.amber.hex;
  const vurgu = t.tarif.vurgu.hex;
  const menekse = t.tarif.menekse.hex;

  return (
    <View testID="lfa-oyun-ray" pointerEvents="box-none" style={[styles.ray, { paddingBottom: altPay ?? KABUK_DISI_ALT_PAY }]}>
      <View style={styles.plaka}>
        <Plaka />
        <Hap
          testID="lfa-oyun-ulti"
          t={t}
          renk={amber}
          etkinYuva={yuva === 'sol'}
          ton={HAP_TONU.sol}
          ikon={
            <RehberIkon
              ad="bolt.trianglebadge.exclamationmark.fill"
              boy={RAY.ikonBoyu}
              renk={canUltimate ? renkDizesi(metin) : renkDizesi(amber, 0.4)}
            />
          }
          ad={oyunT('etiket.ulti')}
          adRengi={canUltimate ? renkDizesi(metin, 0.95) : dugmeYazisi(amber, metin, false)}
          alt={oyunT('lfa.action.ulti.sub')}
          altRengi={dugmeYazisi(canUltimate ? SABIT.beyaz : amber, metin, canUltimate)}
          acik={canUltimate}
          onPress={ulti}
        />
        <Hap
          testID="lfa-oyun-tap"
          t={t}
          renk={yuva === 'orta' ? vurgu : metin}
          etkinYuva={yuva === 'orta'}
          ton={HAP_TONU.orta}
          ikon={<LogoIkon renk={renkDizesi(metin, yuva === 'orta' ? 1 : 0.55)} />}
          ad={oyunT('etiket.tap')}
          adRengi={yuva === 'orta' ? renkDizesi(metin, 0.95) : dugmeYazisi(metin, metin, false)}
          alt={oyunT('lfa.action.tap.sub')}
          altRengi={dugmeYazisi(SABIT.beyaz, metin, yuva === 'orta')}
          acik
          onPress={tap}
        />
        <Hap
          testID="lfa-oyun-sag"
          t={t}
          renk={menekse}
          etkinYuva={yuva === 'sag'}
          ton={HAP_TONU.sag}
          ikon={
            canOmegatsu ? (
              <RehberIkon ad="scope" boy={RAY.ikonBoyu} renk={renkDizesi(metin)} />
            ) : (
              <KesikHalka renk={renkDizesi(menekse, 0.45)} />
            )
          }
          ad={canOmegatsu ? 'OMEG' : 'ONE'}
          adRengi={canOmegatsu ? renkDizesi(metin, 0.95) : dugmeYazisi(menekse, metin, false)}
          alt={sagAlt}
          altRengi={dugmeYazisi(fazGercegi ? SABIT.beyaz : menekse, metin, fazGercegi)}
          acik={!omegatsuSuruyor}
          onPress={sag}
        />
      </View>
    </View>
  );
};

/** V20 ray plakası: dolgu + üstten alta kenar degradesi + oturma gölgesi. Dokunuşa kapalı. */
const Plaka: React.FC = () => {
  const [b, setB] = useState<{ w: number; h: number } | null>(null);
  // X127 (iOS `LFAPlayView` ray plakası): oturma gölgesi + kenarın alt yüzü `rdlGolge(0.45)`, plaka `rdlCukur(0.22)`.
  const ad = useTema().ad;
  const golge = golgeTarifi(ad, 0.45);
  const cukur = cukurTarifi(ad, 0.22);
  const r = RAY.plakaKosesi;
  return (
    <View
      testID="lfa-oyun-ray-plaka"
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={e => {
        const { width, height } = e.nativeEvent.layout;
        if (!b || b.w !== width || b.h !== height) setB({ w: width, h: height });
      }}
    >
      {b ? (
        <>
          {/* Oturma gölgesi: siyah %45 elips (18 pt), 18 pt aşağıda; iOS blur 14 → radyal yumuşama. */}
          <Svg width={b.w} height={18 + 2 * 14} style={[styles.golge, { top: b.h - 14 }]}>
            <Defs>
              <RadialGradient id="ray-golge" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor={`#${golge.hex}`} stopOpacity={golge.alfa} />
                <Stop offset="1" stopColor={`#${golge.hex}`} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cx={b.w / 2} cy={(18 + 28) / 2} rx={b.w / 2} ry={(18 + 28) / 2} fill="url(#ray-golge)" />
          </Svg>
          <Svg width={b.w} height={b.h}>
            <Defs>
              <LinearGradient id="ray-kenar" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.35} />
                <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
                <Stop offset="1" stopColor={`#${golge.hex}`} stopOpacity={golge.alfa} />
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={b.w} height={b.h} rx={r} ry={r} fill={`#${cukur.hex}`} fillOpacity={cukur.alfa} />
            <Rect x={0.5} y={0.5} width={b.w - 1} height={b.h - 1} rx={r - 0.5} ry={r - 0.5} fill="none" stroke="url(#ray-kenar)" strokeWidth={1} />
          </Svg>
        </>
      ) : null}
    </View>
  );
};

/** TAP ikonu — CryptoHighway logosunun üç halkası (iOS `cryptohighway2`, 26 × 26). */
const LogoIkon: React.FC<{ renk: string }> = ({ renk }) => (
  <Svg width={RAY.ikonKutusu} height={RAY.ikonKutusu} viewBox="0 0 32 32" testID="lfa-oyun-ikon-logo">
    {[LOGO_IC, LOGO_ORTA, LOGO_DIS].map((d, i) => (
      <Path key={i} d={d} fill="none" stroke={renk} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    ))}
  </Svg>
);

/** ONE ikonu — SF `circle.dashed` (24 ızgara, kesikli halka). */
const KesikHalka: React.FC<{ renk: string }> = ({ renk }) => (
  <Svg width={RAY.ikonBoyu} height={RAY.ikonBoyu} viewBox="0 0 24 24" testID="lfa-oyun-ikon-kesik">
    <Circle cx={12} cy={12} r={9} fill="none" stroke={renk} strokeWidth={2} strokeDasharray="3.2 3.9" strokeLinecap="round" />
  </Svg>
);

const Hap: React.FC<{
  testID: string;
  t: Tema;
  renk: string;
  etkinYuva: boolean;
  ton: { etkin: readonly number[]; edilgen: readonly number[] };
  ikon: React.ReactNode;
  ad: string;
  adRengi: string;
  alt: string;
  altRengi: string;
  acik: boolean;
  onPress: () => void;
}> = ({ testID, t, renk, etkinYuva, ton, ikon, ad, adRengi, alt, altRengi, acik, onPress }) => {
  const [dolgu, kenar, kalinlik] = etkinYuva ? ton.etkin : ton.edilgen;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !acik }}
      disabled={!acik}
      onPress={onPress}
      style={[styles.hap, { backgroundColor: t.renk.cam }]}
    >
      <View
        pointerEvents="none"
        style={[styles.hapTon, { backgroundColor: renkDizesi(renk, dolgu), borderColor: renkDizesi(renk, kenar), borderWidth: kalinlik }]}
      />
      <View style={styles.ikonKutusu}>{ikon}</View>
      <SkYazi rol="eylem" renk={adRengi} numberOfLines={1}>{ad}</SkYazi>
      {/* Alt yazı: `rozet` ölçüsü, KASASIZ («BOSS · 3.7s» saniyeyi küçük harfle söyler); sığmazsa küçülür (iOS `minimumScaleFactor`; `tekSatir`, statik etiket — sıcak yolda değil). */}
      <SkYazi rol="rozet" renk={altRengi} tekSatir style={styles.alt}>{alt}</SkYazi>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  ray: { alignItems: 'center', paddingHorizontal: 16, paddingTop: RAY.ustPay, zIndex: 1 },
  plaka: { flexDirection: 'row', gap: RAY.hapAraligi, paddingHorizontal: RAY.plakaKenari },
  golge: { position: 'absolute', left: 0 },
  hap: {
    width: RAY.hapGenislik,
    height: RAY.hapYukseklik,
    borderRadius: RAY.hapYukseklik / 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    overflow: 'hidden',
  },
  hapTon: { ...StyleSheet.absoluteFillObject, borderRadius: RAY.hapYukseklik / 2 },
  ikonKutusu: { width: RAY.ikonKutusu, height: RAY.ikonKutusu, alignItems: 'center', justifyContent: 'center' },
  alt: { paddingHorizontal: RAY.altYaziIcBosluk, textTransform: 'none' },
});
