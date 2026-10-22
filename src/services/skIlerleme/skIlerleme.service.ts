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
 * 2. dilim (sk-rn-streak-2; iOS 67889f23; Server `sk-streak-gunler`, birlesim-6 791c3827), add-only:
 *   /sk/streak `days[28] {day, kept: true|false|null}` + `daysSince` → LAST 28 DAYS
 *   /sk/path   `all[]` (tam adım listesi) + `week[4] {done: true|false|null}` → THE FIRST WEEK
 * Alanlar OPSİYONEL: eski sunucu göndermez → yanıt yine okunur, blok çizilmez. Gönderilmiş
 * ama bozuk alan (yanlış tip) → yanıtın TAMAMI okunamadı (iOS Decodable gibi). `null` =
 * ölçülemedi (gün defteri o gün yoktu / sayacı bu sunucuda yok); `false`a çevrilmez.
 *
 * DÖRT HÂL (iOS `SKIlerlemeHali`): `soruluyor` (yolda) · `offline` (ağ/401/5xx/çözülemeyen
 * gövde) · `kapali` (404 — bayrak `SK_STREAK_ENABLED` / `SK_GUIDE_ENABLED` kapalı) ·
 * `hazir`. Veri yokken sayı yok. Yollar `apiClient.<m>('/sabit')` biçiminde: REST sözleşme
 * nöbeti (`src/services/__contract__`) onları kaynaktan okur.
 *
 * 3. dilim (Blok 268 · T4; Server `deneme.service.ts` `DenemeDurumu` @02904ccb), add-only:
 *   /sk/path `trial: DenemeDurumu | null` — sunucunun 30 dk denemesi (null = başlamadı ya da
 *   `SK_TRIAL_ENABLED` kapalı; alan yok = eski sunucu). Bozuk → yanıtın tamamı okunamadı.
 *
 * ⚠ OKUNAMADI ≠ BOŞ: zorunlu alan eksikse yanıtın TAMAMI okunamadı (`offline`); boş liste
 *   ya da sıfır seri UYDURULMAZ.
 */
import { apiClient } from '../apiClient';

export type SeriTasi = { day: number; cosmeticId: string; badgeId: string; reachedAt: string | null };
export type SeriSonraki = { day: number; cosmeticId: string; badgeId: string; daysLeft: number };
/** Server `gunler.rules.ts` `SON_GUN_SAYISI` — ızgara yalnız tam bu sayıda gün gelirse çizilir. */
export const GUN_SAYISI = 28;
/** Server `GunKaydi`: true = o UTC günü sayıldı · false = defter kapsıyordu, kayıt yok · null = ölçülemedi. */
export type GunKaydi = { day: string; kept: boolean | null };
/** Server `HaftaSatiri`: `done` null = bu sunucuda sayacı yok (Ranked). Başlık Accept-Language. */
export type HaftaSatiri = { day: number; id: string; title: string; done: boolean | null };
export type SeriDurumu = {
  currentStreak: number;
  todayCounted: boolean;
  goldToday: number;
  claimedToday: boolean;
  claimDay: string;
  milestones: SeriTasi[];
  next: SeriSonraki | null;
  /** LAST 28 DAYS — eskiden yeniye, sonuncusu `claimDay`. Eski sunucuda yok. */
  days?: GunKaydi[];
  /** Gün defterinin kapsamaya başladığı UTC gün; sunucu ölçemediyse null, eski sunucuda yok. */
  daysSince?: string | null;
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
export type DenemeKademesi = { tier: string; plus: number; atMs: number };
/** Server `SkKeyboardDTO` — deneme çipinin okuduğu alanlar zorunlu, gerisi olduğu gibi taşınır. */
export type DenemeKlavyesi = {
  id: string;
  tier: string;
  plus: number;
  name: string;
  serial: number;
  equipped: boolean;
  trialEndsAt: string | null;
  status: string;
  [alan: string]: unknown;
};
/** Server `DenemeDurumu` (deneme.service.ts:187-198). */
export type DenemeDurumu = {
  startedAt: string;
  endsAt: string;
  remainingMs: number;
  ending: boolean;
  ended: boolean;
  unlocked: DenemeKademesi[];
  next: DenemeKademesi | null;
  /** Hâlâ elde olan deneme klavyeleri (ilk 30 dk ya da replay), seri sırası. */
  keyboards: DenemeKlavyesi[];
  replay: { allowedToday: boolean; tier: string | null; tiers: string[] };
};
/** Sözleşme nöbeti (S): Server `DenemeDurumu` alanlarıyla birebir. */
export const DENEME_ALANLARI = [
  'startedAt', 'endsAt', 'remainingMs', 'ending', 'ended', 'unlocked', 'next', 'keyboards', 'replay',
] as const;
/** Okunan klavye alanları — hepsi Server `SkKeyboardDTO`da (S). */
export const DENEME_KLAVYE_ALANLARI = ['id', 'tier', 'plus', 'name', 'serial', 'equipped', 'trialEndsAt', 'status'] as const;

export type YolDurumu = {
  /** Pencere (D7): bitmemişlerden en çok üçü — üst çubuk çipi bunu okur. */
  steps: YolAdimi[];
  /** Tam liste (`all.length == progress.total`), `TRIAL_PATH` sırası. Eski sunucuda yok. */
  all?: YolAdimi[];
  progress: { done: number; total: number };
  /** THE FIRST WEEK — dört satır. Eski sunucuda yok. */
  week?: HaftaSatiri[];
  /** Sunucu denemesi (Blok 268). null = başlamadı / bayrak kapalı; alan yok = eski sunucu. */
  trial?: DenemeDurumu | null;
  serverNow: string;
};

export type IlerlemeHali<T> = { tur: 'soruluyor' } | { tur: 'offline' } | { tur: 'kapali' } | { tur: 'hazir'; veri: T };

/** Claim / replay düşüşleri (Server 409 kodları; iOS `SKSeriTalepHatasi`). */
export type TalepHatasi = 'hesapGerekli' | 'gunKapandi' | 'oynanmadi' | 'zatenAlindi' | 'kapali' | 'ulasilamadi';
export type TalepSonucu<T> = { tur: 'tamam'; veri: T } | { tur: 'hata'; hata: TalepHatasi };

const nesne = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const metin = (v: unknown): v is string => typeof v === 'string';
const mantik = (v: unknown): v is boolean => typeof v === 'boolean';
const metinYaDaNull = (v: unknown): v is string | null => v === null || metin(v);
const mantikYaDaNull = (v: unknown): v is boolean | null => v === null || mantik(v);

/** Opsiyonel alan: yoksa `yok` (eski sunucu), varsa çözülür; çözülemezse `bozuk` (yanıtın tamamı okunamadı). */
const BOZUK = Symbol('bozuk');
const opsiyonel = <T>(v: unknown, coz: (x: unknown) => T | undefined): T | undefined | typeof BOZUK => {
  if (v === undefined) return undefined;
  const c = coz(v);
  return c === undefined ? BOZUK : c;
};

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

const gunCoz = (v: unknown): GunKaydi | undefined =>
  nesne(v) && metin(v.day) && mantikYaDaNull(v.kept) ? { day: v.day, kept: v.kept } : undefined;

const haftaCoz = (v: unknown): HaftaSatiri | undefined =>
  nesne(v) && sayi(v.day) && metin(v.id) && metin(v.title) && mantikYaDaNull(v.done)
    ? { day: v.day, id: v.id, title: v.title, done: v.done }
    : undefined;

export const seriDurumuCoz = (v: unknown): SeriDurumu | undefined => {
  if (!nesne(v)) return undefined;
  const { currentStreak, todayCounted, goldToday, claimedToday, claimDay, serverNow } = v;
  if (!sayi(currentStreak) || !mantik(todayCounted) || !sayi(goldToday) || !mantik(claimedToday)) return undefined;
  if (!metin(claimDay) || !metin(serverNow)) return undefined;
  const milestones = dizi(v.milestones, tasCoz);
  const next = sonrakiCoz(v.next);
  if (!milestones || next === undefined) return undefined;
  const days = opsiyonel(v.days, x => dizi(x, gunCoz));
  const daysSince = opsiyonel(v.daysSince, x => (metinYaDaNull(x) ? { d: x } : undefined));
  if (days === BOZUK || daysSince === BOZUK) return undefined;
  const s: SeriDurumu = { currentStreak, todayCounted, goldToday, claimedToday, claimDay, milestones, next, serverNow };
  if (days) s.days = days;
  if (daysSince) s.daysSince = daysSince.d;
  return s;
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

const kademeCoz = (v: unknown): DenemeKademesi | undefined =>
  nesne(v) && metin(v.tier) && sayi(v.plus) && sayi(v.atMs) ? { tier: v.tier, plus: v.plus, atMs: v.atMs } : undefined;

const denemeKlavyesiCoz = (v: unknown): DenemeKlavyesi | undefined => {
  if (!nesne(v) || !metin(v.id) || !metin(v.tier) || !sayi(v.plus) || !metin(v.name)) return undefined;
  if (!sayi(v.serial) || !mantik(v.equipped) || !metinYaDaNull(v.trialEndsAt) || !metin(v.status)) return undefined;
  return { ...v } as DenemeKlavyesi;
};

/** `trial` nesnesi; herhangi bir alan bozuksa `undefined` (çağıran yanıtın tamamını okunamadı sayar). */
export const denemeCoz = (v: unknown): DenemeDurumu | undefined => {
  if (!nesne(v) || !metin(v.startedAt) || !metin(v.endsAt) || !sayi(v.remainingMs)) return undefined;
  if (!mantik(v.ending) || !mantik(v.ended) || !nesne(v.replay)) return undefined;
  const unlocked = dizi(v.unlocked, kademeCoz);
  const next = v.next === null ? null : kademeCoz(v.next);
  const keyboards = dizi(v.keyboards, denemeKlavyesiCoz);
  const { allowedToday, tier } = v.replay;
  const tiers = dizi(v.replay.tiers, x => (metin(x) ? x : undefined));
  if (!unlocked || next === undefined || !keyboards || !tiers || !mantik(allowedToday) || !metinYaDaNull(tier)) return undefined;
  return {
    startedAt: v.startedAt,
    endsAt: v.endsAt,
    remainingMs: v.remainingMs,
    ending: v.ending,
    ended: v.ended,
    unlocked,
    next,
    keyboards,
    replay: { allowedToday, tier, tiers },
  };
};

export const yolDurumuCoz = (v: unknown): YolDurumu | undefined => {
  if (!nesne(v) || !metin(v.serverNow) || !nesne(v.progress)) return undefined;
  const { done, total } = v.progress;
  if (!sayi(done) || !sayi(total)) return undefined;
  const steps = dizi(v.steps, adimCoz);
  const all = opsiyonel(v.all, x => dizi(x, adimCoz));
  const week = opsiyonel(v.week, x => dizi(x, haftaCoz));
  const trial = opsiyonel(v.trial, x => (x === null ? { d: null } : (d => (d ? { d } : undefined))(denemeCoz(x))));
  if (!steps || all === BOZUK || week === BOZUK || trial === BOZUK) return undefined;
  const y: YolDurumu = { steps, progress: { done, total }, serverNow: v.serverNow };
  if (all) y.all = all;
  if (week) y.week = week;
  if (trial) y.trial = trial.d;
  return y;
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
