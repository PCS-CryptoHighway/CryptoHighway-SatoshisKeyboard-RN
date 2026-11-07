/**
 * BOARDS servisi (Blok 110) — iOS `SKKulvarTahtasiServisi` (tur 18) +
 * `SKKesimKayitlariServisi` (tur 19) + `SKM3KokYoklamasi(.boards)`.
 *
 * ═══ SÖZLEŞME (Server `sk-kesim/kesim.route.ts`) ═══
 *   GET /sk/boards?lane=   bir kulvarın bugünkü ilk 100 satırı + `me`; her
 *                          satır kendi `reward`ını taşır (KARAR 76 b)
 *   GET /sk/boards/me      kökün kapısı (bayrak `SK_CUTOFF_ENABLED`)
 *   GET /sk/cutoff/history oyuncunun kesim kayıtları, yeni → eski, ilk sayfa
 * Her yol `apiClient.get('/sabit')` biçiminde YAZILIR: REST sözleşme nöbeti
 * (`src/services/__contract__`) yolları kaynaktan okur.
 *
 * ═══ DÜRÜST HÂLLER ═══
 * 404 `LANE_NOT_INSTALLED` = kulvarın kaynağı bu sunucuda kurulu değil ·
 * 404 = modül bayrağı kapalı · çözülemeyen 200 = cevap okunamadı (OFFLINE
 * DEĞİL: sunucu cevap verdi) · RN X47 (iOS `SKKulvarTahtasiServisi.sinifla` /
 * `SKKesimKayitlariServisi.sinifla` / `SKM3KokSiniflama.durum`): adres var +
 * yerel oturum yok, 401 · 409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED →
 * hesap · 429 → sınırlı · öteki 4xx → istek reddi (KARAR 97) · gerisi (adres
 * yok · ağ · 5xx) OFFLINE. Örnek satır, yerel ödül, kayıt oynatma YOK.
 */
import { apiClient, type ApiError } from '../../services/apiClient';
import { baglanabilir, oturumsuz } from '../piyasa/baglanti';
import { kesimGecmisiCoz, kokKapisiCoz, kulvarTahtasiCoz, type KesimKaydi, type KulvarTahtasi } from './tipler';

/** iOS `SKTahtaHali`. */
export type TahtaHali =
  | { tur: 'soruluyor' }
  | { tur: 'offline' }
  /** 404 — `SK_CUTOFF_ENABLED` kapalı. */
  | { tur: 'kapali' }
  /** Adres var + oturum yok · 401 · 409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED — önce hesap (Blok 210; OFFLINE değil). */
  | { tur: 'hesap' }
  /** Tanınmayan 4xx — sunucu cevap verdi, isteği kabul etmedi (KARAR 97). */
  | { tur: 'istekReddi' }
  /** 429 — sunucu sınırladı, istek işlenmedi. */
  | { tur: 'sinirli' }
  /** 404 `LANE_NOT_INSTALLED` — kulvarın kaynağı bu sunucuda kurulu değil. */
  | { tur: 'kurulmamis' }
  /** Sunucu bu kulvar/dönem için tablo tutmuyor (istek atılmadı). */
  | { tur: 'tahtaYok' }
  /** Sunucu cevap verdi ama şekil çözülemedi. */
  | { tur: 'okunamadi' }
  | { tur: 'tahta'; veri: KulvarTahtasi };

/** iOS `SKKesimKayitHali`. Sıfır kayıt `kayitlar` içinde boş liste. */
export type KesimHali =
  | { tur: 'soruluyor' }
  | { tur: 'offline' }
  | { tur: 'kapali' }
  | { tur: 'hesap' }
  | { tur: 'istekReddi' }
  | { tur: 'sinirli' }
  | { tur: 'okunamadi' }
  | { tur: 'kayitlar'; kayitlar: KesimKaydi[] };

/** iOS `SKM3KokDurumu` (BOARDS kökünün kapısı). */
export type KokDurumu = 'soruluyor' | 'offline' | 'bos' | 'kapali' | 'hesap' | 'istekReddi' | 'sinirli' | 'acik';

type Ham = { data?: unknown; error?: ApiError };
type Cagri = { tur: 'veri'; veri: unknown } | { tur: 'hata'; hata: unknown } | { tur: 'oturumsuz' };

/**
 * Kapı + istek: adres/oturum yoksa istek KURULMAZ; fırlayan istek (taban adres yok) de hatadır. iOS
 * `guard SKM3Istemci.istenebilir else { hal = SKM3Istemci.oturumsuz ? .hesap : .offline }` (KARAR 93; RN X47, piyasa X46 kapısı).
 */
const cagir = async (istek: () => Promise<Ham>): Promise<Cagri> => {
  if (!baglanabilir()) return oturumsuz() ? { tur: 'oturumsuz' } : { tur: 'hata', hata: undefined };
  try {
    const y = await istek();
    return y.error ? { tur: 'hata', hata: y.error } : { tur: 'veri', veri: y.data };
  } catch (e) {
    return { tur: 'hata', hata: e };
  }
};

/** Sunucu «önce hesabını bağla» dedi mi (iOS `SKM3KokSiniflama.hesapIster`, Blok 210): 401 · 409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED. */
export const hesapIster = (e: unknown): boolean => {
  const h = e as Partial<ApiError> | undefined;
  return h?.status === 401 || (h?.status === 409 && h.code === 'ACCOUNT_REQUIRED') || (h?.status === 403 && h.code === 'ACCOUNT_LINK_REQUIRED');
};

/** iOS `SKKesimKayitlariServisi.sinifla` = `SKM3KokSiniflama.durum` sırası: 404 kapalı → hesap → 429 sınırlı → öteki 4xx ret → OFFLINE. */
export const kesimSinifla = (e: unknown): 'kapali' | 'hesap' | 'sinirli' | 'istekReddi' | 'offline' => {
  const durum = (e as Partial<ApiError> | undefined)?.status;
  if (durum === 404) return 'kapali';
  if (hesapIster(e)) return 'hesap';
  if (durum === 429) return 'sinirli';
  // Tanınmayan 4xx (404 · hesap kodları · 429 yukarıda): OFFLINE yalan (KARAR 97; iOS 4xx-satiri-3).
  if (typeof durum === 'number' && durum >= 400 && durum <= 499) return 'istekReddi';
  return 'offline';
};

/** Saf, sınanabilir (iOS `SKKulvarTahtasiServisi.sinifla`). Sınıflama dize değil KOD üstünden. */
export const tahtaSinifla = (e: unknown): 'kurulmamis' | ReturnType<typeof kesimSinifla> => {
  const h = e as Partial<ApiError> | undefined;
  const durum = h?.status;
  if (durum === 404 && h?.code === 'LANE_NOT_INSTALLED') return 'kurulmamis';
  return kesimSinifla(e);
};

/** `lane` yok → sunucu ilk kurulu kulvarı seçer (`lanes[0]`). */
export const tahtaOku = async (lane?: string): Promise<TahtaHali> => {
  const c = await cagir(() => apiClient.get('/sk/boards', lane ? { params: { lane } } : undefined));
  if (c.tur === 'oturumsuz') return { tur: 'hesap' };
  if (c.tur === 'hata') return { tur: tahtaSinifla(c.hata) };
  const veri = kulvarTahtasiCoz(c.veri);
  return veri === undefined ? { tur: 'okunamadi' } : { tur: 'tahta', veri };
};

export const kesimGecmisiOku = async (): Promise<KesimHali> => {
  const c = await cagir(() => apiClient.get('/sk/cutoff/history'));
  if (c.tur === 'oturumsuz') return { tur: 'hesap' };
  if (c.tur === 'hata') return { tur: kesimSinifla(c.hata) };
  const veri = kesimGecmisiCoz(c.veri);
  return veri === undefined ? { tur: 'okunamadi' } : { tur: 'kayitlar', kayitlar: veri.records };
};

/** Kökün kapısı (iOS `SKM3KokYoklamasi(.boards).yokla`). */
export const kokKapisiOku = async (): Promise<KokDurumu> => {
  const c = await cagir(() => apiClient.get('/sk/boards/me'));
  if (c.tur === 'oturumsuz') return 'hesap';
  if (c.tur === 'hata') return kesimSinifla(c.hata);
  return kokKapisiCoz(c.veri);
};
