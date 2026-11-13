/**
 * İKİ KATMAN KURALI — BİLEŞENLER (A-12 · iOS `SK/Bilesen/*` + `SKIkiKatman`).
 *
 * Plan §0.3 (yerleşim B): *"yüzey: değer, etiket, aksiyon, tek satır durum;
 * açıklama ⓘ'de"* ve *"kalan ekranlar BİLEŞEN kuralıyla"*. Kural yapısaldır:
 * bu bileşenlerin hiçbirinde AÇIKLAMA YUVASI YOKTUR. Bir karta iki satırı
 * geçen nesir koymanın yolu kapalı; o nesir ⓘ sayfasıdır (`bilgi` kimliği,
 * `ch.<ekran>.<kart>`, ev Server). ⓘ katalogda yoksa çizilmez.
 *
 * Bu dosyadakiler YALNIZ SK kabuğunda çizilir (Classic bugünkü bileşenini
 * çizer — §9 D8); renkleri bu yüzden her zaman SK paletinden okur.
 *
 *   · SkYuzeyKarti   — kart sarmalayıcı: kart · köşe 8 · iç 12 (yoğun 10) ·
 *                      başlık `kartBasligi` + ⓘ + rozet · gövde yuvası.
 *   · SkRozet        — rozet rolünün TEK geometrisi (700 · 10 · 18 px; #10).
 *   · SkCanliRozeti  — LIVE · CONNECTING · OFFLINE (iOS M1-D I-a).
 *   · SkSanalDolarRozeti — "VIRTUAL $" (canlı dil §0.3).
 *   · SkParaCipi     — para çipinin tek biçimi; değer yoksa ÇİZİLMEZ (D7).
 *   · SkYuzeyEtiketi · SkYuzeyDegeri · SkYuzeyDurumu — üç yüzey öğesi.
 *   · SkAksiyonTusu  — aksiyon tuşu / birincil düğme rolü; basış = aksiyon.
 */
import React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle, type StyleProp } from 'react-native';
import { Text } from '../harf/Metin';
import { SkYazi } from '../kabuk/SkYazi';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { OLCU, PALETLER, renkCozucu, useSkTemaAdi, yaziRolu, type RenkFn, type SkRol } from './tema';
import { ekT } from './dil';

/** iOS `SKMetinSozlesmesi.asgariOlcek` — TR dizeleri EN'in ~1,3 katı (1/1,3 ≈ 0,77). */
export const ASGARI_OLCEK = 0.76;

/** Bu dosyanın bileşenleri SK içindir: renk her zaman seçili SK temasından. */
const useSkRenk = (): RenkFn => renkCozucu(useSkTemaAdi());

/** iOS `Color.rdlTusGolgesi`: koyu temada kart × 0,55; açık temada #C9C9CC (M0 `--keyshadow`). */
export const tusGolgesi = (tema: keyof typeof PALETLER): string => {
  if (tema !== 'default') return 'rgb(201,201,204)';
  const k = PALETLER[tema].kart;
  const kanal = (i: number) => Math.round(parseInt(k.slice(i, i + 2), 16) * 0.55);
  return `rgb(${kanal(0)},${kanal(2)},${kanal(4)})`;
};

/** Büyük değer rolü (§0.3: 700 · 18 · kart değeri / 20 · ekran başı — #17). */
export const buyukDegerStili = (ekranBasi = false) => ({
  ...yaziRolu('satirMetni'),
  fontSize: ekranBasi ? 20 : 18,
  fontWeight: '700' as const,
  letterSpacing: 0,
});

// ── Rozet ──────────────────────────────────────────────────────────────────

type RozetProps = {
  metin: string;
  /** Rozetin ROLÜ (renk çağıranın elinde değil, rolün): varsayılan soluk. */
  rol?: SkRol;
  /** Çerçeve rolü; verilmezse rozetin rolü %60 (iOS `stroke(renk.opacity(0.6))`). */
  cerceveRol?: SkRol;
  /** `cerceve` saç teli · `dolgu` rolün kendisi · `ciplak` yalnız yazı. */
  bicim?: 'cerceve' | 'dolgu' | 'ciplak';
  /** `● LIVE` noktası. */
  nokta?: boolean;
  testID?: string;
};

/** ⚠ Mürekkep kuralı (G6): `dolgu` rozetin yazısı vurgu üstü — çağıran seçmez. */
export const SkRozet: React.FC<RozetProps> = ({ metin, rol = 'soluk', cerceveRol, bicim = 'cerceve', nokta, testID }) => {
  const r = useSkRenk();
  const ton = r(rol, '');
  const yazi = bicim === 'dolgu' ? r('vurguUstu', '') : ton;
  return (
    <View
      testID={testID}
      style={[
        styles.rozet,
        bicim === 'dolgu' ? { backgroundColor: ton } : null,
        bicim === 'cerceve'
          ? [styles.cerceve, { borderColor: cerceveRol ? r(cerceveRol, '') : r(rol, '', 0.6) }]
          : null,
      ]}
    >
      {nokta ? <View style={[styles.nokta, { backgroundColor: ton }]} /> : null}
      <SkYazi rol="rozet" renk={yazi} tekSatir>
        {metin}
      </SkYazi>
    </View>
  );
};

export type BeslemeDurumu = 'canli' | 'baglaniyor' | 'cevrimdisi';

/** LIVE (veri) · CONNECTING (soluk, çerçevesiz) · OFFLINE (amber) — sahte hâl yok. */
export const SkCanliRozeti: React.FC<{ durum: BeslemeDurumu }> = ({ durum }) => {
  if (durum === 'canli') {
    return <SkRozet testID="sk-rozet-canli" metin={ekT('sk.rozet.canli', 'LIVE')} rol="veri" nokta />;
  }
  if (durum === 'baglaniyor') {
    return <SkRozet testID="sk-rozet-baglaniyor" metin={ekT('sk.rozet.baglaniyor', 'CONNECTING')} bicim="ciplak" />;
  }
  return <SkRozet testID="sk-rozet-cevrimdisi" metin={ekT('sk.rozet.cevrimdisi', 'OFFLINE')} rol="amber" />;
};

export const SkSanalDolarRozeti: React.FC = () => (
  <SkRozet testID="sk-rozet-sanal" metin={ekT('sk.rozet.sanal', 'VIRTUAL $')} cerceveRol="cizgi" />
);

// ── Kart ───────────────────────────────────────────────────────────────────

type KartProps = {
  baslik?: string;
  /** Başlığın dil anahtarı; `baslik` varsayılan metindir. */
  dilAnahtari?: string;
  /** ⓘ sayfası kimliği (`ch.activity.truemind`). Katalogda yoksa ⓘ yok. */
  bilgi?: string;
  /** Sağa yaslı rozet (LIVE · VIRTUAL $ · CARAVAN · OFFICIAL). */
  rozet?: React.ReactNode;
  /** Terminalin yoğun kartları (iç boşluk 10). */
  yogun?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: React.ReactNode;
};

/** ⚠ NESİR YUVASI YOK — açıklama `bilgi` ile ⓘ'ye gider. */
export const SkYuzeyKarti: React.FC<KartProps> = ({
  baslik,
  dilAnahtari,
  bilgi,
  rozet,
  yogun,
  style,
  testID,
  children,
}) => {
  const r = useSkRenk();
  const baslikVar = baslik !== undefined || rozet !== undefined;
  return (
    <View
      testID={testID}
      style={[
        styles.kart,
        yogun ? styles.kartYogun : styles.kartNormal,
        { backgroundColor: r('kart', ''), borderColor: r('cizgi', '') },
        style,
      ]}
    >
      {baslikVar ? (
        <View style={styles.baslikSatiri}>
          {baslik !== undefined ? (
            <SkYazi rol="kartBasligi" renk={r('metin', '')} tekSatir style={styles.baslik}>
              {dilAnahtari ? ekT(dilAnahtari, baslik) : baslik}
            </SkYazi>
          ) : null}
          {bilgi ? <SkBilgiDugmesi kimlik={bilgi} /> : null}
          <View style={styles.esnek} />
          {rozet ?? null}
        </View>
      ) : null}
      {children}
    </View>
  );
};

// ── Yüzey öğeleri ──────────────────────────────────────────────────────────

export const SkYuzeyEtiketi: React.FC<{ metin: string; dilAnahtari?: string; bilgi?: string }> = ({
  metin,
  dilAnahtari,
  bilgi,
}) => {
  const r = useSkRenk();
  return (
    <View style={styles.etiketSatiri}>
      <SkYazi rol="etiket" renk={r('soluk', '')} tekSatir>
        {dilAnahtari ? ekT(dilAnahtari, metin) : metin}
      </SkYazi>
      {bilgi ? <SkBilgiDugmesi kimlik={bilgi} /> : null}
    </View>
  );
};

/** Kart değeri 18 / ekran başı 20 (#17). Sayı kırılmaz, küçülür. */
export const SkYuzeyDegeri: React.FC<{ metin: string; renk?: string; ekranBasi?: boolean; testID?: string }> = ({
  metin,
  renk,
  ekranBasi,
  testID,
}) => {
  const r = useSkRenk();
  return (
    <Text
      testID={testID}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={ASGARI_OLCEK}
      style={[buyukDegerStili(ekranBasi), { color: renk ?? r('metin', ''), fontVariant: ['tabular-nums'] }]}
    >
      {metin}
    </Text>
  );
};

/** Tek satır durum — "No open position", OFFLINE. Yüzeyde kalan tek cümle. */
export const SkYuzeyDurumu: React.FC<{ metin: string; dilAnahtari?: string; renk?: string; testID?: string }> = ({
  metin,
  dilAnahtari,
  renk,
  testID,
}) => {
  const r = useSkRenk();
  return (
    <SkYazi testID={testID} rol="satirMetni" renk={renk ?? r('soluk', '')} tekSatir>
      {dilAnahtari ? ekT(dilAnahtari, metin) : metin}
    </SkYazi>
  );
};

// ── Para çipi ──────────────────────────────────────────────────────────────

// `p1x` birimi yok (h.34: P1X adı oyuncuya görünmez; değer `sanalDolar.p1xMetni` ile `dolar` olur).
export type ParaBirimi = 'dolar' | 'gold' | 'h2o' | 'yok';

const SONEK: Partial<Record<ParaBirimi, [string, string]>> = {
  gold: ['sk.birim.gold', 'gold'],
  h2o: ['sk.birim.h2o', 'H2O'],
};

/**
 * Para çipinin tek biçimi (iOS `SKParaCipi`): değer ve birim AYRI metin,
 * rakamlar sabit genişlik, `satirMetni` rolü, tek satır. `deger` yoksa
 * çip ÇİZİLMEZ — "—" basılmaz (D7: yapılmamış şey gösterilmez).
 */
export const SkParaCipi: React.FC<{ deger?: string | null; birim: ParaBirimi; renk?: string; testID?: string }> = ({
  deger,
  birim,
  renk,
  testID,
}) => {
  const r = useSkRenk();
  if (deger === undefined || deger === null) return null;
  const sonek = SONEK[birim];
  return (
    <Text
      testID={testID}
      numberOfLines={1}
      style={[yaziRolu('satirMetni'), { color: renk ?? r('metin', ''), fontVariant: ['tabular-nums'] }]}
    >
      {birim === 'dolar' ? '$' : ''}
      {deger}
      {sonek ? ` ${ekT(sonek[0], sonek[1])}` : ''}
    </Text>
  );
};

// ── Aksiyon tuşu ───────────────────────────────────────────────────────────

type TusProps = {
  etiket: string;
  /** Alt satır (`etiket` rolü, soluk): "Long", "Realize All". */
  altYazi?: string;
  /** Tarafın rengi: yazı + çerçeve (veri yukarı · zarar aşağı · vurgu). */
  renk?: string;
  bicim?: 'tus' | 'birincil';
  acik?: boolean;
  asgariYukseklik?: number;
  accessibilityLabel?: string;
  testID?: string;
  /** Basışta koşar — parmak DEĞDİĞİ an (M1-D §2.6 "basış = aksiyon"). */
  basildi: () => void;
};

export const SkAksiyonTusu: React.FC<TusProps> = ({
  etiket,
  altYazi,
  renk,
  bicim = 'tus',
  acik = true,
  asgariYukseklik = 72,
  accessibilityLabel,
  testID,
  basildi,
}) => {
  const tema = useSkTemaAdi();
  const r = renkCozucu(tema);
  const ton = renk ?? r('vurgu', '');
  if (bicim === 'birincil') {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? etiket}
        accessibilityState={{ disabled: !acik }}
        disabled={!acik}
        onPressIn={basildi}
        // X186 · iOS K29 (`SKTusHali.kapali`): kapalı birincil soluklaştırılmaz — dolgu yok, yazı ve düz çerçeve SOLUK rolünde
        // (her palette ≥ 4,5:1; eskisi %40 opaklıkla 2,4–3,1:1 idi). Açık tuş dolu vurgu, yazı vurguÜstü.
        style={[styles.birincil, acik ? { backgroundColor: r('vurgu', '') } : [styles.birincilKapali, { borderColor: r('soluk', '') }]]}
      >
        <SkYazi rol="dugme" renk={acik ? r('vurguUstu', '') : r('soluk', '')} tekSatir>
          {etiket}
        </SkYazi>
      </Pressable>
    );
  }
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? etiket}
      accessibilityState={{ disabled: !acik }}
      disabled={!acik}
      onPressIn={basildi}
      style={[styles.tusKutu, !acik && styles.kapali, { minHeight: asgariYukseklik + 6 }]}
    >
      <View style={[styles.tusGolge, { backgroundColor: tusGolgesi(tema), minHeight: asgariYukseklik }]} />
      <View
        style={[styles.tus, { minHeight: asgariYukseklik, backgroundColor: r('girdi', ''), borderColor: ton }]}
      >
        <SkYazi rol="tus" renk={ton} tekSatir>
          {etiket}
        </SkYazi>
        {altYazi ? (
          <SkYazi rol="etiket" renk={r('soluk', '')} tekSatir>
            {altYazi}
          </SkYazi>
        ) : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  rozet: {
    height: OLCU.rozetYuksekligi,
    paddingHorizontal: 6,
    borderRadius: OLCU.cipKosesi,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  cerceve: { borderWidth: 1 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  kartNormal: { padding: OLCU.kartIcBosluk },
  kartYogun: { padding: 10 },
  kapali: { opacity: 0.4 },
  kart: { borderRadius: OLCU.kartKosesi, borderWidth: 1, gap: 8 },
  baslikSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  baslik: { flexShrink: 1 },
  esnek: { flex: 1 },
  etiketSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tusKutu: { flex: 1 },
  tusGolge: { position: 'absolute', left: 0, right: 0, top: 6, borderRadius: 8 },
  tus: {
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 4,
  },
  birincil: {
    minHeight: OLCU.hedef,
    borderRadius: 6,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  birincilKapali: { backgroundColor: 'transparent', borderWidth: 1 },
});
