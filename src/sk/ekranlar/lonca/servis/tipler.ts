/**
 * LONCA TİPLERİ — Server `sk` cevaplarının birebir aynası (A-20).
 *
 * Kaynak SUNUCUDUR, iOS değil: iOS `ClashService.swift` / `OrdersService.swift`
 * ile karşılaştırıldı; `ClashListeSatiri`nde iOS'un SUNUCUDAN AYRIŞTIĞI
 * ölçüldü (`OrderStandings.settlementAt` ayrışması Server-3'te kapandı). Her tipin
 * alan listesi ayrıca bir `const` dizi olarak yazılır; `__tests__/sozlesme.test.ts`
 * onları `sozlesme/server-sekil.json`la (Server kaynağından üretilir)
 * karşılaştırır — bir alan eklenir/silinirse kırmızı yanar.
 */

// ── Clash ────────────────────────────────────────────────────────────────

export type ClashYetenek = { tur: string; deger: number };
/** Kart — KATALOGDAN gelir; istemcide güç/maliyet tablosu YOK (iOS ile aynı yasa). */
export type ClashKart = { key: string; cost: number; power: number; yetenek?: ClashYetenek };
export type ClashOynanmis = { turn: number; cardKey: string; slot: number };
/** `effect === null` → alan henüz AÇILMAMIŞ ("etkisiz" = `'bos'` DEĞİL). */
export type ClashAlan = { slot: number; pair: string; effect: string | null };

/** `GET /clashes/:id` — maç SANA göre (rakibin açılmamış turu sorgudan düşer). */
export type ClashGorunum = {
  id: string;
  status: string;
  turn: number;
  stake: number;
  youAre: 'A' | 'B';
  yourHand: string[];
  yourPlays: ClashOynanmis[];
  opponentPlays: ClashOynanmis[];
  fields: ClashAlan[];
  youSubmitted: boolean;
  opponentSubmitted: boolean;
  canRaise: boolean;
  yourRankPoints: number;
  /** GERÇEK çekilme bedeli; istemci hesaplamaz. */
  yourRetreatCost: number;
  winnerId: string | null;
  stakeAwarded: number | null;
};

/**
 * `GET /clashes` — açık maçlar.
 *
 * ⚠ iOS BURADA SUNUCUDAN AYRIŞIYOR (ölçüldü, `sk` @ 07838f36): iOS bu ucu
 * `[ClashView]` diye çözer, sunucu ise yalnız `select: { id, status, turn,
 * raises, playerAId, playerBId }` döner. `stake`/`youAre`/`youSubmitted`… yok →
 * iOS'ta çözme düşer, hata `sessizHata` ile yutulur ve "YOUR MATCHES" bloğu
 * HİÇ görünmez. Android sunucunun gerçek şeklini okur; "SIRA SENDE" bilgisi
 * listede olmadığı için maç başına `GET /clashes/:id`den okunur (uydurulmaz).
 */
export type ClashListeSatiri = {
  id: string;
  status: string;
  turn: number;
  raises: number;
  playerAId: string;
  playerBId: string;
};

export type ClashSiralamaSatiri = {
  userId: string;
  points: number;
  wins: number;
  losses: number;
  draws: number;
  retreats: number;
};

/** `GET /clashes/queue` — kuyrukta değilken yalnız `{ inQueue: false }`. */
export type ClashKuyruk = {
  inQueue: boolean;
  waitedSeconds?: number;
  points?: number;
  windowPoints?: number;
};

export type ClashKuyrugaGir = { queued: boolean; points: number };
export type ClashHamle = { cardKey: string; slot: number };

/** WS `clash:changed` yükü — DÜRTÜ, tahta verisi taşımaz. */
export type ClashDurtu = {
  userId: string;
  clashId: string;
  reason: string;
  turn: number;
  status: string;
};

// ── Orders ───────────────────────────────────────────────────────────────

export type OrderKey = 'BUSHIDO' | 'TEMPEST' | 'TETSU';
export type OrderStanding = { order: string; points: number; members: number; perCapita: number };
export type OrderMe = { order: string; points: number; rank: number | null };
export type OrderFeedItem = { username: string; kind: string; label: string; at: string };
export type OrderVanguardItem = { rank: number; name: string; points: number; isMe: boolean };
export type OrderLastWin = { weekKey: string; order: string };

export type OrderStandings = {
  available: boolean;
  weekKey?: string;
  orders?: OrderStanding[];
  me?: OrderMe | null;
  feed?: OrderFeedItem[];
  vanguard?: OrderVanguardItem[];
  lastWin?: OrderLastWin | null;
  crests?: number;
  /**
   * Server-3 (`sk-orders-settle`, Server `sk` @ 3eab805d): haftanın Convergence
   * kesim anı (ISO 8601, UTC) — `convergenceSettlementAt(weekKey)`. `null` =
   * sunucu türetemedi → "kapanış aciliyeti" kartı çizilmez (iOS ile aynı);
   * uydurma geri sayım yok. `available:false`ta alan yok.
   */
  settlementAt?: string | null;
};

export type SaluteAllowance = { cap: number; earned: number; spent: number; remaining: number; lfaRunsToday: number };
export type SaluteItem = {
  id: string;
  username: string;
  kind: string;
  label: string;
  at: string;
  salutes: number;
  saluted: boolean;
  /** Kendi anın — tanıklık YASAK, buton çıkmaz. */
  mine: boolean;
};
export type SaluteFeed = { items: SaluteItem[]; allowance: SaluteAllowance; witnessed: number };
export type SaluteFeedYaniti = { available: boolean; feed?: SaluteFeed };
export type SaluteSonucu = {
  feedEventId: string;
  salutes: number;
  saluted: boolean;
  fresh: boolean;
  allowance: SaluteAllowance;
};

// ── Alan listeleri (sözleşme testi bunları Server'la karşılaştırır) ───────

export const ALANLAR = {
  clash: {
    gorunum: ['id', 'status', 'turn', 'stake', 'youAre', 'yourHand', 'yourPlays', 'opponentPlays', 'fields',
      'youSubmitted', 'opponentSubmitted', 'canRaise', 'yourRankPoints', 'yourRetreatCost', 'winnerId', 'stakeAwarded'],
    alan: ['slot', 'pair', 'effect'],
    oynanmis: ['turn', 'cardKey', 'slot'],
    kart: ['key', 'cost', 'power', 'yetenek'],
    yetenek: ['tur', 'deger'],
    liste: ['id', 'status', 'turn', 'raises', 'playerAId', 'playerBId'],
    siralama: ['userId', 'points', 'wins', 'losses', 'draws', 'retreats'],
    kuyruk: ['inQueue', 'waitedSeconds', 'points', 'windowPoints'],
    kuyrugaGir: ['queued', 'points'],
    durtu: ['userId', 'clashId', 'reason', 'turn', 'status'],
  },
  orders: {
    standings: ['available', 'weekKey', 'settlementAt', 'orders', 'me', 'feed', 'vanguard', 'lastWin', 'crests'],
    me: ['order', 'points', 'rank'],
    lastWin: ['weekKey', 'order'],
    standing: ['order', 'points', 'members', 'perCapita'],
    feedItem: ['username', 'kind', 'label', 'at'],
    vanguardItem: ['rank', 'name', 'points', 'isMe'],
    saluteAllowance: ['cap', 'earned', 'spent', 'remaining', 'lfaRunsToday'],
    saluteItem: ['id', 'username', 'kind', 'label', 'at', 'salutes', 'saluted', 'mine'],
    saluteFeed: ['items', 'allowance', 'witnessed'],
    saluteResult: ['feedEventId', 'salutes', 'saluted', 'fresh', 'allowance'],
  },
} as const;

/** Tip ↔ alan listesi bağı: listeye yazılmayan bir tip alanı derlenmez. */
type Ayni<T, L extends readonly string[]> = Exclude<keyof T, L[number]> extends never
  ? Exclude<L[number], keyof T> extends never
    ? true
    : never
  : never;
export const TIP_LISTE_BAGI: [
  Ayni<ClashGorunum, typeof ALANLAR.clash.gorunum>,
  Ayni<ClashAlan, typeof ALANLAR.clash.alan>,
  Ayni<ClashOynanmis, typeof ALANLAR.clash.oynanmis>,
  Ayni<ClashKart, typeof ALANLAR.clash.kart>,
  Ayni<ClashYetenek, typeof ALANLAR.clash.yetenek>,
  Ayni<ClashListeSatiri, typeof ALANLAR.clash.liste>,
  Ayni<ClashSiralamaSatiri, typeof ALANLAR.clash.siralama>,
  Ayni<ClashKuyruk, typeof ALANLAR.clash.kuyruk>,
  Ayni<ClashKuyrugaGir, typeof ALANLAR.clash.kuyrugaGir>,
  Ayni<ClashDurtu, typeof ALANLAR.clash.durtu>,
  Ayni<OrderStandings, typeof ALANLAR.orders.standings>,
  Ayni<OrderMe, typeof ALANLAR.orders.me>,
  Ayni<OrderLastWin, typeof ALANLAR.orders.lastWin>,
  Ayni<OrderStanding, typeof ALANLAR.orders.standing>,
  Ayni<OrderFeedItem, typeof ALANLAR.orders.feedItem>,
  Ayni<OrderVanguardItem, typeof ALANLAR.orders.vanguardItem>,
  Ayni<SaluteAllowance, typeof ALANLAR.orders.saluteAllowance>,
  Ayni<SaluteItem, typeof ALANLAR.orders.saluteItem>,
  Ayni<SaluteFeed, typeof ALANLAR.orders.saluteFeed>,
  Ayni<SaluteSonucu, typeof ALANLAR.orders.saluteResult>,
] = [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true];
