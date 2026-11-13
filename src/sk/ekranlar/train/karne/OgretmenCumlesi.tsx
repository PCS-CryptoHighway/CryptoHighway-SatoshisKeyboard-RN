/**
 * TRAIN · öğretmenin cümlesi (R-D) — iOS `SKOgretmenCumlesi` + `SKCumleBicimi` + `SKCumleSatiri` + `SKKarakterSatiri` +
 * `SKKarakterGelisi` eşi (Blok 534 · KARAR 10 · KARAR 140 · KARAR 141).
 *
 * Karnenin `cumle[]` satırları (P04 `ders.cumle[]`, P02 ayrıca `bitis[]`, P18 `{tur, ders}`) dersin `sonucCumleleri`
 * şablonuyla yazılır: DALI ve SAYIYI sunucu seçer, istemci yalnız `{{ad}}` yerine değeri türünün rol kuralıyla biçimler;
 * değer `null` ya da tür bilinmiyorsa «—», şablon yoksa satır yok. `train:` anahtarı dersin şablonu değil kataloğun
 * (`sk.train.*`). Görsel rol `.karakter`: sol 2 px amber çizgi, amber %6 zemin, köşe 0-6-6-0 — bu zemin başka yerde elle
 * serilmez. Geliş anı saf kuralda (`gelis` · `gelisKarari`): P02 sefer bitince 2,4 sn sonra.
 */
import React from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { SkYazi } from '../../../kabuk/SkYazi';
import { HAREKET, rdl } from '../../../kabuk/tema';
import { renkCozucu, useSkTemaAdi } from '../../../ekran/tema';
import { p1xIsaretli, p1xMetni, seciliParaDili } from '../../../para/sanalDolar';
import { carpanMetni, sayiMetni, yuzdeSabit } from '../../../sayi/sayi';
import { cogulTf, DIL_TABLOSU, t, tf } from '../dil';
import { gecen } from '../defter/sunum';
import type { DersKalibi, HamNesne } from '../tipler';
import type { CumleSatiri } from '../sozlesme/sunucu';

// ── Model (iOS `SKCumleSatiri`, Server `CumleSatiriSemasi`) ─────────────

/** Model = R-P'nin üretilmiş sözleşme tipi (Server `CumleSatiriSemasi`); çözücü hoşgörülü (bilinmeyen tür «—»). */
export type { CumleSatiri };
export type CumleDegeri = CumleSatiri['degerler'][string];

const nesne = (v: unknown): HamNesne | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as HamNesne) : null);

/** Ham satır → model; `anahtar` metin değilse ya da bir değerin `tur`u yoksa satır düşer (iOS `init?`). */
export const cumleSatiriCoz = (ham: unknown): CumleSatiri | null => {
  const o = nesne(ham);
  if (!o || typeof o.anahtar !== 'string') return null;
  const degerler: Record<string, CumleDegeri> = {};
  const dd = nesne(o.degerler);
  if (dd) {
    for (const [ad, v] of Object.entries(dd)) {
      const n = nesne(v);
      if (!n || typeof n.tur !== 'string') return null;
      const ondalik = typeof n.ondalik === 'number' && Number.isFinite(n.ondalik) ? Math.trunc(n.ondalik) : 0;
      const deger = typeof n.deger === 'number' || typeof n.deger === 'string' ? n.deger : null;
      const d: CumleDegeri = { tur: n.tur, deger, ondalik };
      if (typeof n.sinir === 'string') d.sinir = n.sinir;
      if (typeof n.onEtiket === 'string') d.onEtiket = n.onEtiket;
      degerler[ad] = d;
    }
  }
  return { anahtar: o.anahtar, degerler };
};

/** Katalog öneki (KARAR 140): `train:p04.olay.void` → `sk.train.p04.olay.void`. */
export const KATALOG_ONEKI = 'train:';
const katalogAnahtari = (a: string): string | null => (a.startsWith(KATALOG_ONEKI) ? `sk.train.${a.slice(KATALOG_ONEKI.length)}` : null);
/** Katalogda var mı (seçili dil, yoksa EN) — anahtarın kendisi basılmaz. */
const katalogdaVar = (k: string): boolean => {
  const dil = seciliParaDili();
  return (k in DIL_TABLOSU[dil] && DIL_TABLOSU[dil][k] !== '') || (k in DIL_TABLOSU.en && DIL_TABLOSU.en[k] !== '');
};
/** Server `index.json` `cogul` tablosundaki cümleler (sayı `p1`'in ham değeri). */
export const COGUL_KATALOG: ReadonlySet<string> = new Set(['sk.train.p12.cumle.izleniyor']);

/** `train:` etiket anahtarı → uygulama dilindeki ad; öneksiz ya da katalogda yoksa `null` (X63). */
export const etiketAdi = (a: string): string | null => {
  const k = katalogAnahtari(a);
  return k && katalogdaVar(k) ? t(k) : null;
};

// ── Biçim (iOS `SKCumleBicimi`, Server `sonuc.cumlesi.ts` › CUMLE_DEGER_TURLERI) ──

/** P1X yuvarlaması (iOS `n.rounded()`: yarım sıfırdan uzağa) — birim, hesap değil. */
const tamP1x = (n: number): number => Math.sign(n) * Math.round(Math.abs(n));

const govde = (d: CumleDegeri): string | null => {
  const v = d.deger;
  if (d.tur === 'metin' || d.tur === 'plan' || d.tur === 'etiket') {
    if (typeof v !== 'string') return null;
    if (d.tur === 'metin') return v;
    if (d.tur === 'plan') return v === 'now' ? t('sk.train.ikiplan.simdi') : v === 'spread' ? t('sk.train.ikiplan.parcali') : null;
    return etiketAdi(v);
  }
  if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  const h = Math.max(0, d.ondalik);
  const dil = seciliParaDili();
  switch (d.tur) {
    case 'para': {
      const p = tamP1x(v);
      return p === 0 ? p1xMetni(0, dil) : p1xIsaretli(p, dil);
    }
    case 'tutar':
      return p1xMetni(tamP1x(v), dil);
    case 'fiyat': {
      const s = sayiMetni(v, dil, { min: h, max: h });
      return s.startsWith('-') ? `-$${s.slice(1)}` : `$${s}`;
    }
    case 'yuzde':
      return yuzdeSabit(v, dil, h);
    case 'yuzdeIsaretli':
      return yuzdeSabit(v, dil, h, true);
    case 'carpan':
      return carpanMetni(v, dil, { min: h, max: h });
    case 'sure':
      return gecen(v / 1000); // Server p05Cumleleri gecikme: pilot `mmss` (aşağı)
    case 'sayi':
    case 'kat':
    case 'r':
      return sayiMetni(v, dil, { min: h, max: h });
    default:
      return null;
  }
};

/** Değerin metni: bilinmeyen tür / sayı olmayan değer «—»; `sinir` önüne AYNEN; `onEtiket` varsa «ad [sınır]değer». */
export const degerMetni = (d: CumleDegeri): string => {
  const g = govde(d);
  if (g === null) return '—';
  if (d.onEtiket === undefined) return (d.sinir ?? '') + g;
  const ad = etiketAdi(d.onEtiket);
  return ad === null ? '—' : `${ad} ${d.sinir ?? ''}${g}`;
};

/** Katalog cümlesinin değerleri belirteç sırasıyla (`p1…pN`); boşluk varsa `null` (değer yanlış yere basılmaz). */
const siraliDegerler = (s: CumleSatiri): CumleDegeri[] | null => {
  const n = Object.keys(s.degerler).length;
  const d = Array.from({ length: n }, (_, i) => s.degerler[`p${i + 1}`]);
  return d.every((x): x is CumleDegeri => x !== undefined) ? d : null;
};

/** Satırın cümlesi; şablon (ya da katalog satırı) yoksa `null` — uydurma cümle yok. */
export const cumleMetni = (s: CumleSatiri, sablonlar: Readonly<Record<string, string>>): string | null => {
  const k = katalogAnahtari(s.anahtar);
  if (k) {
    const d = siraliDegerler(s);
    if (!d || !katalogdaVar(k)) return null;
    const metinler = d.map(degerMetni);
    if (COGUL_KATALOG.has(k)) {
      const n = d[0]?.deger;
      if (typeof n !== 'number' || !Number.isFinite(n)) return null;
      return cogulTf(k, Math.trunc(n), ...metinler);
    }
    return tf(k, ...metinler);
  }
  if (!Object.prototype.hasOwnProperty.call(sablonlar, s.anahtar)) return null;
  return Object.entries(s.degerler).reduce((m, [ad, d]) => m.split(`{{${ad}}}`).join(degerMetni(d)), sablonlar[s.anahtar]);
};

/** Karnenin cümle satırları: `cumle[]` (P04 `ders.cumle[]`) + P02 `bitis[]`; P18 önce tur cümlesi, yoksa ders; bozuk satır düşer. */
export const cumleSatirlari = (karne: HamNesne | null | undefined, kalip: DersKalibi): CumleSatiri[] => {
  if (!karne) return [];
  const dizi = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
  let ham: unknown[];
  if (kalip === 'akis') {
    const tur = dizi(nesne(karne.tur)?.cumle);
    ham = tur.length ? tur : dizi(nesne(karne.ders)?.cumle);
  } else {
    ham = [...dizi(karne.cumle ?? nesne(karne.ders)?.cumle), ...dizi(karne.bitis)];
  }
  return ham.map(cumleSatiriCoz).filter((x): x is CumleSatiri => x !== null);
};

// ── Geliş (iOS `SKKarakterGelisi`) ──────────────────────────────────────

/** P02 pilotu (P02-T022:23 `.sonra … 2.4s`): sefer BİTİNCE cümle 2,4 sn sonra. */
export const P02_GECIKMESI_SN = 2.4;
export type Gelis = { kimlik: string; gecikme: number };
export type GelisKarari = { tur: 'gizle' } | { tur: 'goster'; gecikme: number } | { tur: 'koru' };
/** Geliş kimliği sefer başına bir; P02'de sefer bitişi ayrı bir geliştir. */
export const gelis = (kalip: DersKalibi, seferId: string, seferAcik: boolean): Gelis =>
  kalip === 'sinyal-seferi'
    ? { kimlik: `${seferId}${seferAcik ? '·acik' : '·bitti'}`, gecikme: seferAcik ? 0 : P02_GECIKMESI_SN }
    : { kimlik: seferId, gecikme: 0 };
/** Cümle yok → gizle · yeni geliş → (gecikmeyle) göster · aynı geliş → koru (ikinci animasyon yok). */
export const gelisKarari = (gorulen: string | null, g: Gelis, dolu: boolean): GelisKarari =>
  !dolu ? { tur: 'gizle' } : gorulen === g.kimlik ? { tur: 'koru' } : { tur: 'goster', gecikme: g.gecikme };

// ── Görünüm ──────────────────────────────────────────────────────────────

/** `.karakter` rolü (pilot _zemin.css:70-71): 2 px amber çizgi · amber %6 zemin · köşe 0-6-6-0 · iç 6/10 · gövde yazısı. */
export const KARAKTER = { cizgi: 2, kose: 6, dikey: 6, yatay: 10, zeminAlfa: 0.06 } as const;

export const KarakterSatiri: React.FC<{ metin: string; ikinci?: string }> = ({ metin, ikinci }) => {
  const r = renkCozucu(useSkTemaAdi());
  const renk = rdl();
  return (
    <View style={[styles.karakter, { backgroundColor: r('amber', '', KARAKTER.zeminAlfa), borderLeftColor: r('amber', '') }]}>
      <SkYazi rol="satirMetni" renk={renk.metin}>{metin}</SkYazi>
      {ikinci ? <SkYazi rol="satirMetni" renk={renk.soluk}>{ikinci}</SkYazi> : null}
    </View>
  );
};

/** Karnenin altında öğretmenin cümlesi; geliş başına tek açılış (`RDLMotion.reveal`), Reduce Motion'da kısa geçiş. */
export const OgretmenCumlesi: React.FC<{ satirlar: CumleSatiri[]; sablonlar: Readonly<Record<string, string>>; gelis: Gelis }> = ({
  satirlar, sablonlar, gelis: g,
}) => {
  const metinler = satirlar.map(s => cumleMetni(s, sablonlar)).filter((m): m is string => m !== null);
  const dolu = metinler.length > 0;
  const [gorulen, setGorulen] = React.useState<string | null>(null);
  const opaklik = React.useRef(new Animated.Value(0)).current;
  const karar = gelisKarari(gorulen, g, dolu);
  React.useEffect(() => {
    if (karar.tur === 'gizle') {
      opaklik.setValue(0);
      return;
    }
    if (karar.tur === 'koru') {
      opaklik.setValue(1);
      return;
    }
    let canli = true;
    let anim: Animated.CompositeAnimation | null = null;
    opaklik.setValue(0);
    const zamanlayici = setTimeout(() => {
      AccessibilityInfo.isReduceMotionEnabled?.()
        .catch(() => false)
        .then(az => {
          if (!canli) return;
          anim = Animated.timing(opaklik, {
            toValue: 1,
            duration: az ? 120 : HAREKET.reveal,
            easing: az ? Easing.inOut(Easing.ease) : Easing.out(Easing.ease),
            useNativeDriver: true,
          });
          anim.start();
          setGorulen(g.kimlik);
        });
    }, karar.gecikme * 1000);
    return () => {
      canli = false;
      clearTimeout(zamanlayici);
      anim?.stop();
    };
  }, [karar.tur, g.kimlik, opaklik]); // eslint-disable-line react-hooks/exhaustive-deps -- geliş kimliği değişince koşar, metin değişimi koşturmaz
  if (!dolu) return null;
  return (
    <Animated.View testID="train-ogretmen" style={[styles.liste, { opacity: opaklik }]}>
      {metinler.map((m, i) => <KarakterSatiri key={i} metin={m} />)}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  liste: { gap: 6 },
  karakter: {
    borderLeftWidth: KARAKTER.cizgi,
    borderTopRightRadius: KARAKTER.kose,
    borderBottomRightRadius: KARAKTER.kose,
    paddingVertical: KARAKTER.dikey,
    paddingHorizontal: KARAKTER.yatay,
  },
});
