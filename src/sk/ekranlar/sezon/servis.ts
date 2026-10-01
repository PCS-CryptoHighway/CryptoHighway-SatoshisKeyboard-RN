/**
 * Sezon · Etkinlik · VIP servisleri (A-19) — iOS `SeasonService` ·
 * `EventsService` · `VipService` karşılığı.
 *
 * Yollar Server `origin/sk` `app.ts` bağlarından (ölçüldü; `server-rotalar.json`):
 *   GET  /season/home · POST /season/claim · POST /season/claim-all
 *   GET  /events/calendar · GET /events/:code · POST /events/:code/enroll ·
 *   GET  /events/:code/leaderboard
 *   GET  /vip/status
 * REST sözleşme nöbeti (`src/services/__contract__/rest-sozlesme.test.js`) bu
 * dosyadaki her `apiClient.<m>('/…')` çağrısını sunucu tablosuna karşı sayar.
 *
 * Görünürlük ve değer TAMAMEN sunucunundur: istemci okur ve tetikler; cevap
 * çözülemezse (tipler.ts) veri UYDURULMAZ — `hata` döner, ekran karanlık kalır.
 */
import { apiClient, type ApiError } from '../../../services/apiClient';
import {
  CozumHatasi,
  detayCoz,
  sezonEviCoz,
  sezonToplamaCoz,
  sezonTopluToplamaCoz,
  siralamaCoz,
  takvimCoz,
  vipDurumuCoz,
  type EtkinlikDetayi,
  type EtkinlikSiralamasi,
  type EtkinlikTakvimi,
  type SezonEvi,
  type SezonToplamaSonucu,
  type VipDurumu,
} from './tipler';

export type Sonuc<T> = { veri: T; hata?: undefined } | { veri?: undefined; hata: ApiError };

const coz = <T>(cevap: { data?: unknown; error?: ApiError }, f: (v: unknown) => T): Sonuc<T> => {
  if (cevap.error) return { hata: cevap.error };
  try {
    return { veri: f(cevap.data) };
  } catch (e) {
    return { hata: { message: e instanceof CozumHatasi ? e.message : 'çözümlenemedi', code: 'COZUM' } };
  }
};

// ── Sezon ───────────────────────────────────────────────────────────────

export const sezonEviGetir = async (): Promise<Sonuc<SezonEvi>> =>
  coz(await apiClient.get<unknown>('/season/home'), sezonEviCoz);

export const sezonKademesiTopla = async (tier: number, track: string): Promise<Sonuc<SezonToplamaSonucu>> =>
  coz(await apiClient.post<unknown>('/season/claim', { tier, track }), sezonToplamaCoz);

export const sezonHepsiniTopla = async (): Promise<Sonuc<{ granted: SezonToplamaSonucu[] }>> =>
  coz(await apiClient.post<unknown>('/season/claim-all'), sezonTopluToplamaCoz);

// ── Etkinlik ────────────────────────────────────────────────────────────

/** Etkinlik kodu yol segmentidir — sunucu kodları `[a-z0-9_-]`; yine de kaçışlanır. */
const kod = (c: string) => encodeURIComponent(c);

export const takvimGetir = async (): Promise<Sonuc<EtkinlikTakvimi>> =>
  coz(await apiClient.get<unknown>('/events/calendar'), takvimCoz);

export const etkinlikDetayiGetir = async (code: string): Promise<Sonuc<EtkinlikDetayi>> =>
  coz(await apiClient.get<unknown>(`/events/${kod(code)}`), detayCoz);

export const etkinligeKatil = async (code: string): Promise<Sonuc<{ enrolled: boolean }>> =>
  coz(await apiClient.post<unknown>(`/events/${kod(code)}/enroll`), v => {
    const o = v as { enrolled?: unknown } | null;
    if (!o || typeof o.enrolled !== 'boolean') throw new CozumHatasi('enroll.enrolled');
    return { enrolled: o.enrolled };
  });

export const siralamaGetir = async (code: string): Promise<Sonuc<EtkinlikSiralamasi>> =>
  coz(await apiClient.get<unknown>(`/events/${kod(code)}/leaderboard`), siralamaCoz);

// ── VIP ─────────────────────────────────────────────────────────────────

export const vipDurumuGetir = async (): Promise<Sonuc<VipDurumu>> =>
  coz(await apiClient.get<unknown>('/vip/status'), vipDurumuCoz);
