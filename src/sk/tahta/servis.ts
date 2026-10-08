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
 * DEĞİL: sunucu cevap verdi) · gerisi (adres/oturum yok · ağ · 401 · 409 ·
 * 5xx) OFFLINE. Örnek satır, yerel ödül, kayıt oynatma YOK.
 */
import { apiClient, type ApiError } from '../../services/apiClient';
import { baglanabilir } from '../piyasa/baglanti';
import { kesimGecmisiCoz, kokKapisiCoz, kulvarTahtasiCoz, type KesimKaydi, type KulvarTahtasi } from './tipler';

/** iOS `SKTahtaHali`. */
export type TahtaHali =
  | { tur: 'soruluyor' }
  | { tur: 'offline' }
  /** 404 — `SK_CUTOFF_ENABLED` kapalı. */
  | { tur: 'kapali' }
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
  | { tur: 'okunamadi' }
  | { tur: 'kayitlar'; kayitlar: KesimKaydi[] };

/** iOS `SKM3KokDurumu` (BOARDS kökünün kapısı). */
export type KokDurumu = 'soruluyor' | 'offline' | 'bos' | 'kapali' | 'acik';

type Ham = { data?: unknown; error?: ApiError };
type Cagri = { tur: 'veri'; veri: unknown } | { tur: 'hata'; hata: unknown };

/** Kapı + istek: adres/oturum yoksa istek KURULMAZ; fırlayan istek (taban adres yok) de hatadır. */
const cagir = async (istek: () => Promise<Ham>): Promise<Cagri> => {
  if (!baglanabilir()) return { tur: 'hata', hata: undefined };
  try {
    const y = await istek();
    return y.error ? { tur: 'hata', hata: y.error } : { tur: 'veri', veri: y.data };
  } catch (e) {
    return { tur: 'hata', hata: e };
  }
};

/** Saf, sınanabilir (iOS `SKKulvarTahtasiServisi.sinifla`). Sınıflama dize değil KOD üstünden. */
export const tahtaSinifla = (e: unknown): 'kurulmamis' | 'kapali' | 'offline' => {
  const h = e as Partial<ApiError> | undefined;
  const durum = h?.status;
  if (durum === 404 && h?.code === 'LANE_NOT_INSTALLED') return 'kurulmamis';
  if (durum === 404) return 'kapali';
  return 'offline';
};

/** iOS `SKKesimKayitlariServisi.sinifla` = `SKM3KokSiniflama` (404 → kapalı, gerisi OFFLINE). */
export const kesimSinifla = (e: unknown): 'kapali' | 'offline' => {
  const durum = (e as Partial<ApiError> | undefined)?.status;
  if (durum === 404) return 'kapali';
  return 'offline';
};

/** `lane` yok → sunucu ilk kurulu kulvarı seçer (`lanes[0]`). */
export const tahtaOku = async (lane?: string): Promise<TahtaHali> => {
  const c = await cagir(() => apiClient.get('/sk/boards', lane ? { params: { lane } } : undefined));
  if (c.tur === 'hata') return { tur: tahtaSinifla(c.hata) };
  const veri = kulvarTahtasiCoz(c.veri);
  return veri === undefined ? { tur: 'okunamadi' } : { tur: 'tahta', veri };
};

export const kesimGecmisiOku = async (): Promise<KesimHali> => {
  const c = await cagir(() => apiClient.get('/sk/cutoff/history'));
  if (c.tur === 'hata') return { tur: kesimSinifla(c.hata) };
  const veri = kesimGecmisiCoz(c.veri);
  return veri === undefined ? { tur: 'okunamadi' } : { tur: 'kayitlar', kayitlar: veri.records };
};

/** Kökün kapısı (iOS `SKM3KokYoklamasi(.boards).yokla`). */
export const kokKapisiOku = async (): Promise<KokDurumu> => {
  const c = await cagir(() => apiClient.get('/sk/boards/me'));
  if (c.tur === 'hata') return kesimSinifla(c.hata);
  return kokKapisiCoz(c.veri);
};
