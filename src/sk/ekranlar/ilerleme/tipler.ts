/**
 * İLERLEME — sunucu yanıtlarının tipleri ve ÇÖZÜMLEYİCİLERİ (A-18).
 *
 * Alan adları Server `origin/sk` @ 07838f36 kaynağından (sözleşme testi
 * `__tests__/sozlesme.test.ts` her alanı Server dosyasında arar):
 *   /intel/progress            → mission.progress.service.ts
 *   /intel/streak/ceremony-ack → { acked }
 *   /daily-challenge/*         → daily-challenge.service.ts
 *   /rewards/campaigns/active  → reward.campaign.service.ts (player select)
 *   /season/home               → season.service.ts (yalnız `available`)
 *   /tally · /tally/draw       → tally.service.ts
 *
 * Çözümleyici kuralı iOS `Decodable`ınki: ZORUNLU alan eksik/yanlış tipteyse
 * yanıtın tamamı `undefined` (okunamadı) — sıfır UYDURULMAZ. iOS'un
 * "dayanıklı" alanları (`marketOffer`, `upcoming`) bozuksa YALNIZ o alan düşer.
 */

type Ham = Record<string, unknown>;
const nesne = (v: unknown): v is Ham => typeof v === 'object' && v !== null && !Array.isArray(v);
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const tamsayi = (v: unknown): v is number => sayi(v) && Number.isInteger(v);
const metin = (v: unknown): v is string => typeof v === 'string';
const mantik = (v: unknown): v is boolean => typeof v === 'boolean';
/** İsteğe bağlı alan: yoksa/null ise `undefined`; tipi yanlışsa `null` (= bozuk). */
const istege = <T>(v: unknown, sina: (x: unknown) => x is T): T | undefined | null =>
  v === undefined || v === null ? undefined : sina(v) ? v : null;

// ── /intel/progress ──────────────────────────────────────────────────────

/** THE ROAD basamağı — istemci merdiveni BİLMEZ; gün, ad, rozet sunucudan. */
export type YolToreni = {
  day: number;
  code: string;
  markAsset: string;
  titleEn: string;
  titleTr: string;
  retro: boolean;
};

export type SeriIlerlemesi = {
  currentStreak: number;
  longestStreak: number;
  totalExecutions: number;
  signalLevel: number;
  signalXp: number;
  paidTier: number;
  lastActiveDate: string | null;
  currentChainCount?: number;
  longestChainCount?: number;
  omegatsuComboMultiplier?: number;
  bestPeakAps?: number;
  /** Günlük P1X BU hesaba ödenir mi — kararı SUNUCU verir; yoksa vaat basılmaz. */
  dailyRewardEligible?: boolean;
  streakBroken?: boolean;
  brokenFrom?: number;
  brokenAt?: string;
  pendingCeremony?: YolToreni[];
  sealedMilestoneCount?: number;
};

const yolToreniCoz = (v: unknown): YolToreni | undefined =>
  nesne(v) &&
  tamsayi(v.day) &&
  metin(v.code) &&
  metin(v.markAsset) &&
  metin(v.titleEn) &&
  metin(v.titleTr) &&
  mantik(v.retro)
    ? { day: v.day, code: v.code, markAsset: v.markAsset, titleEn: v.titleEn, titleTr: v.titleTr, retro: v.retro }
    : undefined;

export const seriIlerlemesiCoz = (v: unknown): SeriIlerlemesi | undefined => {
  if (!nesne(v)) return undefined;
  const zorunlu = ['currentStreak', 'longestStreak', 'totalExecutions', 'signalLevel', 'signalXp', 'paidTier'] as const;
  if (!zorunlu.every(k => tamsayi(v[k]))) return undefined;
  const lad = v.lastActiveDate;
  if (lad !== undefined && lad !== null && !metin(lad)) return undefined;
  const p: SeriIlerlemesi = {
    currentStreak: v.currentStreak as number,
    longestStreak: v.longestStreak as number,
    totalExecutions: v.totalExecutions as number,
    signalLevel: v.signalLevel as number,
    signalXp: v.signalXp as number,
    paidTier: v.paidTier as number,
    lastActiveDate: (lad as string | null | undefined) ?? null,
  };
  // iOS'ta hepsi `var … = nil`: tipi tutmazsa decode DÜŞER (iOS ile aynı).
  const secimli: Array<[keyof SeriIlerlemesi, (x: unknown) => boolean]> = [
    ['currentChainCount', tamsayi],
    ['longestChainCount', tamsayi],
    ['omegatsuComboMultiplier', tamsayi],
    ['bestPeakAps', sayi],
    ['dailyRewardEligible', mantik],
    ['streakBroken', mantik],
    ['brokenFrom', tamsayi],
    ['brokenAt', metin],
    ['sealedMilestoneCount', tamsayi],
  ];
  for (const [k, sina] of secimli) {
    const d = istege(v[k], sina as (x: unknown) => x is unknown);
    if (d === null) return undefined;
    if (d !== undefined) (p as Record<string, unknown>)[k] = d;
  }
  if (v.pendingCeremony !== undefined && v.pendingCeremony !== null) {
    if (!Array.isArray(v.pendingCeremony)) return undefined;
    const liste = v.pendingCeremony.map(yolToreniCoz);
    if (liste.some(x => x === undefined)) return undefined;
    p.pendingCeremony = liste as YolToreni[];
  }
  return p;
};

/** THE ROAD kırılma gerçeği — dört sayı da SUNUCUDAN. */
export type YolKirilmasi = { gun: number; bitti: Date | null; enUzun: number; muhur: number };

// ── /daily-challenge/* ───────────────────────────────────────────────────

export type GunlukModifier = {
  id: string;
  title: string;
  description: string;
  bonusMultiplier: number;
  targetScore: number;
  /**
   * Server 2026-10-08 (`sk-tr-info-rol`; iOS `DailyChallengeModifier.tr`): ad kanonik oyun adı
   * (iki dilde aynı), gövde Türkçe. Eski sunucu göndermez → yok. Ekrana yalnız
   * `gosterilenAd` / `gosterilenAciklama` (kurallar.ts) basar.
   */
  tr?: { title: string; description: string };
};

export type PiyasaTeklifi = {
  coin: string;
  /** Donmuş/ham kelime ("ATTACK"/"REINFORCE") — doğrudan gösterilmez. */
  side: string;
  /** ADDITIVE doğru yön ("LONG"/"SHORT"); eski sunucu göndermez. */
  direction?: string;
  sizeP1x: number;
  leverage: number;
  note?: string;
};

export type GelecekGun = { date: string; modifier: GunlukModifier };

export type GunlukGorev = {
  date: string;
  modifier: GunlukModifier;
  resetsAt: string;
  serverTime: string;
  marketOffer?: PiyasaTeklifi;
  upcoming?: GelecekGun[];
};

export type GunlukDurum = {
  date: string;
  modifier: GunlukModifier;
  currentChain: number;
  targetChain: number;
  hasMet: boolean;
  claimed: boolean;
  rewardP1x: number;
  /** KARAR 53 (d) — claim kapısıyla aynı Classic ödül yüklemi (sunucu). `false` → "Topla" yerine
   *  bağlama yolu; yok (eski sunucu) → açık. iOS `DailyChallengeStatus.rewardEligible: Bool?`. */
  rewardEligible?: boolean;
};

/** Hedef tuttu, alınmadı ve sunucu KABUL EDECEK (iOS `toplanabilir`). */
export const gunlukToplanabilir = (d: GunlukDurum): boolean => d.hasMet && !d.claimed && d.rewardEligible !== false;
/** Hedef tuttu, alınmadı ama bu hesap toplayamaz → bağlama yolu (iOS `baglamaGerekli`). */
export const gunlukBaglamaGerekli = (d: GunlukDurum): boolean => d.hasMet && !d.claimed && d.rewardEligible === false;

export type GunlukTahsil = {
  success: boolean;
  alreadyClaimed: boolean;
  rewardP1x: number;
  newP1xBalance?: string;
  reason?: string;
};

const modifierCoz = (v: unknown): GunlukModifier | undefined => {
  if (!(nesne(v) && metin(v.id) && metin(v.title) && metin(v.description) && sayi(v.bonusMultiplier) && tamsayi(v.targetScore))) return undefined;
  const m: GunlukModifier = { id: v.id, title: v.title, description: v.description, bonusMultiplier: v.bonusMultiplier, targetScore: v.targetScore };
  // DAYANIKLI: bozuk `tr` yalnız çeviriyi düşürür (iOS `Ceviri?` çözülemezse modifier'ı düşürmez).
  if (nesne(v.tr) && metin(v.tr.title) && metin(v.tr.description)) m.tr = { title: v.tr.title, description: v.tr.description };
  return m;
};

const teklifCoz = (v: unknown): PiyasaTeklifi | undefined => {
  if (!nesne(v) || !metin(v.coin) || !metin(v.side) || !sayi(v.sizeP1x) || !tamsayi(v.leverage)) return undefined;
  const yon = istege(v.direction, metin);
  const not = istege(v.note, metin);
  if (yon === null || not === null) return undefined;
  return { coin: v.coin, side: v.side, sizeP1x: v.sizeP1x, leverage: v.leverage, ...(yon ? { direction: yon } : {}), ...(not ? { note: not } : {}) };
};

export const gunlukGorevCoz = (v: unknown): GunlukGorev | undefined => {
  if (!nesne(v) || !metin(v.date) || !metin(v.resetsAt) || !metin(v.serverTime)) return undefined;
  const modifier = modifierCoz(v.modifier);
  if (!modifier) return undefined;
  const g: GunlukGorev = { date: v.date, modifier, resetsAt: v.resetsAt, serverTime: v.serverTime };
  // DAYANIKLI: bozuk teklif yalnız teklifi düşürür (fallback "Play Today's Challenge").
  const teklif = teklifCoz(v.marketOffer);
  if (teklif) g.marketOffer = teklif;
  // DAYANIKLI: bozuk ray yalnız rayı düşürür.
  if (Array.isArray(v.upcoming)) {
    const ray = v.upcoming.map(u => (nesne(u) && metin(u.date) ? { date: u.date, modifier: modifierCoz(u.modifier) } : undefined));
    if (ray.every(u => u && u.modifier)) g.upcoming = ray as GelecekGun[];
  }
  return g;
};

export const gunlukDurumCoz = (v: unknown): GunlukDurum | undefined => {
  if (!nesne(v) || !metin(v.date)) return undefined;
  const modifier = modifierCoz(v.modifier);
  if (!modifier || !tamsayi(v.currentChain) || !tamsayi(v.targetChain) || !mantik(v.hasMet) || !mantik(v.claimed) || !tamsayi(v.rewardP1x)) {
    return undefined;
  }
  // iOS `Bool?`: yok/null → açık; tipi yanlışsa decode DÜŞER.
  const uygun = istege(v.rewardEligible, mantik);
  if (uygun === null) return undefined;
  return {
    date: v.date,
    modifier,
    currentChain: v.currentChain,
    targetChain: v.targetChain,
    hasMet: v.hasMet,
    claimed: v.claimed,
    rewardP1x: v.rewardP1x,
    ...(uygun !== undefined ? { rewardEligible: uygun } : {}),
  };
};

export const gunlukTahsilCoz = (v: unknown): GunlukTahsil | undefined => {
  if (!nesne(v) || !mantik(v.success) || !mantik(v.alreadyClaimed) || !tamsayi(v.rewardP1x)) return undefined;
  const bakiye = istege(v.newP1xBalance, metin);
  const sebep = istege(v.reason, metin);
  if (bakiye === null || sebep === null) return undefined;
  return {
    success: v.success,
    alreadyClaimed: v.alreadyClaimed,
    rewardP1x: v.rewardP1x,
    ...(bakiye !== undefined ? { newP1xBalance: bakiye } : {}),
    ...(sebep !== undefined ? { reason: sebep } : {}),
  };
};

// ── /rewards/campaigns/active ────────────────────────────────────────────

export type OdulKampanyasi = {
  id: string;
  name: string;
  type: string;
  durationDays?: number;
  isActive: boolean;
  /** Prisma Decimal → JSON metni; float'a ÇEVRİLMEZ. */
  totalPotentialRewardUsd?: string;
  maxParticipants?: number;
  currentParticipants?: number;
  description?: string;
  createdAt?: string;
};

const kampanyaCoz = (v: unknown): OdulKampanyasi | undefined => {
  if (!nesne(v) || !metin(v.id) || !metin(v.name) || !metin(v.type) || !mantik(v.isActive)) return undefined;
  const sure = istege(v.durationDays, tamsayi);
  // Decimal bazı sürücülerde sayı gelir: metne çevrilir (değer değişmez).
  const tutarHam = v.totalPotentialRewardUsd;
  const tutar = tutarHam === undefined || tutarHam === null ? undefined : metin(tutarHam) ? tutarHam : sayi(tutarHam) ? String(tutarHam) : null;
  const enFazla = istege(v.maxParticipants, tamsayi);
  const simdiki = istege(v.currentParticipants, tamsayi);
  const aciklama = istege(v.description, metin);
  const olusma = istege(v.createdAt, metin);
  if ([sure, tutar, enFazla, simdiki, aciklama, olusma].some(x => x === null)) return undefined;
  return {
    id: v.id,
    name: v.name,
    type: v.type,
    isActive: v.isActive,
    ...(sure !== undefined ? { durationDays: sure as number } : {}),
    ...(tutar !== undefined ? { totalPotentialRewardUsd: tutar as string } : {}),
    ...(enFazla !== undefined ? { maxParticipants: enFazla as number } : {}),
    ...(simdiki !== undefined ? { currentParticipants: simdiki as number } : {}),
    ...(aciklama !== undefined ? { description: aciklama as string } : {}),
    ...(olusma !== undefined ? { createdAt: olusma as string } : {}),
  };
};

export const kampanyalarCoz = (v: unknown): OdulKampanyasi[] | undefined => {
  if (!Array.isArray(v)) return undefined;
  const liste = v.map(kampanyaCoz);
  return liste.every(Boolean) ? (liste as OdulKampanyasi[]) : undefined;
};

// ── /season/home ─────────────────────────────────────────────────────────

/** Rewards'ın boş durum kapısı yalnız bunu okur: SEASON şu an açık mı. */
export const sezonAcikMiCoz = (v: unknown): boolean | undefined =>
  nesne(v) && mantik(v.available) ? v.available : undefined;

// ── /tally ───────────────────────────────────────────────────────────────

export type TallyOlayi = {
  family: string;
  subject: string;
  strokes: number;
  /**
   * iOS bu alanı ZORUNLU sayıyor ama Server `TallyOlayi` onu GÖNDERMİYOR
   * (tally.service.ts: `{ family, subject, strokes }`). Zorunlu tutsaydık
   * olayı olan her oyuncunun defteri "cevap vermedi" düşerdi (iOS'taki kusur,
   * DURUM'da iOS sahibine yazıldı). Burada isteğe bağlı.
   */
  at?: string;
};
export type TallyNisani = { knot: number; sigilId: string; drawnAt: string };
export type TallyDefteri = {
  strokes: number;
  events: TallyOlayi[];
  drawn: TallyNisani[];
  ceiling: number;
  knots: number[];
};
export type TallyCekim = { drawn: boolean; replayed: boolean; knot: number; sigilId: string };

export const tallyDefteriCoz = (v: unknown): TallyDefteri | undefined => {
  if (!nesne(v) || !tamsayi(v.strokes) || !tamsayi(v.ceiling)) return undefined;
  if (!Array.isArray(v.events) || !Array.isArray(v.drawn) || !Array.isArray(v.knots)) return undefined;
  const olaylar: TallyOlayi[] = [];
  for (const o of v.events) {
    if (!nesne(o) || !metin(o.family) || !metin(o.subject) || !tamsayi(o.strokes)) return undefined;
    const at = istege(o.at, metin);
    if (at === null) return undefined;
    olaylar.push({ family: o.family, subject: o.subject, strokes: o.strokes, ...(at ? { at } : {}) });
  }
  const cekilen: TallyNisani[] = [];
  for (const d of v.drawn) {
    if (!nesne(d) || !tamsayi(d.knot) || !metin(d.sigilId) || !metin(d.drawnAt)) return undefined;
    cekilen.push({ knot: d.knot, sigilId: d.sigilId, drawnAt: d.drawnAt });
  }
  if (!v.knots.every(tamsayi)) return undefined;
  return { strokes: v.strokes, events: olaylar, drawn: cekilen, ceiling: v.ceiling, knots: v.knots as number[] };
};

export const tallyCekimCoz = (v: unknown): TallyCekim | undefined =>
  nesne(v) && mantik(v.drawn) && mantik(v.replayed) && tamsayi(v.knot) && metin(v.sigilId)
    ? { drawn: v.drawn, replayed: v.replayed, knot: v.knot, sigilId: v.sigilId }
    : undefined;
