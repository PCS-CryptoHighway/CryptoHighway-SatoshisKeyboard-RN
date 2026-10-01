/**
 * A-20 · CLASH — lobi + maç tahtası, gerçek navigator ve react-query ile.
 * Ölçülen: ölçülmeyen kuyruk sayısı yazılmaz · yoklama yok, kuyrukta 10 sn
 * yedek · `matched` dürtüsü maça götürür · "YOUR MOVE" yalnız görünümden ·
 * açılmamış alan "SEALED" (≠ "OPEN") · katalog yoksa "—" · niyet gövdesi ·
 * boş teslim meşru · çekilme bedeli `yourRetreatCost` · tur değişince seçim
 * sıfırlanır · başka maçın dürtüsü bu tahtayı okutmaz.
 */
import { act } from 'react-test-renderer';

jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

const mockAg: { yanit: (y: string, p: string, g?: unknown) => Promise<unknown> } = { yanit: () => Promise.resolve({}) };
// RN-2: `kayit.ts` 12 grubu yükler → mağaza › `caravan.service` açılışta `new ApiClient`; sahte yalnız sınıfı yüklenebilir kılar (davranış yok).
jest.mock('../../../../services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (p: string) => mockAg.yanit('GET', p),
    post: (p: string, g?: unknown) => mockAg.yanit('POST', p, g),
    delete: (p: string) => mockAg.yanit('DELETE', p),
  },
}));
const mockDinleyiciler = new Set<(m: { type: string; payload?: unknown }) => void>();
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({
    subscribeMessages: (fn: (m: { type: string; payload?: unknown }) => void) => {
      mockDinleyiciler.add(fn);
      return () => mockDinleyiciler.delete(fn);
    },
  }),
}));

import { agCevabi, bas, bekle, kur, metinVar, say, temizle, var_, yeniAg, type Ag } from '../test-yardim/yardimci';
import { LONCA_ROTA } from '../rotaAdlari';
import { KUYRUK_YEDEGI_MS } from '../clash/useClash';

let ag: Ag;
const durt = async (payload: object) => {
  await act(async () => {
    mockDinleyiciler.forEach(fn => fn({ type: 'clash:changed', payload }));
  });
  await bekle();
};

const KATALOG = [
  { key: 'clash.card.tap', cost: 1, power: 2, yetenek: { tur: 'yalniz', deger: 2 } },
  { key: 'clash.card.focus', cost: 1, power: 3 },
  { key: 'clash.card.parry', cost: 2, power: 4, yetenek: { tur: 'direnc', deger: 2 } },
];

const gorunum = (ek: object = {}) => ({
  id: 'm1',
  status: 'ACTIVE',
  turn: 2,
  stake: 2,
  youAre: 'A',
  yourHand: ['clash.card.tap', 'clash.card.focus'],
  yourPlays: [{ turn: 1, cardKey: 'clash.card.parry', slot: 0 }],
  opponentPlays: [{ turn: 1, cardKey: 'clash.card.unknown', slot: 0 }],
  fields: [
    { slot: 0, pair: 'BTC', effect: 'bos' },
    { slot: 1, pair: 'ETH', effect: null },
    { slot: 2, pair: 'SOL', effect: null },
  ],
  youSubmitted: false,
  opponentSubmitted: true,
  canRaise: true,
  yourRankPoints: 7,
  yourRetreatCost: 1,
  winnerId: null,
  stakeAwarded: null,
  ...ek,
});

beforeEach(() => {
  ag = yeniAg();
  mockAg.yanit = (y, p, g) => agCevabi(ag, y, p, g);
  mockDinleyiciler.clear();
  ag.yanitlar['GET /clashes/cards'] = { data: KATALOG };
  ag.yanitlar['GET /clashes'] = { data: [] };
  ag.yanitlar['GET /clashes/ladder'] = { data: [] };
  ag.yanitlar['GET /clashes/queue'] = { data: { inQueue: false } };
});
afterEach(async () => {
  await temizle();
  jest.useRealTimers();
});

describe('lobi', () => {
  test('kuyrukta değil: tek "ENTER THE QUEUE", sıralama sebebi koşulsuz, ikinci boş durum yok', async () => {
    const { r } = await kur(LONCA_ROTA.clashLobi);
    expect(metinVar(r, 'ENTER THE QUEUE')).toBe(true);
    expect(metinVar(r, 'Rank is not for sale — both decks are identical. The ladder fills from finished matches.')).toBe(true);
    expect(r.root.findAll(n => n.props.testID === 'clash-kuyruga-gir' && typeof n.type === 'string')).toHaveLength(1);
    expect(var_(r, 'clash-aktif-maclar')).toBe(false);
    expect(var_(r, 'clash-sira-1')).toBe(false);
  });

  test('kuyruğa gir → POST, sonra durum okunur; ölçülen ne varsa o yazılır', async () => {
    const { r } = await kur(LONCA_ROTA.clashLobi);
    ag.yanitlar['POST /clashes/queue'] = { data: { queued: true, points: 100 } };
    ag.yanitlar['GET /clashes/queue'] = { data: { inQueue: true, waitedSeconds: 12, points: 100, windowPoints: 50 } };
    await bas(r, 'clash-kuyruga-gir');
    expect(say(ag, 'POST /clashes/queue')).toBe(1);
    expect(metinVar(r, 'SEARCHING')).toBe(true);
    expect(metinVar(r, '12s · ±50')).toBe(true);
    expect(metinVar(r, 'LEAVE THE QUEUE')).toBe(true);
  });

  test('sunucu bir sayıyı atlarsa "0s · ±0" uydurulmaz', async () => {
    ag.yanitlar['GET /clashes/queue'] = { data: { inQueue: true, waitedSeconds: 3 } };
    const a = await kur(LONCA_ROTA.clashLobi);
    expect(metinVar(a.r, '3s')).toBe(true);
    expect(a.r.root.findAll(n => typeof n.props.children === 'string' && n.props.children.includes('±'))).toHaveLength(0);
    await temizle();
    ag.yanitlar['GET /clashes/queue'] = { data: { inQueue: true } };
    const b = await kur(LONCA_ROTA.clashLobi);
    expect(metinVar(b.r, 'SEARCHING')).toBe(true);
    expect(var_(b.r, 'clash-kuyruk-olculen')).toBe(false);
  });

  test('yoklama YOK; kuyruktayken 10 sn yedek (eşleştirme o uçta koşar)', async () => {
    jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick'] });
    const { r } = await kur(LONCA_ROTA.clashLobi);
    const once = say(ag, 'GET /clashes/queue');
    await act(async () => {
      jest.advanceTimersByTime(5 * 60_000);
    });
    await bekle();
    expect(say(ag, 'GET /clashes/queue')).toBe(once); // dışarıdayken saat sormaz
    expect(say(ag, 'GET /clashes')).toBe(1);
    ag.yanitlar['GET /clashes/queue'] = { data: { inQueue: true, waitedSeconds: 1, windowPoints: 25 } };
    ag.yanitlar['POST /clashes/queue'] = { data: { queued: true, points: 100 } };
    await bas(r, 'clash-kuyruga-gir');
    const girince = say(ag, 'GET /clashes/queue');
    await act(async () => {
      jest.advanceTimersByTime(KUYRUK_YEDEGI_MS);
    });
    await bekle();
    expect(say(ag, 'GET /clashes/queue')).toBe(girince + 1);
    // Çıkınca yedek durur.
    ag.yanitlar['DELETE /clashes/queue'] = { data: { removed: true } };
    await bas(r, 'clash-kuyruktan-cik');
    // react-query bildirimleri setTimeout(0) ile toplanır; sahte saatte elle akıtılır.
    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    await bekle();
    expect(metinVar(r, 'ENTER THE QUEUE')).toBe(true);
    const cikinca = say(ag, 'GET /clashes/queue');
    await act(async () => {
      jest.advanceTimersByTime(3 * KUYRUK_YEDEGI_MS);
    });
    await bekle();
    expect(say(ag, 'GET /clashes/queue')).toBe(cikinca);
  });

  test('`matched` dürtüsü maça götürür ve kuyruk "değil" olur', async () => {
    ag.yanitlar['GET /clashes/queue'] = { data: { inQueue: true, waitedSeconds: 30, windowPoints: 75 } };
    ag.yanitlar['GET /clashes/m9'] = { data: gorunum({ id: 'm9' }) };
    const { r } = await kur(LONCA_ROTA.clashLobi);
    expect(metinVar(r, 'SEARCHING')).toBe(true);
    await durt({ userId: 'u', clashId: 'm9', reason: 'matched', turn: 1, status: 'ACTIVE' });
    expect(var_(r, 'lonca-clash-mac')).toBe(true);
    expect(say(ag, 'GET /clashes/m9')).toBeGreaterThan(0);
  });

  test('açık maçlar sunucu şeklinden; "YOUR MOVE" yalnız görünüm okunduysa ve teslim edilmediyse', async () => {
    ag.yanitlar['GET /clashes'] = {
      data: [
        { id: 'm1', status: 'ACTIVE', turn: 2, raises: 0, playerAId: 'u', playerBId: 'v' },
        { id: 'm2', status: 'ACTIVE', turn: 4, raises: 1, playerAId: 'u', playerBId: 'w' },
        { id: 'm3', status: 'ACTIVE', turn: 1, raises: 0, playerAId: 'x', playerBId: 'u' },
      ],
    };
    ag.yanitlar['GET /clashes/m1'] = { data: gorunum() };
    ag.yanitlar['GET /clashes/m2'] = { data: gorunum({ id: 'm2', turn: 4, youSubmitted: true }) };
    ag.yanitlar['GET /clashes/m3'] = { error: { message: 'boom', status: 500 } };
    const { r } = await kur(LONCA_ROTA.clashLobi);
    expect(var_(r, 'clash-aktif-maclar')).toBe(true);
    expect(metinVar(r, '2/6')).toBe(true);
    expect(metinVar(r, '4/6')).toBe(true);
    expect(var_(r, 'clash-sira-sende-m1')).toBe(true);
    expect(var_(r, 'clash-sira-sende-m2')).toBe(false);
    expect(var_(r, 'clash-sira-sende-m3')).toBe(false); // okunamadı → uydurulmaz
  });

  test('sıralama ilk 20; kuyruk hatası sunucunun cümlesiyle yazılır', async () => {
    ag.yanitlar['GET /clashes/ladder'] = {
      data: Array.from({ length: 25 }, (_, i) => ({ userId: `oyuncu-${String(i).padStart(4, '0')}`, points: 200 - i, wins: 0, losses: 0, draws: 0, retreats: 0 })),
    };
    ag.yanitlar['GET /clashes/queue'] = { error: { message: 'Clash is not available', status: 404 } };
    const { r } = await kur(LONCA_ROTA.clashLobi);
    expect(var_(r, 'clash-sira-20')).toBe(true);
    expect(var_(r, 'clash-sira-21')).toBe(false);
    expect(metinVar(r, 'oyuncu-0')).toBe(true); // userId'nin ilk 8'i (iOS `prefix(8)`)
    expect(metinVar(r, 'Clash is not available')).toBe(true);
  });
});

describe('maç tahtası', () => {
  const ac = async (v: object = gorunum()) => {
    ag.yanitlar['GET /clashes/m1'] = { data: v };
    return kur(LONCA_ROTA.clashMaci, { clashId: 'm1' });
  };

  test('görünüm gelmeden "Reading the board…"', async () => {
    ag.yanitlar['GET /clashes/m1'] = () => ({ error: { message: 'x', status: 500 } });
    const { r } = await kur(LONCA_ROTA.clashMaci, { clashId: 'm1' });
    expect(metinVar(r, 'Reading the board…')).toBe(true);
  });

  test('şerit: tur, bahis RP (para değil), kendi puanın', async () => {
    const { r } = await ac();
    expect(metinVar(r, '2/6')).toBe(true);
    expect(metinVar(r, '2 RP')).toBe(true);
    expect(metinVar(r, 'YOUR RANK · 7 RP')).toBe(true);
  });

  test('açılmamış alan "SEALED", etkisiz alan "OPEN" — ikisi aynı çizilmez', async () => {
    const { r } = await ac();
    expect(metinVar(r, 'OPEN')).toBe(true);
    expect(metinVar(r, 'No rule here. The cards speak alone.')).toBe(true);
    expect(r.root.findAll(n => n.props.testID === 'clash-etki-1' && typeof n.type === 'string').length).toBe(1);
    expect(metinVar(r, 'SEALED')).toBe(true);
  });

  test('güç katalogdan; katalogda olmayan kart "—" (sıfır değil)', async () => {
    const { r } = await ac();
    const sen = r.root.find(n => n.props.testID === 'clash-sen-0' && typeof n.type === 'string');
    const rakip = r.root.find(n => n.props.testID === 'clash-rakip-0' && typeof n.type === 'string');
    const yazilar = (n: typeof sen) => n.findAll(x => typeof x.props.children === 'string').map(x => x.props.children);
    expect(yazilar(sen)).toContain('4');
    expect(yazilar(rakip)).toContain('—');
    expect(yazilar(rakip)).not.toContain('0');
  });

  test('seç → alana koy → teslim: gövde yalnız niyet; başarıda seçim sıfırlanır', async () => {
    const { r } = await ac();
    ag.yanitlar['POST /clashes/m1/turn'] = { data: { turn: 2, revealed: false, status: 'ACTIVE' } };
    await bas(r, 'clash-kart-clash.card.tap');
    expect(metinVar(r, 'Now tap a field to place it.')).toBe(true);
    await bas(r, 'clash-alan-1');
    expect(metinVar(r, 'FIELD 2')).toBe(true);
    await bas(r, 'clash-teslim');
    const c = ag.cagrilar.find(x => x.anahtar === 'POST /clashes/m1/turn');
    expect(c?.govde).toEqual({ moves: [{ cardKey: 'clash.card.tap', slot: 1 }] });
    expect(var_(r, 'clash-yerlesti-clash.card.tap')).toBe(false);
  });

  test('boş teslim meşru (pas), kural istemcide denetlenmez', async () => {
    const { r } = await ac();
    ag.yanitlar['POST /clashes/m1/turn'] = { data: { turn: 2 } };
    expect(metinVar(r, 'Committing nothing is a move. Passing is allowed.')).toBe(true);
    await bas(r, 'clash-teslim');
    expect(ag.cagrilar.find(x => x.anahtar === 'POST /clashes/m1/turn')?.govde).toEqual({ moves: [] });
  });

  test('sunucu reddi sunucunun cümlesiyle', async () => {
    const { r } = await ac();
    ag.yanitlar['POST /clashes/m1/turn'] = { error: { message: 'Not enough energy', status: 400, code: 'CLASH_NOT_ENOUGH_ENERGY' } };
    await bas(r, 'clash-teslim');
    expect(metinVar(r, 'Not enough energy')).toBe(true);
  });

  test('teslim edildiyse bekleme cümlesi, teslim düğmesi yok; yükseltme yalnız canRaise', async () => {
    const { r } = await ac(gorunum({ youSubmitted: true, canRaise: false }));
    expect(metinVar(r, 'Committed. Waiting for your rival.')).toBe(true);
    expect(var_(r, 'clash-teslim')).toBe(false);
    expect(var_(r, 'clash-yukselt')).toBe(false);
    expect(var_(r, 'clash-cekil')).toBe(true);
  });

  test('çekilme bedeli sunucunun `yourRetreatCost`u, `stake` değil', async () => {
    const { r } = await ac(gorunum({ stake: 4, yourRetreatCost: 1 }));
    expect(metinVar(r, 'Retreating now costs 1 RP.')).toBe(true);
    expect(metinVar(r, 'Retreating now costs 4 RP.')).toBe(false);
  });

  test('yükselt / çekil → POST, sonra görünüm yeniden okunur', async () => {
    const { r } = await ac();
    ag.yanitlar['POST /clashes/m1/raise'] = { data: { raises: 1, stake: 4 } };
    ag.yanitlar['POST /clashes/m1/retreat'] = { data: { status: 'COMPLETED', lost: 1 } };
    const once = say(ag, 'GET /clashes/m1');
    await bas(r, 'clash-yukselt');
    expect(say(ag, 'POST /clashes/m1/raise')).toBe(1);
    expect(say(ag, 'GET /clashes/m1')).toBe(once + 1);
    await bas(r, 'clash-cekil');
    expect(say(ag, 'POST /clashes/m1/retreat')).toBe(1);
  });

  test('bitti: kazanan sunucudan; beraberlik ve ödül', async () => {
    const a = await ac(gorunum({ status: 'COMPLETED', winnerId: null, stakeAwarded: 0 }));
    expect(metinVar(a.r, 'Drawn. Neither rank moved.')).toBe(true);
    expect(metinVar(a.r, '0 RP')).toBe(true);
    expect(var_(a.r, 'clash-el')).toBe(false);
    await temizle();
    const b = await ac(gorunum({ status: 'COMPLETED', winnerId: 'u', stakeAwarded: 4 }));
    expect(metinVar(b.r, 'Decided. The server counted the board.')).toBe(true);
    expect(metinVar(b.r, '4 RP')).toBe(true);
  });

  test('dürtü: bu maçınki tahtayı okutur, başka maçınki okutmaz; tur değişince seçim sıfırlanır', async () => {
    const { r } = await ac();
    await bas(r, 'clash-kart-clash.card.tap');
    await bas(r, 'clash-alan-2');
    expect(metinVar(r, 'FIELD 3')).toBe(true);
    const once = say(ag, 'GET /clashes/m1');
    await durt({ userId: 'u', clashId: 'baska', reason: 'opponentSubmitted', turn: 2, status: 'ACTIVE' });
    expect(say(ag, 'GET /clashes/m1')).toBe(once);
    ag.yanitlar['GET /clashes/m1'] = { data: gorunum({ turn: 3 }) };
    await durt({ userId: 'u', clashId: 'm1', reason: 'turnRevealed', turn: 3, status: 'ACTIVE' });
    expect(say(ag, 'GET /clashes/m1')).toBe(once + 1);
    expect(metinVar(r, '3/6')).toBe(true);
    expect(metinVar(r, 'FIELD 3')).toBe(false);
  });
});
