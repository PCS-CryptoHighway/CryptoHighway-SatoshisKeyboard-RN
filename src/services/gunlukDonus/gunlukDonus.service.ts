/**
 * DAILY RETURN — sunucu uçları (Blok 100; iOS 4189979e `DailyReturnService.swift` aynası).
 *
 *   GET  /daily-return/home  → { data: { available, serverNow, today?, streak?, track? } }
 *   POST /daily-return/claim → { data: DailyClaimResultDto }   (GÖVDESİZ: sunucu istemciden
 *                                tarih/tz almaz; gün sınırı yalnız sunucu UTC)
 *
 * Sunucu hesaplar, istemci çizer: slot durumları, gün sınırı, toplanabilirlik.
 * Bayrak kapalıyken sunucu `available:false` döner; istemcide İKİNCİ bayrak kapısı
 * yok (tek otorite sunucu). Hatalar: 401 · 403 `NOT_AVAILABLE` (bayrak kapalı) ·
 * 403 `ACCOUNT_LINK_REQUIRED` (KARAR 53 ödül kapısı) · 500. Aynı gün ikinci toplama
 * 200 `alreadyClaimed:true`. Yollar `apiClient.<m>('/sabit')`: REST sözleşme nöbeti
 * (`src/services/__contract__`) onları kaynaktan okur.
 *
 * ⚠ OKUNAMADI ≠ BOŞ: ağ/HTTP hatası ve sözleşmeye uymayan gövde `{ tur: 'hata' }`
 *   döner; `available:false` UYDURULMAZ. iOS `Decodable` gibi: zorunlu alan eksikse
 *   ya da tipi yanlışsa yanıtın TAMAMI okunamadı sayılır.
 */
import { apiClient } from '../apiClient';

export type GunlukDonusKalemi = {
  itemCode: string;
  quantity: number;
  level: number;
};

export type GunlukDonusTrackGirdisi = {
  day: number;
  gold: number;
  items: GunlukDonusKalemi[];
  milestone: boolean;
  /** 'claimed' | 'next' | 'upcoming' — sunucu hesaplar. */
  state: string;
};

export type GunlukDonusBugun = {
  dateKey: string;
  cycleDay: number;
  claimable: boolean;
  claimed: boolean;
  nextClaimAt?: string;
  /** KARAR 53 (d): `false` → bu hesap toplayamaz (bağlama yolu); yok (eski sunucu) → açık. */
  rewardEligible?: boolean;
};

export type GunlukDonusSeri = {
  current: number;
  longest: number;
};

export type GunlukDonusEv = {
  available: boolean;
  serverNow: string;
  today?: GunlukDonusBugun;
  streak?: GunlukDonusSeri;
  track?: GunlukDonusTrackGirdisi[];
};

export type GunlukDonusOdul = {
  gold: number;
  items: GunlukDonusKalemi[];
};

export type GunlukDonusTahsil = {
  claimed: boolean;
  alreadyClaimed: boolean;
  day: number;
  milestone: boolean;
  reward: GunlukDonusOdul;
  streak: GunlukDonusSeri;
  nextCycleDay: number;
  nextClaimAt: string;
  serverNow: string;
};

/** iOS `DailyReturnToday.toplanabilir` — sunucunun KABUL EDECEĞİ toplama. */
export const donusToplanabilir = (b: GunlukDonusBugun | undefined): boolean =>
  b?.claimable === true && b.rewardEligible !== false;

/** iOS `DailyReturnToday.baglamaGerekli` — bugün alınmadı ama bu hesap toplayamaz. */
export const donusBaglamaGerekli = (b: GunlukDonusBugun | undefined): boolean =>
  b?.claimable === true && b.rewardEligible === false;

export type GunlukDonusHatasi = { durum?: number; kod?: string; mesaj: string };
export type GunlukDonusSonuc<T> = { tur: 'tamam'; veri: T } | { tur: 'hata'; hata: GunlukDonusHatasi };

const nesne = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const metin = (v: unknown): v is string => typeof v === 'string';
const mantik = (v: unknown): v is boolean => typeof v === 'boolean';
/** İsteğe bağlı alan: yok/null → `undefined`; tipi yanlışsa çözüm DÜŞER (`null` döner). */
const ops = <T>(v: unknown, tip: (x: unknown) => x is T): T | undefined | null =>
  v === undefined || v === null ? undefined : tip(v) ? v : null;

const kalemCoz = (v: unknown): GunlukDonusKalemi | undefined =>
  nesne(v) && metin(v.itemCode) && sayi(v.quantity) && sayi(v.level)
    ? { itemCode: v.itemCode, quantity: v.quantity, level: v.level }
    : undefined;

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

const trackCoz = (v: unknown): GunlukDonusTrackGirdisi | undefined => {
  if (!nesne(v) || !sayi(v.day) || !sayi(v.gold) || !mantik(v.milestone) || !metin(v.state)) return undefined;
  const items = dizi(v.items, kalemCoz);
  return items ? { day: v.day, gold: v.gold, items, milestone: v.milestone, state: v.state } : undefined;
};

const seriCoz = (v: unknown): GunlukDonusSeri | undefined =>
  nesne(v) && sayi(v.current) && sayi(v.longest) ? { current: v.current, longest: v.longest } : undefined;

const bugunCoz = (v: unknown): GunlukDonusBugun | undefined => {
  if (!nesne(v) || !metin(v.dateKey) || !sayi(v.cycleDay) || !mantik(v.claimable) || !mantik(v.claimed)) return undefined;
  const nextClaimAt = ops(v.nextClaimAt, metin);
  const rewardEligible = ops(v.rewardEligible, mantik);
  if (nextClaimAt === null || rewardEligible === null) return undefined;
  const b: GunlukDonusBugun = { dateKey: v.dateKey, cycleDay: v.cycleDay, claimable: v.claimable, claimed: v.claimed };
  if (nextClaimAt !== undefined) b.nextClaimAt = nextClaimAt;
  if (rewardEligible !== undefined) b.rewardEligible = rewardEligible;
  return b;
};

/** İsteğe bağlı iç yapı: yok/null → `undefined`; varsa ve çözülmüyorsa `null` (yanıt düşer). */
const opsYapi = <T>(v: unknown, coz: (x: unknown) => T | undefined): T | undefined | null =>
  v === undefined || v === null ? undefined : coz(v) ?? null;

export const gunlukDonusEvCoz = (v: unknown): GunlukDonusEv | undefined => {
  if (!nesne(v) || !mantik(v.available) || !metin(v.serverNow)) return undefined;
  const today = opsYapi(v.today, bugunCoz);
  const streak = opsYapi(v.streak, seriCoz);
  const track = opsYapi(v.track, x => dizi(x, trackCoz));
  if (today === null || streak === null || track === null) return undefined;
  const ev: GunlukDonusEv = { available: v.available, serverNow: v.serverNow };
  if (today) ev.today = today;
  if (streak) ev.streak = streak;
  if (track) ev.track = track;
  return ev;
};

export const gunlukDonusTahsilCoz = (v: unknown): GunlukDonusTahsil | undefined => {
  if (!nesne(v)) return undefined;
  const { claimed, alreadyClaimed, day, milestone, nextCycleDay, nextClaimAt, serverNow } = v;
  if (!mantik(claimed) || !mantik(alreadyClaimed) || !mantik(milestone)) return undefined;
  if (!sayi(day) || !sayi(nextCycleDay) || !metin(nextClaimAt) || !metin(serverNow)) return undefined;
  const streak = seriCoz(v.streak);
  const r = v.reward;
  const items = nesne(r) ? dizi(r.items, kalemCoz) : undefined;
  if (!streak || !nesne(r) || !sayi(r.gold) || !items) return undefined;
  return { claimed, alreadyClaimed, day, milestone, reward: { gold: r.gold, items }, streak, nextCycleDay, nextClaimAt, serverNow };
};

type HamYanit = { data?: unknown; error?: { status?: number; message?: string; code?: string } };

const al = async <T>(istek: () => Promise<HamYanit>, coz: (v: unknown) => T | undefined): Promise<GunlukDonusSonuc<T>> => {
  let yanit: HamYanit;
  try {
    yanit = await istek();
  } catch (e) {
    return { tur: 'hata', hata: { mesaj: String(e) } };
  }
  if (yanit.error) {
    return { tur: 'hata', hata: { durum: yanit.error.status, kod: yanit.error.code, mesaj: yanit.error.message ?? '' } };
  }
  const veri = coz(yanit.data);
  return veri === undefined ? { tur: 'hata', hata: { mesaj: 'decode' } } : { tur: 'tamam', veri };
};

/** iOS `DailyReturnService.getHome`. */
export const gunlukDonusEvOku = (): Promise<GunlukDonusSonuc<GunlukDonusEv>> =>
  al(() => apiClient.get('/daily-return/home'), gunlukDonusEvCoz);

/** iOS `DailyReturnService.claim` — gövdesiz; idempotentliği ve kapıyı SUNUCU doğrular. */
export const gunlukDonusTopla = (): Promise<GunlukDonusSonuc<GunlukDonusTahsil>> =>
  al(() => apiClient.post('/daily-return/claim'), gunlukDonusTahsilCoz);
