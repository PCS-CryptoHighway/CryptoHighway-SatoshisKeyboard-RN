/**
 * Highway Pass'in SAF kararları (A-19) — iOS `HighwayPassView` içindeki
 * mantığın görünümden ayrılmış hâli; jest ölçer, ekran yalnız çizer.
 *
 * Kaynak satırlar (iOS `origin/sk` `View/Main/HighwayPassView.swift`):
 *   içerik kapısı (47–49) · premium CTA (88) · düğüm durumu (603–608) ·
 *   kavşak (`InterchangeCore.isInterchange`, step 5) · XP çubuğu (170–197) ·
 *   HXP kaynakları (721–747) · sıradaki kilometre taşı (845–850).
 */
import { bicimle, kesin } from './bicim';
import { sezonDili } from './dil';
import type { SezonBilgisi, SezonEvi, SezonIlerlemesi, SezonKademesi, SezonKotasi } from './tipler';

/** Ekran içeriği çizilebilir mi — iOS: available + season(maxTier>0) + progress + tiers. */
export const sezonIcerigi = (
  ev: SezonEvi | undefined,
): { season: SezonBilgisi; progress: SezonIlerlemesi; tiers: SezonKademesi[] } | null => {
  if (!ev?.available || !ev.season || ev.season.maxTier <= 0 || !ev.progress || !ev.tiers) return null;
  return { season: ev.season, progress: ev.progress, tiers: ev.tiers };
};

/** CTA yalnız SATILABİLİRSE (`premiumPurchasable === true`) ve şerit sende değilse. */
export const premiumCtaGorunur = (season: SezonBilgisi, progress: SezonIlerlemesi) =>
  season.premiumPurchasable === true && !progress.premium;

/**
 * Misafir uyarısı yalnız AÇIK `false`ta — `undefined` (eski sunucu) uygun sayılır.
 * KARAR 53: bir düğüm bağlama bekliyorsa (`linkRequired`, PREMIUM dahil) da görünür.
 */
export const misafirUyarisi = (ev: SezonEvi | undefined) =>
  ev?.rewardEligible === false || (ev?.tiers ?? []).some(k => k.linkRequired === true);

/** Gerçekten toplanabilir düğüm — KARAR 53 (d): reddedilecek "Topla" çizilmez. */
export const toplanabilirMi = (k: SezonKademesi) => k.claimable && k.linkRequired !== true;

export type DugumDurumu = 'claimable' | 'claimed' | 'linkRequired' | 'premiumLocked' | 'locked';

export const dugumDurumu = (k: SezonKademesi, premiumSahip: boolean): DugumDurumu => {
  if (k.claimed) return 'claimed';
  if (k.claimable && k.linkRequired === true) return 'linkRequired';
  if (k.claimable) return 'claimable';
  if (k.track === 'PREMIUM' && !premiumSahip) return 'premiumLocked';
  return 'locked';
};

/** iOS düğüm soluklaştırması (`nodeLabel` dim). */
export const DUGUM_SAYDAMLIGI: Record<DugumDurumu, number> = {
  claimable: 1,
  claimed: 0.55,
  linkRequired: 0.5,
  premiumLocked: 0.5,
  locked: 0.35,
};

/** `InterchangeCore.step` — kavşak adımı TEK yerde. */
export const KAVSAK_ADIMI = 5;
export const kavsakMi = (tier: number) => tier > 0 && tier % KAVSAK_ADIMI === 0;

/** Tier → (FREE, PREMIUM) — iOS `Dictionary(grouping:)` + `first { track == … }`. */
export const sutunlar = (tiers: SezonKademesi[], maxTier: number) => {
  const harita = new Map<number, { free?: SezonKademesi; premium?: SezonKademesi }>();
  for (const k of tiers) {
    const s = harita.get(k.tier) ?? {};
    if (k.track === 'FREE' && !s.free) s.free = k;
    if (k.track === 'PREMIUM' && !s.premium) s.premium = k;
    harita.set(k.tier, s);
  }
  return Array.from({ length: Math.max(0, maxTier) }, (_, i) => ({ tier: i + 1, ...(harita.get(i + 1) ?? {}) }));
};

/** XP çubuğu: oran + sağ metin ("390 / 1,000 HXP" · "MAX"); ZERO LAW soldaki etikette. */
export const xpCubugu = (season: SezonBilgisi, p: SezonIlerlemesi, henuz: string) => {
  const zirve = p.tier >= season.maxTier || p.xpForNextTier <= 0;
  const oran = zirve ? 1 : Math.min(1, p.xpIntoTier / Math.max(1, p.xpForNextTier));
  const sag = zirve ? 'MAX' : `${p.xpIntoTier > 0 ? kesin(p.xpIntoTier, sezonDili()) : henuz} / ${kesin(p.xpForNextTier, sezonDili())} HXP`;
  return { zirve, oran, sag };
};

/** HXP metriği → (ikon, dil anahtarı, varsayılan). Bilinmeyen metrik ÇİZİLMEZ. */
export const HXP_GORUNUMU: Record<string, { ikon: string; anahtar: string; varsayilan: string }> = {
  LOGIN: { ikon: 'sunrise.fill', anahtar: 'highway.earn.login', varsayilan: 'Daily login' },
  OMEGATSU_COMPLETE: { ikon: 'bolt.fill', anahtar: 'highway.earn.omegatsu', varsayilan: 'Omegatsu complete' },
  LFA_DROP: { ikon: 'gift.fill', anahtar: 'highway.earn.drop', varsayilan: 'LFA drop' },
  TRADE_COMPLETE: { ikon: 'arrow.left.arrow.right', anahtar: 'highway.earn.trade', varsayilan: 'Market trade' },
  FIGHTARENA_BOUT: { ikon: 'figure.martial.arts', anahtar: 'highway.earn.arena', varsayilan: 'Arena bout' },
};

/**
 * Kart satırları — sunucunun `dailyQuota`sından; istemci HESAPLAMAZ, OKUR.
 * Arena satırı `FIGHTARENA_ENABLED` karanlıkken gizli (karanlık özelliğe kota vaadi yok).
 */
export const hxpKaynaklari = (kota: SezonKotasi[] | undefined, arenaAcik: boolean) =>
  (kota ?? []).flatMap(k => {
    const g = HXP_GORUNUMU[k.metric];
    if (!g || (k.metric === 'FIGHTARENA_BOUT' && !arenaAcik)) return [];
    return [{ ...g, kota: k, dolu: k.remaining <= 0 }];
  });

/**
 * Sıradaki kilometre taşı — ilk alınmamış ve şeridi AÇIK kademe (sunucu sırası
 * tier asc + track asc). Gösterecek ödül yoksa `null` (bölüm çizilmez).
 */
export const siradakiTas = (season: SezonBilgisi, p: SezonIlerlemesi, tiers: SezonKademesi[]) => {
  const tas = tiers.find(k => !k.claimed && (k.track === 'FREE' || p.premium));
  if (!tas || !(tas.items.length > 0 || tas.deltaGold > 0 || tas.label !== undefined)) return null;
  return { tas, kalan: Math.max(0, tas.tier * season.xpPerTier - p.xp) };
};

/** Otobanın başlangıç konumu: oyuncunun kademesi ortada (tier ≤ 1 ⇒ başta kalır). */
export const otobanKaydirmasi = (tier: number, sutunGenisligi: number, gorunurGenislik: number) =>
  tier > 1 ? Math.max(0, (tier - 1) * sutunGenisligi - (gorunurGenislik - sutunGenisligi) / 2) : 0;

/** `highway.archive.waiting.*` — tekil/çoğul iki ayrı anahtar (stringsdict yok). */
export const arsivBekleyen = (n: number, tekil: string, cogul: string) => (n === 1 ? tekil : bicimle(cogul, n));
