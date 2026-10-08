/**
 * SK STREAK sayfasının sunucu uçları (sk-rn-sk-streak; iOS 9a1a34fe `SKIlerlemeServisi.swift`).
 * Server `features/sk-ilerleme` (M2 · S2-d); web ikizi aynı uçları okur (`src/api/ilerleme.ts`).
 *
 *   GET  /sk/streak        → seri kartı (tek sayaç CH `currentStreak`, günün gold'u, taşlar)
 *   POST /sk/streak/claim  → günün gold'u   body { claimDay }
 *                            409: ACCOUNT_REQUIRED · CLAIM_DAY_CLOSED · NOT_PLAYED_TODAY · ALREADY_CLAIMED
 *   GET  /sk/path          → rehber penceresi (en çok 3 görünür adım + ilerleme)
 *   POST /sk/trial/replay  → rehberden deneme klavyesi (günde bir, 5 dk)   body { tier }
 *
 * DÖRT HÂL (iOS `SKIlerlemeHali`): `soruluyor` (yolda) · `offline` (ağ/401/5xx/çözülemeyen
 * gövde) · `kapali` (404 — bayrak `SK_STREAK_ENABLED` / `SK_GUIDE_ENABLED` kapalı) ·
 * `hazir`. Veri yokken sayı yok. Yollar `apiClient.<m>('/sabit')` biçiminde: REST sözleşme
 * nöbeti (`src/services/__contract__`) onları kaynaktan okur.
 *
 * ⚠ OKUNAMADI ≠ BOŞ: zorunlu alan eksikse yanıtın TAMAMI okunamadı (`offline`); boş liste
 *   ya da sıfır seri UYDURULMAZ. Sunucunun `days`/`daysSince` alanları OKUNMAZ: 28 gün
 *   ızgarası bu dilimde çizilmez (plan K5, iOS gibi).
 */
import { apiClient } from '../apiClient';

export type SeriTasi = { day: number; cosmeticId: string; badgeId: string; reachedAt: string | null };
export type SeriSonraki = { day: number; cosmeticId: string; badgeId: string; daysLeft: number };
export type SeriDurumu = {
  currentStreak: number;
  todayCounted: boolean;
  goldToday: number;
  claimedToday: boolean;
  claimDay: string;
  milestones: SeriTasi[];
  next: SeriSonraki | null;
  serverNow: string;
};
export type SeriTalebi = { gold: number; claimDay: string; currentStreak: number; milestones: SeriTasi[] };
export type YolAdimi = {
  id: string;
  title: string;
  body: string;
  route: string | null;
  done: boolean;
  current: boolean;
  replay: string | null;
};
export type YolDurumu = { steps: YolAdimi[]; progress: { done: number; total: number }; serverNow: string };

export type IlerlemeHali<T> = { tur: 'soruluyor' } | { tur: 'offline' } | { tur: 'kapali' } | { tur: 'hazir'; veri: T };

/** Claim / replay düşüşleri (Server 409 kodları; iOS `SKSeriTalepHatasi`). */
export type TalepHatasi = 'hesapGerekli' | 'gunKapandi' | 'oynanmadi' | 'zatenAlindi' | 'kapali' | 'ulasilamadi';
export type TalepSonucu<T> = { tur: 'tamam'; veri: T } | { tur: 'hata'; hata: TalepHatasi };

const nesne = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const metin = (v: unknown): v is string => typeof v === 'string';
const mantik = (v: unknown): v is boolean => typeof v === 'boolean';
const metinYaDaNull = (v: unknown): v is string | null => v === null || metin(v);

const dizi = <T>(v: unknown, coz: (x: unknown) => T | undefined): T[] | undefined => {
  if (!Array.isArray(v)) return undefined;
  const out: T[] = [];
  for (const x of v) {
    const e = coz(x);
    if (e === undefined) return undefined;
    out.push(e);
  }
  return out;
};

const tasCoz = (v: unknown): SeriTasi | undefined => {
  if (!nesne(v) || !sayi(v.day) || !metin(v.cosmeticId) || !metin(v.badgeId)) return undefined;
  const reachedAt = v.reachedAt === undefined ? null : v.reachedAt;
  if (!metinYaDaNull(reachedAt)) return undefined;
  return { day: v.day, cosmeticId: v.cosmeticId, badgeId: v.badgeId, reachedAt };
};

const sonrakiCoz = (v: unknown): SeriSonraki | null | undefined => {
  if (v === null || v === undefined) return null;
  if (!nesne(v) || !sayi(v.day) || !metin(v.cosmeticId) || !metin(v.badgeId) || !sayi(v.daysLeft)) return undefined;
  return { day: v.day, cosmeticId: v.cosmeticId, badgeId: v.badgeId, daysLeft: v.daysLeft };
};

export const seriDurumuCoz = (v: unknown): SeriDurumu | undefined => {
  if (!nesne(v)) return undefined;
  const { currentStreak, todayCounted, goldToday, claimedToday, claimDay, serverNow } = v;
  if (!sayi(currentStreak) || !mantik(todayCounted) || !sayi(goldToday) || !mantik(claimedToday)) return undefined;
  if (!metin(claimDay) || !metin(serverNow)) return undefined;
  const milestones = dizi(v.milestones, tasCoz);
  const next = sonrakiCoz(v.next);
  if (!milestones || next === undefined) return undefined;
  return { currentStreak, todayCounted, goldToday, claimedToday, claimDay, milestones, next, serverNow };
};

export const seriTalebiCoz = (v: unknown): SeriTalebi | undefined => {
  if (!nesne(v) || !sayi(v.gold) || !metin(v.claimDay) || !sayi(v.currentStreak)) return undefined;
  const milestones = dizi(v.milestones, tasCoz);
  return milestones ? { gold: v.gold, claimDay: v.claimDay, currentStreak: v.currentStreak, milestones } : undefined;
};

const adimCoz = (v: unknown): YolAdimi | undefined => {
  if (!nesne(v) || !metin(v.id) || !metin(v.title) || !metin(v.body)) return undefined;
  if (!mantik(v.done) || !mantik(v.current)) return undefined;
  const route = v.route === undefined ? null : v.route;
  const replay = v.replay === undefined ? null : v.replay;
  if (!metinYaDaNull(route) || !metinYaDaNull(replay)) return undefined;
  return { id: v.id, title: v.title, body: v.body, route, done: v.done, current: v.current, replay };
};

export const yolDurumuCoz = (v: unknown): YolDurumu | undefined => {
  if (!nesne(v) || !metin(v.serverNow) || !nesne(v.progress)) return undefined;
  const { done, total } = v.progress;
  if (!sayi(done) || !sayi(total)) return undefined;
  const steps = dizi(v.steps, adimCoz);
  return steps ? { steps, progress: { done, total }, serverNow: v.serverNow } : undefined;
};

/** Server 409 kodu → oyuncunun düşüşü; 404/401 → kapalı; gerisi ulaşılamadı. */
export const talepHatasiSinifla = (e: { status?: number; code?: string } | undefined): TalepHatasi => {
  if (!e) return 'ulasilamadi';
  if (e.status === 409) {
    if (e.code === 'ACCOUNT_REQUIRED') return 'hesapGerekli';
    if (e.code === 'CLAIM_DAY_CLOSED') return 'gunKapandi';
    if (e.code === 'NOT_PLAYED_TODAY') return 'oynanmadi';
    if (e.code === 'ALREADY_CLAIMED') return 'zatenAlindi';
  }
  if (e.status === 404 || e.status === 401) return 'kapali';
  return 'ulasilamadi';
};

type HamYanit = { data?: unknown; error?: { status?: number; message?: string; code?: string } };

const hal = async <T>(istek: () => Promise<HamYanit>, coz: (v: unknown) => T | undefined): Promise<IlerlemeHali<T>> => {
  let y: HamYanit;
  try {
    y = await istek();
  } catch {
    return { tur: 'offline' };
  }
  if (y.error) return y.error.status === 404 ? { tur: 'kapali' } : { tur: 'offline' };
  const veri = coz(y.data);
  return veri === undefined ? { tur: 'offline' } : { tur: 'hazir', veri };
};

const talep = async <T>(istek: () => Promise<HamYanit>, coz: (v: unknown) => T | undefined): Promise<TalepSonucu<T>> => {
  let y: HamYanit;
  try {
    y = await istek();
  } catch {
    return { tur: 'hata', hata: 'ulasilamadi' };
  }
  if (y.error) return { tur: 'hata', hata: talepHatasiSinifla(y.error) };
  const veri = coz(y.data);
  return veri === undefined ? { tur: 'hata', hata: 'ulasilamadi' } : { tur: 'tamam', veri };
};

export const seriOku = (): Promise<IlerlemeHali<SeriDurumu>> => hal(() => apiClient.get('/sk/streak'), seriDurumuCoz);

export const yolOku = (): Promise<IlerlemeHali<YolDurumu>> => hal(() => apiClient.get('/sk/path'), yolDurumuCoz);

/** `claimDay` sunucunun verdiği UTC günüdür (gün dönerse 409 CLAIM_DAY_CLOSED). */
export const seriTalepEt = (claimDay: string): Promise<TalepSonucu<SeriTalebi>> =>
  talep(() => apiClient.post('/sk/streak/claim', { claimDay }), seriTalebiCoz);

/** Rehberden deneme klavyesi (TRY 5 MIN). Cevap yalnız "oldu" için okunur. */
export const denemeTekrarla = (tier: string): Promise<TalepSonucu<true>> =>
  talep(() => apiClient.post('/sk/trial/replay', { tier }), v => (nesne(v) ? (true as const) : undefined));
