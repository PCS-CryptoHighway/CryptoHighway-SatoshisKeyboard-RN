/**
 * DAILY QUESTS — sunucu uçları (kuyruk a8; iOS 9c31896f `QuestService.swift` aynası).
 *
 *   GET  /quests/home  → { data: { available, serverNow, dayKey?, quests?, rewardEligible? } }
 *   POST /quests/claim → { data: { claimed, alreadyClaimed?, reward?: { gold, items } } }   body { code }
 *
 * Görünürlük TAMAMEN sunucuda (`QUESTS_ENABLED` + tanım `active`); istemci
 * yalnız okur. Yollar `apiClient.<m>('/sabit')` biçiminde: REST sözleşme
 * nöbeti (`src/services/__contract__`) onları kaynaktan okur.
 *
 * ⚠ OKUNAMADI ≠ BOŞ: ağ/HTTP hatası, fırlayan istek ve sözleşmeye uymayan
 *   gövde `{ tur: 'hata' }` döner; boş liste ya da `available:false`
 *   UYDURULMAZ. iOS `Decodable` gibi: zorunlu alan eksikse yanıtın TAMAMI
 *   okunamadı sayılır (şerit sıfır iz kalır).
 */
import { apiClient } from '../apiClient';

export type QuestRewardItem = { itemCode: string; quantity: number; level?: number };

export type QuestEntry = {
  code: string;
  title: string;
  line?: string;
  metric: string;
  target: number;
  progress: number;
  completed: boolean;
  claimed: boolean;
  rewardGold: number;
  rewardItems: QuestRewardItem[];
};

export type QuestHome = {
  available: boolean;
  serverNow: string;
  dayKey?: string;
  quests?: QuestEntry[];
  /** KARAR 53 (d): `false` → bu hesap toplayamaz (bağlama yolu); `undefined` (eski sunucu) → açık. */
  rewardEligible?: boolean;
};

export type QuestClaim = {
  claimed: boolean;
  alreadyClaimed?: boolean;
  reward?: { gold: number; items: QuestRewardItem[] };
};

export type QuestHatasi = { durum?: number; kod?: string; mesaj: string };
export type QuestSonuc<T> = { tur: 'tamam'; veri: T } | { tur: 'hata'; hata: QuestHatasi };

const nesne = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const metin = (v: unknown): v is string => typeof v === 'string';
const mantik = (v: unknown): v is boolean => typeof v === 'boolean';
/** İsteğe bağlı alan: yok/null → `undefined`; tipi yanlışsa çözüm DÜŞER (`null` döner). */
const ops = <T>(v: unknown, tip: (x: unknown) => x is T): T | undefined | null =>
  v === undefined || v === null ? undefined : tip(v) ? v : null;

const odulKalemiCoz = (v: unknown): QuestRewardItem | undefined => {
  if (!nesne(v) || !metin(v.itemCode) || !sayi(v.quantity)) return undefined;
  const level = ops(v.level, sayi);
  if (level === null) return undefined;
  return level === undefined ? { itemCode: v.itemCode, quantity: v.quantity } : { itemCode: v.itemCode, quantity: v.quantity, level };
};

const kalemlerCoz = (v: unknown): QuestRewardItem[] | undefined => {
  if (!Array.isArray(v)) return undefined;
  const out: QuestRewardItem[] = [];
  for (const x of v) {
    const k = odulKalemiCoz(x);
    if (!k) return undefined;
    out.push(k);
  }
  return out;
};

export const questEntryCoz = (v: unknown): QuestEntry | undefined => {
  if (!nesne(v)) return undefined;
  const { code, title, metric, target, progress, completed, claimed, rewardGold } = v;
  if (!metin(code) || !metin(title) || !metin(metric)) return undefined;
  if (!sayi(target) || !sayi(progress) || !sayi(rewardGold)) return undefined;
  if (!mantik(completed) || !mantik(claimed)) return undefined;
  const line = ops(v.line, metin);
  const rewardItems = kalemlerCoz(v.rewardItems);
  if (line === null || !rewardItems) return undefined;
  const e: QuestEntry = { code, title, metric, target, progress, completed, claimed, rewardGold, rewardItems };
  if (line !== undefined) e.line = line;
  return e;
};

export const questHomeCoz = (v: unknown): QuestHome | undefined => {
  if (!nesne(v) || !mantik(v.available) || !metin(v.serverNow)) return undefined;
  const dayKey = ops(v.dayKey, metin);
  const rewardEligible = ops(v.rewardEligible, mantik);
  if (dayKey === null || rewardEligible === null) return undefined;
  const home: QuestHome = { available: v.available, serverNow: v.serverNow };
  if (dayKey !== undefined) home.dayKey = dayKey;
  if (rewardEligible !== undefined) home.rewardEligible = rewardEligible;
  if (v.quests !== undefined && v.quests !== null) {
    if (!Array.isArray(v.quests)) return undefined;
    const quests: QuestEntry[] = [];
    for (const q of v.quests) {
      const e = questEntryCoz(q);
      if (!e) return undefined;
      quests.push(e);
    }
    home.quests = quests;
  }
  return home;
};

export const questClaimCoz = (v: unknown): QuestClaim | undefined => {
  if (!nesne(v) || !mantik(v.claimed)) return undefined;
  const alreadyClaimed = ops(v.alreadyClaimed, mantik);
  if (alreadyClaimed === null) return undefined;
  const c: QuestClaim = { claimed: v.claimed };
  if (alreadyClaimed !== undefined) c.alreadyClaimed = alreadyClaimed;
  if (v.reward !== undefined && v.reward !== null) {
    const r = v.reward;
    const items = nesne(r) ? kalemlerCoz(r.items) : undefined;
    if (!nesne(r) || !sayi(r.gold) || !items) return undefined;
    c.reward = { gold: r.gold, items };
  }
  return c;
};

type HamYanit = { data?: unknown; error?: { status?: number; message?: string; code?: string } };

const al = async <T>(istek: () => Promise<HamYanit>, coz: (v: unknown) => T | undefined): Promise<QuestSonuc<T>> => {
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

/** iOS `QuestService.getHome`. */
export const questHomeOku = (): Promise<QuestSonuc<QuestHome>> => al(() => apiClient.get('/quests/home'), questHomeCoz);

/** iOS `QuestService.claim` — eşiği ve idempotentliği SUNUCU doğrular. */
export const questTopla = (code: string): Promise<QuestSonuc<QuestClaim>> =>
  al(() => apiClient.post('/quests/claim', { code }), questClaimCoz);
