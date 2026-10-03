/**
 * Sezon · Etkinlik · VIP — sunucu sözleşmesinin RN tipleri + çözümleyicileri (A-19).
 *
 * Kaynak (SALT OKUNDU):
 *   Server `origin/sk` › `features/season/season.service.ts` (`SeasonHome`,
 *   `SeasonClaimResult`), `features/events/events.service.ts` (`EventCalendar`,
 *   `getEventDetail`, `getEventLeaderboard`), `features/vip/vip.service.ts`
 *   (`VipStatus`, `VipTierRow`).
 *   iOS `origin/sk` › `SeasonService.swift` · `EventsService.swift` ·
 *   `VipService.swift` (Decodable DTO'lar — hangi alanın ZORUNLU, hangisinin
 *   opsiyonel olduğu oradan).
 *
 * Çözümleme iOS `Decodable` kadar katıdır: zorunlu alan yoksa ya da tipi
 * yanlışsa cevap REDDEDİLİR (iOS'ta yayıncı hata ile biter, ekran veri
 * uydurmaz). Opsiyonel alan yoksa `undefined` kalır — "eski sunucu" yolu
 * kırılmaz, ama yokluk sıfıra da çevrilmez.
 */

export class CozumHatasi extends Error {
  constructor(yol: string) {
    super(`çözümlenemedi: ${yol}`);
    this.name = 'CozumHatasi';
  }
}

type Ham = Record<string, unknown>;

const nesne = (v: unknown, yol: string): Ham => {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new CozumHatasi(yol);
  return v as Ham;
};
const dizi = (v: unknown, yol: string): unknown[] => {
  if (!Array.isArray(v)) throw new CozumHatasi(yol);
  return v;
};
const sayi = (v: unknown, yol: string): number => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new CozumHatasi(yol);
  return v;
};
const dize = (v: unknown, yol: string): string => {
  if (typeof v !== 'string') throw new CozumHatasi(yol);
  return v;
};
const mantik = (v: unknown, yol: string): boolean => {
  if (typeof v !== 'boolean') throw new CozumHatasi(yol);
  return v;
};
/** Opsiyonel: `undefined`/`null` → `undefined`; varsa tipi doğrulanır. */
const ops = <T>(v: unknown, f: (x: unknown, y: string) => T, yol: string): T | undefined =>
  v === undefined || v === null ? undefined : f(v, yol);

// ═══ SEZON (Highway Pass) ═══════════════════════════════════════════════

export type SezonOdulu = { itemCode: string; quantity: number; level?: number };

export type SezonBilgisi = {
  code: string;
  title: string;
  endsAt: string;
  maxTier: number;
  xpPerTier: number;
  /** Premium şerit VAR mı (kilitli kademe çizimi). */
  hasPremium: boolean;
  /** Premium şerit ŞU AN satılıyor mu — `undefined` (eski sunucu) ⇒ CTA çizilmez. */
  premiumPurchasable?: boolean;
  /** Sezon bitti, arşiv modu. */
  archived?: boolean;
};

export type SezonArsivi = { id: string; code: string; title: string; endsAt: string; claimableCount: number };

export type SezonIlerlemesi = {
  xp: number;
  tier: number;
  premium: boolean;
  xpIntoTier: number;
  xpForNextTier: number;
};

export type SezonKademesi = {
  tier: number;
  /** `FREE` | `PREMIUM` */
  track: string;
  deltaGold: number;
  items: SezonOdulu[];
  label?: string;
  claimed: boolean;
  claimable: boolean;
  /**
   * KARAR 53 (d), Server f772947a: kazanılmış, alınmamış ama bu hesapta kapısı
   * kapalı (FREE: Apple/Google bağlaması yok · PREMIUM: kalıcı hesap yok).
   * `claimable` yine `true` gelebilir; toplama 403 alır → "Topla" çizilmez,
   * bağlama yolu çizilir. `undefined` (eski sunucu) ⇒ kapı açık sayılır.
   */
  linkRequired?: boolean;
};

/** Sunucu `XP_CONFIG` kotası — `xp` FİİLEN ÖDENEN değer (2× dahil). */
export type SezonKotasi = { metric: string; xp: number; dailyCap: number; used: number; remaining: number };

export type SezonEvi = {
  available: boolean;
  season?: SezonBilgisi;
  progress?: SezonIlerlemesi;
  tiers?: SezonKademesi[];
  pendingArchives?: SezonArsivi[];
  /** `false` ⇒ ödül toplanamaz (misafir); `undefined` ⇒ uygun sayılır (iOS). */
  rewardEligible?: boolean;
  /** PREMIUM şerit toplanabilir mi (Server KARAR 53: kalıcı hesap yeter). */
  premiumRewardEligible?: boolean;
  dailyQuota?: SezonKotasi[];
  doubleYield?: boolean;
};

export type SezonToplamaSonucu = {
  claimed: boolean;
  alreadyClaimed?: boolean;
  tier?: number;
  track?: string;
  reward?: { deltaGold: number; items: SezonOdulu[] };
};

export const kademeKimligi = (k: Pick<SezonKademesi, 'tier' | 'track'>) => `${k.tier}:${k.track}`;

const odul = (v: unknown, y: string): SezonOdulu => {
  const o = nesne(v, y);
  return {
    itemCode: dize(o.itemCode, `${y}.itemCode`),
    quantity: sayi(o.quantity, `${y}.quantity`),
    level: ops(o.level, sayi, `${y}.level`),
  };
};

export const sezonEviCoz = (v: unknown): SezonEvi => {
  const o = nesne(v, 'home');
  const season = ops(
    o.season,
    (s, y) => {
      const x = nesne(s, y);
      return {
        code: dize(x.code, `${y}.code`),
        title: dize(x.title, `${y}.title`),
        endsAt: dize(x.endsAt, `${y}.endsAt`),
        maxTier: sayi(x.maxTier, `${y}.maxTier`),
        xpPerTier: sayi(x.xpPerTier, `${y}.xpPerTier`),
        hasPremium: mantik(x.hasPremium, `${y}.hasPremium`),
        premiumPurchasable: ops(x.premiumPurchasable, mantik, `${y}.premiumPurchasable`),
        archived: ops(x.archived, mantik, `${y}.archived`),
      };
    },
    'home.season',
  );
  const progress = ops(
    o.progress,
    (p, y) => {
      const x = nesne(p, y);
      return {
        xp: sayi(x.xp, `${y}.xp`),
        tier: sayi(x.tier, `${y}.tier`),
        premium: mantik(x.premium, `${y}.premium`),
        xpIntoTier: sayi(x.xpIntoTier, `${y}.xpIntoTier`),
        xpForNextTier: sayi(x.xpForNextTier, `${y}.xpForNextTier`),
      };
    },
    'home.progress',
  );
  const tiers = ops(
    o.tiers,
    (t, y) =>
      dizi(t, y).map((k, i) => {
        const x = nesne(k, `${y}[${i}]`);
        return {
          tier: sayi(x.tier, `${y}[${i}].tier`),
          track: dize(x.track, `${y}[${i}].track`),
          deltaGold: sayi(x.deltaGold, `${y}[${i}].deltaGold`),
          items: dizi(x.items, `${y}[${i}].items`).map((it, j) => odul(it, `${y}[${i}].items[${j}]`)),
          label: ops(x.label, dize, `${y}[${i}].label`),
          claimed: mantik(x.claimed, `${y}[${i}].claimed`),
          claimable: mantik(x.claimable, `${y}[${i}].claimable`),
          linkRequired: ops(x.linkRequired, mantik, `${y}[${i}].linkRequired`),
        };
      }),
    'home.tiers',
  );
  const pendingArchives = ops(
    o.pendingArchives,
    (a, y) =>
      dizi(a, y).map((k, i) => {
        const x = nesne(k, `${y}[${i}]`);
        return {
          id: dize(x.id, `${y}[${i}].id`),
          code: dize(x.code, `${y}[${i}].code`),
          title: dize(x.title, `${y}[${i}].title`),
          endsAt: dize(x.endsAt, `${y}[${i}].endsAt`),
          claimableCount: sayi(x.claimableCount, `${y}[${i}].claimableCount`),
        };
      }),
    'home.pendingArchives',
  );
  const dailyQuota = ops(
    o.dailyQuota,
    (q, y) =>
      dizi(q, y).map((k, i) => {
        const x = nesne(k, `${y}[${i}]`);
        return {
          metric: dize(x.metric, `${y}[${i}].metric`),
          xp: sayi(x.xp, `${y}[${i}].xp`),
          dailyCap: sayi(x.dailyCap, `${y}[${i}].dailyCap`),
          used: sayi(x.used, `${y}[${i}].used`),
          remaining: sayi(x.remaining, `${y}[${i}].remaining`),
        };
      }),
    'home.dailyQuota',
  );
  return {
    available: mantik(o.available, 'home.available'),
    season,
    progress,
    tiers,
    pendingArchives,
    rewardEligible: ops(o.rewardEligible, mantik, 'home.rewardEligible'),
    premiumRewardEligible: ops(o.premiumRewardEligible, mantik, 'home.premiumRewardEligible'),
    dailyQuota,
    doubleYield: ops(o.doubleYield, mantik, 'home.doubleYield'),
  };
};

const toplamaCoz = (v: unknown, y: string): SezonToplamaSonucu => {
  const o = nesne(v, y);
  return {
    claimed: mantik(o.claimed, `${y}.claimed`),
    alreadyClaimed: ops(o.alreadyClaimed, mantik, `${y}.alreadyClaimed`),
    tier: ops(o.tier, sayi, `${y}.tier`),
    track: ops(o.track, dize, `${y}.track`),
    reward: ops(
      o.reward,
      (r, ry) => {
        const x = nesne(r, ry);
        return {
          deltaGold: sayi(x.deltaGold, `${ry}.deltaGold`),
          items: dizi(x.items, `${ry}.items`).map((it, j) => odul(it, `${ry}.items[${j}]`)),
        };
      },
      `${y}.reward`,
    ),
  };
};

export const sezonToplamaCoz = (v: unknown) => toplamaCoz(v, 'claim');
export const sezonTopluToplamaCoz = (v: unknown): { granted: SezonToplamaSonucu[] } => {
  const o = nesne(v, 'claimAll');
  return { granted: dizi(o.granted, 'claimAll.granted').map((g, i) => toplamaCoz(g, `claimAll.granted[${i}]`)) };
};

// ═══ ETKİNLİK (Live Events) ═════════════════════════════════════════════

export type EtkinlikOzeti = {
  code: string;
  title: string;
  theme?: string;
  type: string;
  /** `ACTIVE` | `SCHEDULED` | `ENDED` */
  status: string;
  startsAt: string;
  endsAt: string;
  hasScore: boolean;
  enrolled: boolean;
  score: number;
};

export type EtkinlikTakvimi = {
  available: boolean;
  now?: EtkinlikOzeti[];
  soon?: EtkinlikOzeti[];
  past?: EtkinlikOzeti[];
};

export type EtkinlikOdulKademesi = { rankStart: number; rankEnd: number; gold?: number; items?: SezonOdulu[] };

export type EtkinlikPaketi = {
  caravanItemId: string;
  name: string;
  imageUrl?: string;
  appleProductId: string;
  priceUsd?: string;
  priceCurrency?: string;
};

export type EtkinlikDetayi = EtkinlikOzeti & {
  goalTarget?: number;
  rewardConfig: EtkinlikOdulKademesi[];
  rank?: number;
  packs?: EtkinlikPaketi[];
};

export type EtkinlikSiraSatiri = {
  rank: number;
  userId: string;
  name: string;
  avatarUrl?: string;
  score: number;
  isMe: boolean;
};

export type EtkinlikSiralamasi = { entries: EtkinlikSiraSatiri[]; me?: { rank: number; score: number } };

const ozetAlanlari = (o: Ham, y: string): EtkinlikOzeti => ({
  code: dize(o.code, `${y}.code`),
  title: dize(o.title, `${y}.title`),
  theme: ops(o.theme, dize, `${y}.theme`),
  type: dize(o.type, `${y}.type`),
  status: dize(o.status, `${y}.status`),
  startsAt: dize(o.startsAt, `${y}.startsAt`),
  endsAt: dize(o.endsAt, `${y}.endsAt`),
  hasScore: mantik(o.hasScore, `${y}.hasScore`),
  enrolled: mantik(o.enrolled, `${y}.enrolled`),
  score: sayi(o.score, `${y}.score`),
});

const ozetListesi = (v: unknown, y: string) =>
  ops(v, (l, ly) => dizi(l, ly).map((e, i) => ozetAlanlari(nesne(e, `${ly}[${i}]`), `${ly}[${i}]`)), y);

export const takvimCoz = (v: unknown): EtkinlikTakvimi => {
  const o = nesne(v, 'calendar');
  return {
    available: mantik(o.available, 'calendar.available'),
    now: ozetListesi(o.now, 'calendar.now'),
    soon: ozetListesi(o.soon, 'calendar.soon'),
    past: ozetListesi(o.past, 'calendar.past'),
  };
};

export const detayCoz = (v: unknown): EtkinlikDetayi => {
  const o = nesne(v, 'detail');
  return {
    ...ozetAlanlari(o, 'detail'),
    goalTarget: ops(o.goalTarget, sayi, 'detail.goalTarget'),
    rewardConfig: dizi(o.rewardConfig, 'detail.rewardConfig').map((r, i) => {
      const x = nesne(r, `detail.rewardConfig[${i}]`);
      const y = `detail.rewardConfig[${i}]`;
      return {
        rankStart: sayi(x.rankStart, `${y}.rankStart`),
        rankEnd: sayi(x.rankEnd, `${y}.rankEnd`),
        gold: ops(x.gold, sayi, `${y}.gold`),
        items: ops(x.items, (l, ly) => dizi(l, ly).map((it, j) => odul(it, `${ly}[${j}]`)), `${y}.items`),
      };
    }),
    rank: ops(o.rank, sayi, 'detail.rank'),
    packs: ops(
      o.packs,
      (l, ly) =>
        dizi(l, ly).map((p, i) => {
          const x = nesne(p, `${ly}[${i}]`);
          const y = `${ly}[${i}]`;
          return {
            caravanItemId: dize(x.caravanItemId, `${y}.caravanItemId`),
            name: dize(x.name, `${y}.name`),
            imageUrl: ops(x.imageUrl, dize, `${y}.imageUrl`),
            appleProductId: dize(x.appleProductId, `${y}.appleProductId`),
            priceUsd: ops(x.priceUsd, dize, `${y}.priceUsd`),
            priceCurrency: ops(x.priceCurrency, dize, `${y}.priceCurrency`),
          };
        }),
      'detail.packs',
    ),
  };
};

const siraSatiri = (v: unknown, y: string): EtkinlikSiraSatiri => {
  const x = nesne(v, y);
  return {
    rank: sayi(x.rank, `${y}.rank`),
    userId: dize(x.userId, `${y}.userId`),
    name: dize(x.name, `${y}.name`),
    avatarUrl: ops(x.avatarUrl, dize, `${y}.avatarUrl`),
    score: sayi(x.score, `${y}.score`),
    isMe: mantik(x.isMe, `${y}.isMe`),
  };
};

export const siralamaCoz = (v: unknown): EtkinlikSiralamasi => {
  const o = nesne(v, 'leaderboard');
  return {
    entries: dizi(o.entries, 'leaderboard.entries').map((e, i) => siraSatiri(e, `leaderboard.entries[${i}]`)),
    me: ops(
      o.me,
      (m, y) => {
        const x = nesne(m, y);
        return { rank: sayi(x.rank, `${y}.rank`), score: sayi(x.score, `${y}.score`) };
      },
      'leaderboard.me',
    ),
  };
};

/**
 * WS `liveEvent:leaderboard` yükü (Server `publishEventLeaderboard`):
 * `{ code, entries: [{ rank, userId, name, avatarUrl, score }] }` — `isMe`
 * YOK; istemci kendi uid'iyle işaretler (iOS `RealTimeCenter` aynı işi yapar).
 */
export const canliSiralamaCoz = (
  v: unknown,
  benimUid: string | undefined,
): { code: string; entries: EtkinlikSiraSatiri[] } => {
  const o = nesne(v, 'ws');
  return {
    code: dize(o.code, 'ws.code'),
    entries: dizi(o.entries, 'ws.entries').map((e, i) => {
      const x = nesne(e, `ws.entries[${i}]`);
      const y = `ws.entries[${i}]`;
      const userId = dize(x.userId, `${y}.userId`);
      return {
        rank: sayi(x.rank, `${y}.rank`),
        userId,
        name: dize(x.name, `${y}.name`),
        avatarUrl: ops(x.avatarUrl, dize, `${y}.avatarUrl`),
        score: sayi(x.score, `${y}.score`),
        isMe: x.isMe === true || (benimUid !== undefined && userId === benimUid),
      };
    }),
  };
};

// ═══ VIP ════════════════════════════════════════════════════════════════

export type VipKademesi = {
  tier: number;
  name: string;
  minPoints: number;
  frameMotif?: string;
  color?: string;
  monthlyStipendGold?: number;
};

export type VipDurumu = {
  available: boolean;
  tier?: number;
  tierName?: string;
  lifetimePoints?: number;
  frameMotif?: string;
  color?: string;
  monthlyStipendGold?: number;
  activePerksEnabled?: boolean;
  nextTier?: { tier: number; name: string; pointsNeeded: number };
  pointsIntoTier?: number;
  pointsForNextTier?: number;
  tiers?: VipKademesi[];
};

export const vipDurumuCoz = (v: unknown): VipDurumu => {
  const o = nesne(v, 'vip');
  return {
    available: mantik(o.available, 'vip.available'),
    tier: ops(o.tier, sayi, 'vip.tier'),
    tierName: ops(o.tierName, dize, 'vip.tierName'),
    lifetimePoints: ops(o.lifetimePoints, sayi, 'vip.lifetimePoints'),
    frameMotif: ops(o.frameMotif, dize, 'vip.frameMotif'),
    color: ops(o.color, dize, 'vip.color'),
    monthlyStipendGold: ops(o.monthlyStipendGold, sayi, 'vip.monthlyStipendGold'),
    activePerksEnabled: ops(o.activePerksEnabled, mantik, 'vip.activePerksEnabled'),
    nextTier: ops(
      o.nextTier,
      (n, y) => {
        const x = nesne(n, y);
        return {
          tier: sayi(x.tier, `${y}.tier`),
          name: dize(x.name, `${y}.name`),
          pointsNeeded: sayi(x.pointsNeeded, `${y}.pointsNeeded`),
        };
      },
      'vip.nextTier',
    ),
    pointsIntoTier: ops(o.pointsIntoTier, sayi, 'vip.pointsIntoTier'),
    pointsForNextTier: ops(o.pointsForNextTier, sayi, 'vip.pointsForNextTier'),
    tiers: ops(
      o.tiers,
      (l, ly) =>
        dizi(l, ly).map((t, i) => {
          const x = nesne(t, `${ly}[${i}]`);
          const y = `${ly}[${i}]`;
          return {
            tier: sayi(x.tier, `${y}.tier`),
            name: dize(x.name, `${y}.name`),
            minPoints: sayi(x.minPoints, `${y}.minPoints`),
            frameMotif: ops(x.frameMotif, dize, `${y}.frameMotif`),
            color: ops(x.color, dize, `${y}.color`),
            monthlyStipendGold: ops(x.monthlyStipendGold, sayi, `${y}.monthlyStipendGold`),
          };
        }),
      'vip.tiers',
    ),
  };
};
