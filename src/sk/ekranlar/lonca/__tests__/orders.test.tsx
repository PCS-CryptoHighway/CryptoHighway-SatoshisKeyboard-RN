/**
 * A-20 · ORDER HUB — gerçek navigator + react-query; ağ sahte (Server şekli).
 * Ölçülen: mühürlü / üye değil / üye üç hâli · az nüfus ifşa edilmez ·
 * ZERO LAW (katkı, sıra, kişi başı) · yükümlülük satırı · aciliyet yalnız
 * sunucunun gerçek kapanışıyla · Vanguard solo/komşu · SALUTE (kendi anına
 * düğme yok, sayı sunucudan, kota sebebi) · zafer töreni haftada bir · dönüş
 * anlatısı yalnız gerçek farkla · Crest salonu · saat yoklaması yok.
 */
import { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ subscribeMessages: () => () => undefined }),
}));

import { agCevabi, bas, bekle, bekleKadar, kur, metinVar, say, temizle, var_, yeniAg, type Ag } from '../test-yardim/yardimci';
import { LONCA_ROTA } from '../rotaAdlari';
import { __donusOturumunuSifirla, DONUS_ANAHTARLARI } from '../orders/useDonus';
import { ZAFER_ANAHTARI } from '../orders/useOrders';

let ag: Ag;
const simdiIso = () => new Date(Date.now() - 5 * 60_000).toISOString();

const standings = (ek: object = {}) => ({
  available: true,
  weekKey: '2026-09-28',
  orders: [
    { order: 'TEMPEST', points: 1200, members: 12, perCapita: 100 },
    { order: 'BUSHIDO', points: 900, members: 10, perCapita: 90 },
    { order: 'TETSU', points: 0, members: 0, perCapita: 0 },
  ],
  me: { order: 'TEMPEST', points: 300, rank: 2 },
  feed: [{ username: 'kestrel', kind: 'CHAIN', label: '7-CHAIN', at: simdiIso() }],
  vanguard: [
    { rank: 1, name: 'kestrel', points: 500, isMe: false },
    { rank: 2, name: 'me-player', points: 300, isMe: true },
  ],
  lastWin: null,
  crests: 0,
  ...ek,
});

const akis = (ek: object = {}) => ({
  available: true,
  feed: {
    items: [
      { id: 'e1', username: 'kestrel', kind: 'CHAIN', label: '7-CHAIN', at: simdiIso(), salutes: 3, saluted: false, mine: false },
      { id: 'e2', username: 'me-player', kind: 'DROP', label: 'RARE', at: simdiIso(), salutes: 0, saluted: false, mine: true },
    ],
    allowance: { cap: 5, earned: 2, spent: 0, remaining: 2, lfaRunsToday: 2 },
    witnessed: 1,
    ...ek,
  },
});

beforeEach(async () => {
  ag = yeniAg();
  mockAg.yanit = (y, p, g) => agCevabi(ag, y, p, g);
  __donusOturumunuSifirla();
  await AsyncStorage.clear();
  ag.yanitlar['GET /orders/standings'] = { data: standings() };
  ag.yanitlar['GET /orders/feed'] = { data: akis() };
});
afterEach(async () => {
  await temizle();
  jest.useRealTimers();
});

const ac = () => kur(LONCA_ROTA.orderHub);

describe('üç hâl', () => {
  test('sunucu kapalı (available:false) → mühürlü, ölü gri değil', async () => {
    ag.yanitlar['GET /orders/standings'] = { data: { available: false } };
    const { r } = await ac();
    expect(var_(r, 'orders-muhurlu')).toBe(true);
    expect(metinVar(r, 'Sealed.')).toBe(true);
    expect(var_(r, 'orders-icerik')).toBe(false);
  });

  test('üye değil → üç Order, katılma vaadi ve LFA kapısı', async () => {
    ag.yanitlar['GET /orders/standings'] = { data: standings({ me: null, vanguard: undefined, feed: undefined }) };
    const { r } = await ac();
    expect(metinVar(r, 'THE THREE ORDERS')).toBe(true);
    expect(metinVar(r, 'Earn a doctrine to join an Order.')).toBe(true);
    expect(var_(r, 'orders-katkin')).toBe(false);
    expect(var_(r, 'orders-crest')).toBe(false);
    await bas(r, 'orders-lfaya-git');
    expect(var_(r, 'lfa-mini')).toBe(true);
  });

  test('üye → halk adı, doktrin satırı, sayı yalnız ≥ 3', async () => {
    const { r } = await ac();
    expect(metinVar(r, 'THE STORMBORN')).toBe(true);
    expect(metinVar(r, "Don't measure the storm. Be the storm. — The Reader")).toBe(true);
    expect(metinVar(r, '12 STAND THIS WEEK')).toBe(true);
  });
});

describe('sayı biçimi (KARAR 52 i, R-K6b)', () => {
  const buyuk = () =>
    standings({
      me: { order: 'TEMPEST', points: 1500, rank: 2 },
      vanguard: [
        { rank: 1, name: 'kestrel', points: 4800, isMe: false },
        { rank: 2, name: 'me-player', points: 1500, isMe: true },
      ],
    });
  afterEach(() => {
    (jest.requireMock('i18next') as { language: string }).language = 'en';
  });
  test('TR: katkı puanı TR ayraç ve harfle; kodda sabit EN cümle EN sayıyla', async () => {
    (jest.requireMock('i18next') as { language: string }).language = 'tr';
    ag.yanitlar['GET /orders/standings'] = { data: buyuk() };
    const { r } = await ac();
    expect(metinVar(r, '1,5\u00A0B')).toBe(true);
    expect(metinVar(r, '1.5K')).toBe(false);
    expect(metinVar(r, 'kestrel is 3.3K ahead — close the gap.')).toBe(true);
  });
  test('EN: aynı ekran en-US', async () => {
    ag.yanitlar['GET /orders/standings'] = { data: buyuk() };
    const { r } = await ac();
    expect(metinVar(r, '1.5K')).toBe(true);
    expect(metinVar(r, '1,5\u00A0B')).toBe(false);
  });
});

describe('dürüstlük yasaları', () => {
  test('tek kişilik Order sayıyı ifşa etmez; nüfus iddiası susar', async () => {
    const s = standings();
    s.orders[0] = { order: 'TEMPEST', points: 300, members: 1, perCapita: 300 };
    ag.yanitlar['GET /orders/standings'] = { data: s };
    const { r } = await ac();
    expect(var_(r, 'orders-hero-sayi')).toBe(false);
    expect(metinVar(r, 'You hold the watch — the first to stand')).toBe(true);
    expect(metinVar(r, 'Every chain, every trade feeds the Stormborn. You are not alone.')).toBe(false);
    expect(
      metinVar(r, 'Every chain, every trade feeds the Stormborn. The hall is quiet this week — yours is the chain that fills it.'),
    ).toBe(true);
  });

  test('members ≥ 2 iken "You are not alone" kanıtlı', async () => {
    const { r } = await ac();
    expect(metinVar(r, 'Every chain, every trade feeds the Stormborn. You are not alone.')).toBe(true);
  });

  test('ZERO LAW: puansız Order, katkısız ve sırasız üye', async () => {
    ag.yanitlar['GET /orders/standings'] = { data: standings({ me: { order: 'TEMPEST', points: 0, rank: null } }) };
    const { r } = await ac();
    expect(metinVar(r, 'NOT YET / member')).toBe(true);
    expect(metinVar(r, '100 / member')).toBe(true);
    expect(metinVar(r, 'NOT YET')).toBe(true);
    expect(metinVar(r, 'UNSEALED')).toBe(true);
    expect(metinVar(r, '0')).toBe(false);
  });

  test('yükümlülük satırı sunucunun sırasından', async () => {
    const { r } = await ac();
    expect(metinVar(r, 'Leading by 10 / member. Hold the line.')).toBe(true);
  });

  test('aciliyet: settlementAt yoksa YOK; gerçek kapanış ≤ 48 sa + yakın yarış varsa VAR', async () => {
    const a = await ac();
    expect(var_(a.r, 'orders-aciliyet')).toBe(false);
    await temizle();
    __donusOturumunuSifirla();
    ag.yanitlar['GET /orders/standings'] = {
      data: standings({ settlementAt: new Date(Date.now() + 9 * 3600_000 + 60_000).toISOString() }),
    };
    const b = await ac();
    expect(var_(b.r, 'orders-aciliyet')).toBe(true);
    expect(metinVar(b.r, 'HOLD THE CREST')).toBe(true);
    expect(metinVar(b.r, 'CLOSES IN 9H')).toBe(true);
    expect(metinVar(b.r, 'the Still Hand are %10 behind — hold the line, the week closes soon.')).toBe(true);
  });

  test('aciliyet: Server-3 `settlementAt: null` (türetilemedi) → kart YOK, uydurma geri sayım yok', async () => {
    ag.yanitlar['GET /orders/standings'] = { data: standings({ settlementAt: null }) };
    const { r } = await ac();
    expect(var_(r, 'orders-aciliyet')).toBe(false);
    expect(metinVar(r, 'HOLD THE CREST')).toBe(false);
  });
});

describe('Vanguard', () => {
  test('komşu rakip yalnız gerçek farkla', async () => {
    const { r } = await ac();
    expect(metinVar(r, 'VANGUARD · THIS WEEK')).toBe(true);
    expect(metinVar(r, 'kestrel is 200 ahead — close the gap.')).toBe(true);
  });
  test('tek giriş benimse "nöbet" dili, taç yok', async () => {
    ag.yanitlar['GET /orders/standings'] = { data: standings({ vanguard: [{ rank: 1, name: 'me-player', points: 300, isMe: true }] }) };
    const { r } = await ac();
    expect(metinVar(r, 'YOUR WATCH · THIS WEEK')).toBe(true);
    expect(var_(r, 'orders-vanguard-komsu')).toBe(false);
  });
});

describe('SALUTE', () => {
  test('canlı uç yoksa standings akışı aynen; jest yok, rozet yok', async () => {
    ag.yanitlar['GET /orders/feed'] = { error: { message: 'down', status: 500 } };
    const { r } = await ac();
    expect(var_(r, 'orders-an')).toBe(true);
    expect(var_(r, 'orders-salute-rozet')).toBe(false);
    expect(r.root.findAll(n => String(n.props.testID ?? '').startsWith('orders-selamla-'))).toHaveLength(0);
  });

  test('kendi anına düğme yok; sayı SUNUCUDAN (iyimser +1 yok)', async () => {
    const { r } = await ac();
    expect(metinVar(r, '2 SALUTES LEFT')).toBe(true);
    expect(metinVar(r, '1 of your people saw your mark')).toBe(true);
    expect(var_(r, 'orders-benim-an-e2')).toBe(true);
    expect(var_(r, 'orders-selamla-e2')).toBe(false);
    ag.yanitlar['POST /orders/feed/e1/salute'] = {
      data: { feedEventId: 'e1', salutes: 5, saluted: true, fresh: true, allowance: { cap: 5, earned: 2, spent: 1, remaining: 1, lfaRunsToday: 2 } },
    };
    await bas(r, 'orders-selamla-e1');
    expect(say(ag, 'POST /orders/feed/e1/salute')).toBe(1);
    expect(metinVar(r, '5')).toBe(true);
    expect(metinVar(r, '4')).toBe(false);
    expect(metinVar(r, '1 SALUTE LEFT')).toBe(true);
  });

  test('kota reddi sessiz değil: sebep yazılır, rozet "EARNED IN LFA", akış yeniden okunur', async () => {
    const { r } = await ac();
    ag.yanitlar['POST /orders/feed/e1/salute'] = { error: { message: 'No quota', status: 403, code: 'SALUTE_NO_QUOTA' } };
    ag.yanitlar['GET /orders/feed'] = { data: akis({ allowance: { cap: 5, earned: 0, spent: 0, remaining: 0, lfaRunsToday: 0 } }) };
    const once = say(ag, 'GET /orders/feed');
    await bas(r, 'orders-selamla-e1');
    expect(say(ag, 'GET /orders/feed')).toBe(once + 1);
    expect(metinVar(r, 'EARNED IN LFA')).toBe(true);
    expect(metinVar(r, 'Witness is earned in LFA — run a session to salute your people.')).toBe(true);
  });
});

describe('tören · dönüş · Crest', () => {
  test('zafer töreni haftada bir (iOS anahtarı)', async () => {
    ag.yanitlar['GET /orders/standings'] = { data: standings({ lastWin: { weekKey: '2026-09-21', order: 'TEMPEST' }, crests: 1 }) };
    const a = await ac();
    await bekleKadar(() => var_(a.r, 'orders-zafer'));
    expect(var_(a.r, 'orders-zafer')).toBe(true);
    expect(metinVar(a.r, '◇  THE STORMBORN RISE  ◇')).toBe(true);
    expect(await AsyncStorage.getItem(ZAFER_ANAHTARI)).toBe('2026-09-21');
    await bas(a.r, 'orders-zafer-gir');
    expect(var_(a.r, 'orders-zafer')).toBe(false);
    await temizle();
    const b = await ac();
    await bekleKadar(() => false, 10);
    expect(var_(b.r, 'orders-zafer')).toBe(false);
  });

  test('dönüş: ilk ziyaret tohumlar, anlatı yok', async () => {
    const { r } = await ac();
    await bekleKadar(() => false, 10);
    expect(var_(r, 'orders-donus')).toBe(false);
    expect(await AsyncStorage.getItem(DONUS_ANAHTARLARI.puan)).toBe('1200');
    expect(await AsyncStorage.getItem(DONUS_ANAHTARLARI.sira)).toBe('2');
  });

  test('dönüş: üç gün sonra gerçek deltalar', async () => {
    await AsyncStorage.multiSet([
      [DONUS_ANAHTARLARI.gorulme, String((Date.now() - 3 * 86400_000 - 60_000) / 1000)],
      [DONUS_ANAHTARLARI.puan, '1000'],
      [DONUS_ANAHTARLARI.uye, '12'],
      [DONUS_ANAHTARLARI.hafta, '2026-09-28'],
      [DONUS_ANAHTARLARI.crest, '0'],
      [DONUS_ANAHTARLARI.sira, '2'],
    ]);
    const { r } = await ac();
    await bekleKadar(() => var_(r, 'orders-donus'));
    expect(var_(r, 'orders-donus')).toBe(true);
    expect(metinVar(r, 'THE STORMBORN RETURN') || metinVar(r, 'the Stormborn RETURN')).toBe(true);
    expect(metinVar(r, 'Away 3 days · your Order stood without you')).toBe(true);
    expect(metinVar(r, 'The collective pressed on — +200 discipline earned without you.')).toBe(true);
  });

  test('Crest salonu: 0 → boş kaide; 3 → üç jeton', async () => {
    const a = await ac();
    expect(var_(a.r, 'orders-crest-bos')).toBe(true);
    expect(metinVar(a.r, 'Win a Convergence to claim your first Crest')).toBe(true);
    await temizle();
    __donusOturumunuSifirla();
    ag.yanitlar['GET /orders/standings'] = { data: standings({ crests: 3, lastWin: { weekKey: '2026-09-21', order: 'TEMPEST' } }) };
    await AsyncStorage.setItem(ZAFER_ANAHTARI, '2026-09-21');
    const b = await ac();
    expect(metinVar(b.r, '3 Convergences won — yours to keep')).toBe(true);
    expect(var_(b.r, 'orders-crest-bos')).toBe(false);
  });
});

test('saat yoklaması yok (react-query 3 dk varsayılanı bu sorgularda kapalı)', async () => {
  jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick'] });
  const { r } = await ac();
  // react-query bildirimleri setTimeout(0): ilk okumaların zinciri (standings → akış) sahte saatte akıtılır.
  for (let i = 0; i < 3; i++) {
    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    await bekle();
  }
  expect(var_(r, 'orders-akis')).toBe(true);
  expect(say(ag, 'GET /orders/feed')).toBe(1);
  const s = say(ag, 'GET /orders/standings');
  const f = say(ag, 'GET /orders/feed');
  await act(async () => {
    jest.advanceTimersByTime(10 * 60_000);
  });
  await bekle();
  expect(say(ag, 'GET /orders/standings')).toBe(s);
  expect(say(ag, 'GET /orders/feed')).toBe(f);
});
