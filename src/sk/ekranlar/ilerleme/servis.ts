/**
 * İLERLEME — sunucu uçları (A-18). iOS `SignalService` (progress · ceremony-ack)
 * · `DailyChallengeService` · `RewardService` · `SeasonService.getHome` ·
 * `TallyService`in Android karşılığı.
 *
 * Her yol `apiClient.<m>('/sabit')` biçiminde YAZILIR: REST sözleşme nöbeti
 * (`src/services/__contract__`) yolları kaynaktan okur ve sunucunun Express
 * tablosuyla eşler; değişken bir yol nöbeti kör ederdi.
 *
 * ⚠ OKUNAMADI ≠ BOŞ: ağ/HTTP hatası, fırlayan istek (taban adres yok) ve
 *   çözümlenemeyen gövde üçü de `{ tur: 'hata' }` döner; sıfır ya da boş
 *   liste UYDURULMAZ. Ekran hangi cümleyi basacağını bu ayrımdan seçer.
 */
import i18next from 'i18next';
import { apiClient } from '../../../services/apiClient';
import { toAppError } from '../../../utils/error';
import {
  gunlukDurumCoz,
  gunlukGorevCoz,
  gunlukTahsilCoz,
  kampanyalarCoz,
  seriIlerlemesiCoz,
  sezonAcikMiCoz,
  tallyCekimCoz,
  tallyDefteriCoz,
  type GunlukDurum,
  type GunlukGorev,
  type GunlukTahsil,
  type OdulKampanyasi,
  type SeriIlerlemesi,
  type TallyCekim,
  type TallyDefteri,
} from './tipler';

export type Sonuc<T> = { tur: 'tamam'; veri: T } | { tur: 'hata'; durum?: number; mesaj: string };

type HamYanit = { data?: unknown; error?: { status?: number; message?: string; code?: string } | undefined };

/** iOS `ErrorMapper.toAppError(error).localizedMessage` — uygulamanın EN/TR hata kataloğu. */
export const hataMetni = (hata: unknown): string => {
  const ae = toAppError(hata);
  const ceviri = i18next.t?.(ae.key);
  return typeof ceviri === 'string' && ceviri !== ae.key ? ceviri : ae.message ?? ae.key;
};

const al = async <T>(istek: () => Promise<HamYanit>, coz: (v: unknown) => T | undefined): Promise<Sonuc<T>> => {
  let yanit: HamYanit;
  try {
    yanit = await istek();
  } catch (e) {
    return { tur: 'hata', mesaj: hataMetni({ message: String(e) }) };
  }
  if (yanit.error) return { tur: 'hata', durum: yanit.error.status, mesaj: hataMetni(yanit.error) };
  const veri = coz(yanit.data);
  // Sunucu cevap verdi ama gövde sözleşmeye uymuyor: bu da okunamadı'dır.
  return veri === undefined ? { tur: 'hata', mesaj: hataMetni({ message: 'decode' }) } : { tur: 'tamam', veri };
};

// ── Seri (Streak Hub · Achievements) ─────────────────────────────────────

export const seriIlerlemesiOku = (): Promise<Sonuc<SeriIlerlemesi>> =>
  al(() => apiClient.get('/intel/progress'), seriIlerlemesiCoz);

/** THE ROAD — basamak töreni GÖSTERİLDİ; `ceremonyShownAt` SUNUCUDA yazılır. */
export const yolToreniOnayla = (days: number[]): Promise<Sonuc<{ acked: number }>> =>
  al(
    () => apiClient.post('/intel/streak/ceremony-ack', { days }),
    v => (typeof v === 'object' && v !== null && typeof (v as { acked?: unknown }).acked === 'number'
      ? { acked: (v as { acked: number }).acked }
      : undefined),
  );

// ── Daily Challenge ──────────────────────────────────────────────────────

export const gunlukGorevOku = (): Promise<Sonuc<GunlukGorev>> =>
  al(() => apiClient.get('/daily-challenge/today'), gunlukGorevCoz);

export const gunlukDurumOku = (): Promise<Sonuc<GunlukDurum>> =>
  al(() => apiClient.get('/daily-challenge/status'), gunlukDurumCoz);

/** Eşiği SUNUCU doğrular, idempotent. */
export const gunlukTahsilEt = (): Promise<Sonuc<GunlukTahsil>> =>
  al(() => apiClient.post('/daily-challenge/claim'), gunlukTahsilCoz);

// ── Rewards ──────────────────────────────────────────────────────────────

/** Oyuncu ucu (admin `/rewards/campaigns` oyuncuya 403 döner). */
export const kampanyalarOku = (): Promise<Sonuc<OdulKampanyasi[]>> =>
  al(() => apiClient.get('/rewards/campaigns/active'), kampanyalarCoz);

/** SEASON canlı mı — yalnız Rewards'ın boş durum kapısı için. */
export const sezonAcikMiOku = (): Promise<Sonuc<boolean>> =>
  al(() => apiClient.get('/season/home'), sezonAcikMiCoz);

// ── THE TALLY ────────────────────────────────────────────────────────────

export const tallyOku = (): Promise<Sonuc<TallyDefteri>> => al(() => apiClient.get('/tally'), tallyDefteriCoz);

/** Çekim NİYETİ — eşiği sunucu doğrular, çekim idempotent. */
export const tallyCek = (knot: number): Promise<Sonuc<TallyCekim>> =>
  al(() => apiClient.post('/tally/draw', { knot }), tallyCekimCoz);
