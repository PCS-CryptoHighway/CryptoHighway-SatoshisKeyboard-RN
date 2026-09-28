/**
 * SK kabuğunun tema token'ları — GEÇİCİ EV (A-10; kalıcı ev A-7 `sk-core/theme/`).
 *
 * ANDROID-MIMARI-NOTU §8 A-10: "A-7 (tema; yoksa geçici token dosyası, sonra
 * taşınır)". A-7 henüz yok; değerler iOS `SKTema.swift` (üç lansman paleti,
 * KARAR 2026-09-25: değişmez) · `RDLYazi.swift` (rol tablosu §0.3) ·
 * `RDLOlcu.swift` · `RDLMotion.swift` · `Color.swift`ten BİREBİR okundu.
 * A-7 geldiğinde bu dosya silinir, çağıranlar `useTema()`yı paketten alır;
 * adlar iOS'unkilerle aynı tutuldu ki taşınma bir `import` değişikliği olsun.
 *
 * ⚠ Simple ve Focus (açık temalar) M1-E kabul kapısına bağlı
 *   (`acikTemaKapisiYesil = false`, iOS ile aynı): seçicide görünmezler,
 *   kabuk bugün Default ile açılır. Palet burada durur, silinmedi.
 */
import { Platform } from 'react-native';

export type SkTemaAdi = 'default' | 'simple' | 'focus';

export type SkPalet = {
  zemin: string; kart: string; kartOpaklik: number; girdi: string;
  cizgi: string; cizgiOpaklik: number; metin: string; soluk: string;
  vurgu: string; kazanc: string; veri: string; zarar: string;
  amber: string; kor: string; menekse: string; vurguUstu: string;
};

const hex = (h: string, alfa = 1) => {
  if (alfa >= 1) return `#${h}`;
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alfa})`;
};

/** iOS `SKTema.palet` — üç lansman teması, birebir. */
export const PALETLER: Record<SkTemaAdi, SkPalet> = {
  default: { zemin: '031822', kart: '0A2230', kartOpaklik: 1, girdi: '062330', cizgi: '2DD4A8', cizgiOpaklik: 0.25,
    metin: 'DBE7EE', soluk: '7D95A3', vurgu: '2DD4A8', kazanc: '2DD4A8', veri: '53EAFD', zarar: 'FF7A6B',
    amber: 'FFC24B', kor: 'FF8A3D', menekse: 'A78BFA', vurguUstu: '03231A' },
  simple: { zemin: 'FFFFFF', kart: 'F4F4F5', kartOpaklik: 1, girdi: 'EBEBED', cizgi: '000000', cizgiOpaklik: 0.14,
    metin: '111111', soluk: '707070', vurgu: '111111', kazanc: '0F9D6E', veri: '0F9D6E', zarar: 'D6453D',
    amber: '4A4A4A', kor: '1F1F1F', menekse: '3A3A3A', vurguUstu: 'FFFFFF' },
  focus: { zemin: 'FFFFFF', kart: 'F4F4F5', kartOpaklik: 1, girdi: 'EBEBED', cizgi: '000000', cizgiOpaklik: 0.14,
    metin: '111111', soluk: '707070', vurgu: '111111', kazanc: '2B2B2B', veri: '2B2B2B', zarar: '8D8D8D',
    amber: '4A4A4A', kor: '1F1F1F', menekse: '3A3A3A', vurguUstu: 'FFFFFF' },
};

export const ACIK_TEMA_KAPISI_YESIL = false;
export const LANSMAN_SECICISI: SkTemaAdi[] = ['default', 'simple', 'focus'];

/** Bugün açık tema: Default (koyu). Tema seçici M1-E'nin Android karşılığıyla (A-12). */
export const AKTIF_TEMA: SkTemaAdi = 'default';

/** iOS `Color.rdl*` rolleri — palete bağlı türevler. */
export const rdl = (p: SkPalet = PALETLER[AKTIF_TEMA]) => ({
  zemin: hex(p.zemin),
  kart: hex(p.kart, p.kartOpaklik),
  girdi: hex(p.girdi),
  cizgi: hex(p.cizgi, p.cizgiOpaklik),
  metin: hex(p.metin),
  soluk: hex(p.soluk),
  vurgu: hex(p.vurgu),
  kazanc: hex(p.kazanc),
  veri: hex(p.veri),
  zarar: hex(p.zarar),
  amber: hex(p.amber),
  kor: hex(p.kor),
  menekse: hex(p.menekse),
  /** `inkOnAccent` — vurgu zemininin üstündeki mürekkep. */
  vurguUstu: hex(p.vurguUstu),
  /** `rdlCam` = zemin %62 (M0 `.chrome`). */
  cam: hex(p.zemin, 0.62),
  /** `rdlBilgi` = vurgu %40 · `rdlBilgiCerceve` = soluk %40 (rol tablosu ⓘ). */
  bilgi: hex(p.vurgu, 0.4),
  bilgiCerceve: hex(p.soluk, 0.4),
  /** Seçili kapsül tuşu zemini `tint %13` — `SKAltNavigator`. */
  tint13: (renk: string) => renk + '21',
  /** Etkin çip zemini `brandCyan %10` — `SKRaySatiri`. */
  vurgu10: hex(p.vurgu, 0.1),
  /** Kanon: `brandCyan` bugün paletin vurgusudur. */
  brandCyan: hex(p.vurgu),
  brandAmber: hex(p.amber),
  brandRed: hex(p.zarar),
  coinBTC: '#F7931A',
  coinETH: '#627EEA',
  coinSOL: '#9945FF',
});

export type Rdl = ReturnType<typeof rdl>;

/**
 * iOS `RDLYaziRolu` — §0.3 rol tablosu (punto · aralık · kasa · ağırlık · aile).
 * Aile: Default teması `mono` (SF Mono); Android'de sistem mono `monospace`.
 * Inter (Classic'in yazısı) kabukta KULLANILMAZ: Default = mono preset.
 */
export type SkYaziRolu = 'etiket' | 'rozet' | 'dugme' | 'tus' | 'satirMetni' | 'bilgi' | 'bolum' | 'kartBasligi';

const MONO = Platform.select({ android: 'monospace', ios: 'Menlo', default: 'monospace' });

export const yaziRolu = (rol: SkYaziRolu) => {
  const punto = { etiket: 10, rozet: 10, bilgi: 10, bolum: 10, dugme: 12, satirMetni: 12, tus: 15, kartBasligi: 14 }[rol];
  const aralik = {
    etiket: 0.22 * punto, rozet: 0.15 * punto, dugme: 0.15 * punto, tus: 0.2 * punto,
    kartBasligi: 0.04 * punto, satirMetni: 0, bilgi: 0, bolum: 1,
  }[rol];
  const buyukHarf = rol === 'etiket' || rol === 'rozet' || rol === 'dugme' || rol === 'tus' || rol === 'bolum';
  const agirlik: '400' | '700' | '900' =
    rol === 'etiket' || rol === 'satirMetni' || rol === 'bilgi' ? '400' : rol === 'bolum' ? '900' : '700';
  return {
    fontFamily: MONO,
    fontSize: punto,
    letterSpacing: aralik,
    fontWeight: agirlik,
    textTransform: buyukHarf ? ('uppercase' as const) : ('none' as const),
    includeFontPadding: false,
  };
};

/** iOS `RDLOlcu` (Default teması). */
export const OLCU = {
  cipKosesi: 4,
  dugmeKosesi: 6,
  tusKosesi: 8,
  kartKosesi: 8,
  kartIcBosluk: 12,
  rozetYuksekligi: 18,
  bilgiCapi: 16,
  /** HIG dokunma hedefi — iOS `hedef_alani_guard`. */
  hedef: 44,
} as const;

/** iOS `RDLMotion` süreleri (sn → ms). */
export const HAREKET = {
  tapIn: 80,
  state: 140,
  reveal: 220,
  settle: 340,
  /** `panel`: yay 0,34 / 0,86 — çekmece, ⓘ, kapsül. */
  panel: { damping: 20, stiffness: 240, mass: 1 },
} as const;
