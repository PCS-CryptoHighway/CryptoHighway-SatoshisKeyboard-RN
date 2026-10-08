/**
 * DAILY RETURN (b) — sahnenin SAF kuralları (Blok 115; iOS ebcd7751).
 *
 * Arayüzsüz ve durumsuz: sayılar iOS'tan birebir, metin yalnız üretici tablosundan
 * (`dT`/`dTf`). Kaynaklar:
 *   · patlama   ← `DailyReturnSceneHost.burstIntensity` + `DailyReturnGoldBurst`
 *   · taç       ← `DailyReturnViewModel.apply(claimResult:)` (pendingCrown)
 *   · seri      ← `streakSection` (Z-11 parkur satırı)
 *   · altbilgi  ← `returnMemoryLine` · `orderObligation`
 *   · dürtme    ← `HighwayPassProximityNudge.resolve()` + `closingText`
 *   · otomatik  ← `DailyReturnSceneHost.tryAutoPresent` (sunucu koşulları)
 *
 * Kuşanılan doktrin RN'de YOK (iOS `identityAmbienceLine`; emsal `sezon/depo.ts`):
 * her `wornSet` dalı iOS'un `nil` dalıdır — başlık "plain", defter "chain/plain",
 * doktrin satırı yok, dürtme aksanı amber.
 */
import { dT, dTf } from './dil';
import { isoCoz } from '../ilerleme/kurallar';
import { DOKTRIN_ADI, doktrin } from '../lonca/kimlik';
import type { GunlukDonusEv } from '../../../services/gunlukDonus/gunlukDonus.service';
import type { SezonEvi, SezonKademesi } from '../sezon/tipler';
import type { OrderStandings } from '../lonca/servis/tipler';

// ── Altın patlaması ──────────────────────────────────────────────────────

/** iOS `DailyReturnGoldBurst.duration` (1.4 sn). */
export const PATLAMA_MS = 1400;
/** iOS `burstIntensity`: 1 normal · 2 paragon (7/14) · 3 ancient (21) · 4 primal (28). */
export const patlamaSiddeti = (gun: number): number =>
  gun === 28 ? 4 : gun === 21 ? 3 : gun === 7 || gun === 14 ? 2 : 1;
/** iOS `let count = 24 + intensity * 14`. */
export const parcacikSayisi = (siddet: number): number => 24 + siddet * 14;

// ── Taç (sahne kapanışında, tek) ─────────────────────────────────────────

/** iOS: NADİR ardışık-dönüş milestone'ları (haftalık 7/14/21 taç ALMAZ). */
export const TAC_SERILERI = [30, 60, 100, 200, 365] as const;
export const TACLANAN_SERI_ANAHTARI = 'dailyReturnCrownedStreak';

export type GunlukTac = { baslik: string; alt: string; rank: number; seriKoruma?: number };

/**
 * iOS `pendingCrown` kararı — seri (streak > döngü önceliği) ya da 28 günlük döngü
 * apeksi. `taclanan` = en yüksek taçlanmış seri (`dailyReturnCrownedStreak`).
 */
export const tacKarari = (s: number, taclanan: number, gun: number, milestone: boolean): GunlukTac | undefined => {
  if ((TAC_SERILERI as readonly number[]).includes(s) && s > taclanan) {
    return { baslik: dT('daily.ms.vigil.title'), alt: dTf('daily.ms.vigil.sub', s), rank: s >= 365 ? 3 : s >= 100 ? 2 : 1, seriKoruma: s };
  }
  if (gun === 28 && milestone) {
    return { baslik: dT('daily.ms.circle.title'), alt: dT('daily.ms.circle.sub'), rank: 0 };
  }
  return undefined;
};

// ── Seri bölümü + altbilgi ───────────────────────────────────────────────

/** Z-11 — yalnız gerçekten sıfırlanan oyuncuya (cur 0, best > 0), sayılar sunucudan. */
export const parkurSatiri = (cur: number, best: number, gun: number | undefined, toplam: number | undefined): string | undefined =>
  cur === 0 && best > 0 && gun !== undefined && toplam !== undefined && toplam > 0
    ? dTf('daily.return.trackKept', gun, toplam)
    : undefined;

/**
 * iOS `returnMemoryLine` (kuşanma yok dalı) — n < 2 → jenerik dönüş yarını; seri
 * kırıldıysa kırılmayı da cevaplar.
 */
export const donusHafizasi = (n: number, cur: number, best: number): string => {
  if (n < 2) return dT('daily.return.memory.chain');
  const temel = dTf('daily.return.memory.plain', n);
  return cur === 0 && best > 0 ? `${temel} ${dT('daily.return.memory.breakKept')}` : temel;
};

/**
 * iOS `orderObligation` — Order'ın Convergence sırası SUNUCU SIRALI `orders`
 * dizisinin indeksinden (me.rank DEĞİL). Veri yoksa `undefined` → satır gizli.
 */
export const orderYukumlulugu = (s: OrderStandings | undefined): { metin: string; order: string } | undefined => {
  if (!s?.available || !s.me || !s.orders) return undefined;
  const me = s.me;
  const idx = s.orders.findIndex(o => o.order === me.order);
  if (idx < 0) return undefined;
  const d = doktrin(me.order);
  const ad = d ? DOKTRIN_ADI[d] : 'ORDER';
  const sira = idx + 1;
  return { metin: sira === 1 ? dTf('daily.order.lead', ad) : dTf('daily.order.rank', ad, sira), order: me.order };
};

// ── Highway Pass dürtmesi ────────────────────────────────────────────────

export type PassDurtmesiModeli = { ikon: string; satir: string; alt: string };

/** iOS `closingText` — endsAt ≤ 48 sa ve > 0 iken kalan süre metni; değilse yok. */
export const kapanisMetni = (endsAt: string, simdi: number = Date.now()): string | undefined => {
  const son = isoCoz(endsAt);
  if (!son) return undefined;
  const sn = (son.getTime() - simdi) / 1000;
  if (!(sn > 0 && sn <= 48 * 3600)) return undefined;
  if (sn < 3600) return dT('daily.closing.hour');
  if (sn < 86400) return dTf('daily.closing.hours', Math.trunc(sn / 3600));
  return dTf('daily.closing.days', Math.ceil(sn / 86400));
};

/** iOS `premiumRewardName` — bir üst tier'daki sahip olunmayan PREMIUM ödülün kısa adı. */
export const premiumOdulAdi = (tiers: SezonKademesi[] | undefined, tier: number): string | undefined => {
  const t = tiers?.find(k => k.tier === tier && k.track === 'PREMIUM');
  if (!t || t.claimed) return undefined;
  if (t.deltaGold > 0) return `+${t.deltaGold} Gold`;
  if (t.label) return t.label;
  return undefined;
};

/**
 * iOS `HighwayPassProximityNudge.resolve()` — üç dal: sezon kapanıyor · premium
 * yakınlık (yalnız SATILIYORSA) · tier momentum. Karanlık/veri yok → `undefined`.
 */
export const passDurtmesi = (ev: SezonEvi | undefined, simdi: number = Date.now()): PassDurtmesiModeli | undefined => {
  const season = ev?.season;
  const p = ev?.progress;
  if (!ev?.available || !season || season.maxTier <= 0 || !p) return undefined;
  const kapanis = kapanisMetni(season.endsAt, simdi);
  if (kapanis) return { ikon: 'hourglass', satir: dTf('daily.nudge.closing', kapanis, p.tier), alt: dT('daily.nudge.closing.sub') };
  // i18n:[K] — "HIGHWAY PASS" ÜRÜN ADI (sezon pass SKU'su), iOS'ta da çevrilmez.
  if (season.premiumPurchasable === true && !p.premium) {
    const odul = premiumOdulAdi(ev.tiers, p.tier + 1);
    if (odul) return { ikon: 'lock.open.fill', satir: dTf('daily.nudge.proximity', odul), alt: 'HIGHWAY PASS' };
  }
  if (p.tier >= season.maxTier || p.xpForNextTier <= 0) {
    return { ikon: 'flag.checkered', satir: dTf('daily.nudge.top', p.tier), alt: 'HIGHWAY PASS' };
  }
  const kalan = Math.max(0, p.xpForNextTier - p.xpIntoTier);
  return { ikon: 'chevron.up.circle.fill', satir: dTf('daily.nudge.momentum', p.tier, kalan, p.tier + 1), alt: 'HIGHWAY PASS' };
};

// ── Otomatik açılış (sunucu koşulları) ───────────────────────────────────

/** iOS `@AppStorage("dailyReturnAutoShownDay")` — SUNUCU dateKey'i yazılır (yalnız UX, yetki değil). */
export const OTOMATIK_GOSTERIM_ANAHTARI = 'dailyReturnAutoShownDay';

/**
 * iOS `tryAutoPresent` ilk guard'ı — kalıcı koşullar. Tutarsa gösterilecek `dateKey`,
 * tutmazsa `undefined` (yeniden deneme KURULMAZ). KARAR 53 (d): toplanamayacak gün
 * oyunu otomatik bölmez.
 */
export const otomatikAcilabilir = (home: GunlukDonusEv | undefined, gosterilen: string, sahneAcik: boolean): string | undefined =>
  home?.available === true &&
  home.today?.claimable === true &&
  home.today.rewardEligible !== false &&
  home.today.dateKey !== gosterilen &&
  !sahneAcik
    ? home.today.dateKey
    : undefined;
