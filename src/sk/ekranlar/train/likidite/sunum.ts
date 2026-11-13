/**
 * TRAIN · P07 `likidite` saf sunumu (R-6) — iOS `SKP07Saf` + `SKP07Sunum.eksenEtiketi` + `SKLikiditeKurulumu` +
 * `SKTrainLikiditeGorunurDurumu` red kuralları (iOS 1731cd52 `SKP07Parcalari.swift` P07-SAF bloğu). Saf: React/RN yok.
 *
 * HESAP YOK (KARAR 61 · T1): merdiven noktaları, eksen, hacim ve tutar SUNUCUNUN (S-P07 önizlemesi, [0, 1]'e yerleşik);
 * burada yalnız [0, 1] noktayı çizim alanına koymak ve basamak seçmek var. `__tests__/p07.test.tsx` iOS probe tablolarına
 * ve fikstürüne çivili.
 */
import { oranMetni, type SayiDili } from '../../../sayi/sayi';
import { gorunurOku as sekilOku } from '../tipler/likidite';
import type { LikiditeGorunurDurum } from '../sozlesme/sunucu';

/** LOCK'un neden beklediği — pilot sırası: OFFLINE (KARAR 97) önce, eksik tahmin sonra. */
export type Bekleme = 'cevrimdisi' | 'eksikTahmin';
/** Sayaç evresi: kilitten dolum anına saniye; 0'da sonuç gelene dek «okunuyor» (P06 D1 dersi). */
export type SayacEvresi = { tur: 'sayiyor'; n: number } | { tur: 'okunuyor' };
export type Basamak = { yuzde: number; x: number };

/** Kilitten sonra `GET /sefer` yoklaması: 1 sn aralık, en çok bu kadar (dolum ≈ 3–5 sn). */
export const DOLUM_YOKLAMA_SINIRI = 15;
/** Merdiven yüksekliği · eksen etiketi şeridi · yalnız iki uç etiket eşiği (iOS `SKDefterMerdiveni` 86 · 12 · 160). */
export const MERDIVEN_YUKSEKLIGI = 86;
export const ALT_PAY = 12;
export const UCLAR_ESIGI = 160;

const kirp01 = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/** Sunucunun [0, 1] noktası → çizim alanı (sol alt köken, üstte 4 pt pay — pilot `h − v/YMAX·(h−4)`). */
export const yer = (x: number, y: number, genislik: number, yukseklik: number): { x: number; y: number } => ({
  x: kirp01(x) * genislik,
  y: yukseklik - kirp01(y) * Math.max(0, yukseklik - 4),
});

/** Dokunuşun 0…1 konumu → x'i en yakın basamak (sunucu yerleştirdi); eşitlikte ilk basamak. Dönen değer `yuzde`. */
export const enYakinBasamak = (oran: number, basamaklar: readonly Basamak[]): number | null => {
  if (!Number.isFinite(oran) || basamaklar.length === 0) return null;
  let enIyi = basamaklar[0];
  for (const b of basamaklar) if (Math.abs(b.x - oran) < Math.abs(enIyi.x - oran)) enIyi = b;
  return enIyi.yuzde;
};

/** Tahmin basamağının sunucu x'i; listede yoksa `null` (çizgi uydurulmaz). */
export const basamakX = (yuzde: number, basamaklar: readonly Basamak[]): number | null =>
  basamaklar.find(b => b.yuzde === yuzde)?.x ?? null;

/** ▲ (+1) / ▼ (−1): bir basamak, uçlarda durur. Tahmin yokken ilk basış ORTA basamak (sunucunun dizisinin ortası). */
export const adim = (tahmin: number | null, yon: number, merdiven: readonly number[]): number | null => {
  if (merdiven.length === 0 || (yon !== 1 && yon !== -1)) return null;
  const orta = Math.floor(merdiven.length / 2);
  let i: number;
  if (tahmin !== null) {
    const j = merdiven.indexOf(tahmin);
    if (j < 0) return merdiven[orta];
    i = j + yon;
  } else i = orta;
  return merdiven[Math.min(merdiven.length - 1, Math.max(0, i))];
};

/** Tahmin metninin hanesi (pilot `gstr`): <0,01 → 3 · <0,1 → 2 · <1 → 1 · gerisi 0. */
export const tahminHanesi = (g: number): number => (g < 0.01 ? 3 : g < 0.1 ? 2 : g < 1 ? 1 : 0);

/** LOCK açık mı; değilse neden. Sütunlar `sira`dan; bir paritenin defteri yoksa OFFLINE (KARAR 97). */
export const bekleme = (
  sira: readonly string[], tahminler: Readonly<Record<string, number>>, defterVar: ReadonlySet<string>, merdiven: readonly number[],
): Bekleme | null => {
  if (sira.length === 0 || sira.some(s => !defterVar.has(s))) return 'cevrimdisi';
  if (sira.some(s => !(s in tahminler) || !merdiven.includes(tahminler[s]))) return 'eksikTahmin';
  return null;
};

/** Kilit gövdesi `{SEMBOL: basamak}` (Server `OyuncuKilitGovdesiSemasi`): yalnız `sira`, yalnız basamak; eksikse `null`. */
export const kilitGovdesi = (
  sira: readonly string[], tahminler: Readonly<Record<string, number>>, merdiven: readonly number[],
): Record<string, number> | null => {
  const g: Record<string, number> = {};
  for (const s of sira) {
    const t = tahminler[s];
    if (t === undefined || !merdiven.includes(t)) return null;
    g[s] = t;
  }
  return Object.keys(g).length ? g : null;
};

/** d2 B1: kilit isteği sürerken sayacın hedefi = kilit anı + `KILIT_SN` (gösterim; dolumu sunucu bekler). */
export const yerelHedefMs = (kilitAniMs: number, kilitSn: number): number => kilitAniMs + kilitSn * 1000;

/** d3 W1: eksen etiketleri — dar (`genislik < esik`) → yalnız ilk ve son; değilse hepsi. */
export const eksenEtiketSecimi = (adet: number, genislik: number, esik: number): number[] => {
  if (adet <= 0) return [];
  if (!(genislik < esik) || adet <= 2) return Array.from({ length: adet }, (_, i) => i);
  return [0, adet - 1];
};

/** d2 B4: önizlemenin defter durumu → canlı mı (hepsinin defteri var). */
export const defterCanli = (defterVar: ReadonlySet<string>, sira: readonly string[]): boolean =>
  sira.length > 0 && sira.every(s => defterVar.has(s));

/** Kalan ms (sunucu saatiyle) → sayaç evresi: > 0 yukarı yuvarlı saniye; ≤ 0 ya da sonsuz değil → okunuyor. */
export const sayacEvresi = (kalanMs: number): SayacEvresi =>
  !Number.isFinite(kalanMs) || kalanMs <= 0 ? { tur: 'okunuyor' } : { tur: 'sayiyor', n: Math.ceil(kalanMs / 1000) };

/**
 * d2 B2 · pilot `mini()` ekseni: EN `.01 · .1 · 1%` (baştaki 0 düşer, `%` yalnız sonda) · TR `%0,01 · %0,1 · %1`
 * (KARAR 52 i). Tek yüzde biçimleyicisi (iOS `SKSayi.bps`: işaretsiz, 0–2 hane).
 */
export const eksenEtiketi = (yuzde: number, son: boolean, dil: SayiDili): string => {
  const tam = oranMetni(yuzde, dil, 2);
  if (dil !== 'en') return tam;
  const kisa = tam.startsWith('0.') ? tam.slice(1) : tam;
  return son ? kisa : kisa.slice(0, -1);
};

/**
 * Turun görünür durumu (üretilmiş okuyucu) + iOS `SKTrainLikiditeGorunurDurumu`nun şeklin üstündeki iki reddi: `sira`da
 * aynı parite iki kez (sütun anahtarı çakışır) ve tanınmayan aşama. iOS gibi, YOK olan tahmin/kilit/dolum anahtarı `null`.
 */
const OPSIYONEL = ['tahminler', 'kilitMs', 'dolumEnErkenMs'] as const;
export const ASAMALAR = ['tahmin', 'dolum-bekliyor', 'bitti'] as const;
export const gorunurOku = (v: unknown): LikiditeGorunurDurum | null => {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return null;
  const o: Record<string, unknown> = { ...(v as Record<string, unknown>) };
  for (const k of OPSIYONEL) if (!(k in o)) o[k] = null;
  const g = sekilOku(o);
  if (!g || new Set(g.sira).size !== g.sira.length || !(ASAMALAR as readonly string[]).includes(g.asama)) return null;
  return g;
};

/** Ders sabitleri (okuma, hesap değil; iOS `SKLikiditeKurulumu`). Biri okunamazsa `null`. */
export type Kurulum = { tutar: number; yenilemeMs: number; kilitSn: number };
export const kurulum = (sabitler: Readonly<Record<string, { deger: unknown } | undefined>>): Kurulum | null => {
  const n = (k: string): number | null => {
    const v = sabitler[k]?.deger;
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  };
  const tutar = n('TUTAR');
  const yenilemeMs = n('YENILEME_TUR_MS');
  const kilitSn = n('KILIT_SN');
  if (tutar === null || !(tutar > 0) || yenilemeMs === null || !(yenilemeMs > 0) || kilitSn === null || !(kilitSn >= 0)) return null;
  return { tutar, yenilemeMs, kilitSn };
};

/** Kilitten önce ekrandan çıkıp dönen oyuncunun tahminleri (yalnız bellek, tek tur, tur kimliğiyle; kilitte silinir). */
let hafiza: { tur: string; tahminler: Record<string, number> } | null = null;
export const tahminHafizasi = {
  oku: (tur: string): Record<string, number> => (hafiza?.tur === tur ? { ...hafiza.tahminler } : {}),
  yaz: (tur: string, t: Record<string, number>): void => { hafiza = { tur, tahminler: { ...t } }; },
  sil: (tur: string): void => { if (hafiza?.tur === tur) hafiza = null; },
};
