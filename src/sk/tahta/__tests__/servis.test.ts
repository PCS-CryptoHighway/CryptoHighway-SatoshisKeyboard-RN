/**
 * BOARDS servisi (Blok 110): üç uç, iOS DTO çözümü ve dürüst hâl sınıflaması
 * (iOS `SKKulvarTahtasiServisi.sinifla` · `SKKesimKayitlariServisi.sinifla` ·
 * `SKM3KokSiniflama`). Ağ katmanı ikizle değişir; gerçek ağ yok.
 */
import * as servis from '../servis';
import { kesimGecmisiCoz, kokKapisiCoz, kulvarTahtasiCoz } from '../tipler';

const mockGet = jest.fn();
let mockBagli = true;

jest.mock('../../../services/apiClient', () => ({
  apiClient: { get: (...a: unknown[]) => mockGet(...a) },
}));
let mockOturumsuz = false;
jest.mock('../../piyasa/baglanti', () => ({ baglanabilir: () => mockBagli, oturumsuz: () => mockOturumsuz }));

const ok = <T>(data: T) => ({ data, error: undefined });
const hata = (status: number, code?: string) => ({ data: undefined, error: { status, code, message: 'x' } });

const satir = (rank: number, ek: Record<string, unknown> = {}) => ({
  rank,
  userId: `u${rank}`,
  handle: `oyuncu${rank}`,
  score: 10 - rank,
  you: false,
  reward: { key: 0, h2o: 2.5, gold: 1.25 },
  ...ek,
});
const tahta = (ek: Record<string, unknown> = {}) => ({
  lane: 'play',
  lanes: ['play', 'arcade'],
  window: 'today',
  windowStart: '2026-10-08T00:00:00.000Z',
  cutoffAt: '2026-10-09T00:00:00.000Z',
  frozen: false,
  source: 'play',
  players: 2,
  rows: [satir(1), satir(2)],
  me: null,
  ...ek,
});
const kayit = (ek: Record<string, unknown> = {}) => ({
  windowStart: '2026-10-07T00:00:00.000Z',
  cutoffAt: '2026-10-08T00:00:00.000Z',
  lines: [{ lane: 'tradeAvg', label: 'Ranked · trade PnL average', rank: 3 }],
  totalKeyUnits: '12048000000',
  h2o: 24.1,
  goldPaid: 12,
  summary: 'EN only',
  ...ek,
});

beforeEach(() => {
  mockGet.mockReset();
  mockBagli = true;
  mockOturumsuz = false;
});

describe('uçlar', () => {
  it('tablo: ilk açılışta `lane` gönderilmez, seçimde `lane` sorgusu', async () => {
    mockGet.mockResolvedValue(ok(tahta()));
    await servis.tahtaOku();
    await servis.tahtaOku('weeklyTradeAvg');
    expect(mockGet.mock.calls).toEqual([
      ['/sk/boards', undefined],
      ['/sk/boards', { params: { lane: 'weeklyTradeAvg' } }],
    ]);
  });

  it('kök kapısı `/sk/boards/me`, kayıtlar `/sk/cutoff/history`', async () => {
    mockGet.mockResolvedValue(ok({ lanes: [] }));
    await servis.kokKapisiOku();
    mockGet.mockResolvedValue(ok({ records: [], nextCursor: null }));
    await servis.kesimGecmisiOku();
    expect(mockGet.mock.calls.map(c => c[0])).toEqual(['/sk/boards/me', '/sk/cutoff/history']);
  });

  it('adres/oturum yoksa istek KURULMAZ → OFFLINE (üç uçta da)', async () => {
    mockBagli = false;
    expect(await servis.tahtaOku()).toEqual({ tur: 'offline' });
    expect(await servis.kesimGecmisiOku()).toEqual({ tur: 'offline' });
    expect(await servis.kokKapisiOku()).toBe('offline');
    expect(mockGet).not.toHaveBeenCalled();
  });

  // X47 (iOS `guard SKM3Istemci.istenebilir else { hal = SKM3Istemci.oturumsuz ? .hesap : .offline }`, KARAR 93).
  it('adres var ama oturum yok → hesap (üç uçta da), istek KURULMAZ', async () => {
    mockBagli = false;
    mockOturumsuz = true;
    expect(await servis.tahtaOku()).toEqual({ tur: 'hesap' });
    expect(await servis.kesimGecmisiOku()).toEqual({ tur: 'hesap' });
    expect(await servis.kokKapisiOku()).toBe('hesap');
    expect(mockGet).not.toHaveBeenCalled();
  });
});

describe('tablo hâlleri (iOS `SKKulvarTahtasiServisi.sinifla`)', () => {
  it('200 → tablo; satır ödülü sunucunun `reward`ı', async () => {
    mockGet.mockResolvedValue(ok(tahta()));
    const h = await servis.tahtaOku();
    expect(h.tur).toBe('tahta');
    if (h.tur === 'tahta') {
      expect(h.veri.rows[0].reward).toEqual({ key: 0, h2o: 2.5, gold: 1.25 });
      expect(h.veri.me).toBeUndefined();
    }
  });

  it('404 LANE_NOT_INSTALLED → kurulmamış · 404 → kapalı · hesap kodları → hesap · 429 → sınırlı · 4xx → ret · 500/ağ → OFFLINE', async () => {
    mockGet.mockResolvedValueOnce(hata(404, 'LANE_NOT_INSTALLED'));
    expect(await servis.tahtaOku('team')).toEqual({ tur: 'kurulmamis' });
    mockGet.mockResolvedValueOnce(hata(404));
    expect(await servis.tahtaOku()).toEqual({ tur: 'kapali' });
    mockGet.mockResolvedValueOnce(hata(409, 'ACCOUNT_REQUIRED'));
    expect(await servis.tahtaOku()).toEqual({ tur: 'hesap' });
    mockGet.mockResolvedValueOnce(hata(401));
    expect(await servis.tahtaOku()).toEqual({ tur: 'hesap' });
    mockGet.mockResolvedValueOnce(hata(403, 'ACCOUNT_LINK_REQUIRED'));
    expect(await servis.tahtaOku()).toEqual({ tur: 'hesap' });
    mockGet.mockResolvedValueOnce(hata(429));
    expect(await servis.tahtaOku()).toEqual({ tur: 'sinirli' });
    mockGet.mockResolvedValueOnce(hata(400));
    expect(await servis.tahtaOku()).toEqual({ tur: 'istekReddi' });
    mockGet.mockResolvedValueOnce(hata(409, 'BASKA'));
    expect(await servis.tahtaOku()).toEqual({ tur: 'istekReddi' });
    mockGet.mockResolvedValueOnce(hata(500));
    expect(await servis.tahtaOku()).toEqual({ tur: 'offline' });
    mockGet.mockImplementationOnce(() => {
      throw new TypeError('Invalid URL');
    });
    expect(await servis.tahtaOku()).toEqual({ tur: 'offline' });
  });

  it('çözülemeyen 200 → OKUNAMADI (offline DEĞİL: sunucu cevap verdi)', async () => {
    mockGet.mockResolvedValueOnce(ok({ lane: 'play' }));
    expect(await servis.tahtaOku()).toEqual({ tur: 'okunamadi' });
    mockGet.mockResolvedValueOnce(ok(undefined));
    expect(await servis.tahtaOku()).toEqual({ tur: 'okunamadi' });
  });
});

describe('DTO çözümü (iOS Decodable: zorunlu alan eksikse cevap düşer)', () => {
  it('ödülsüz satır geçerli; bozuk ödül tüm cevabı düşürür', () => {
    expect(kulvarTahtasiCoz(tahta({ rows: [satir(1, { reward: undefined })] }))?.rows[0].reward).toBeUndefined();
    expect(kulvarTahtasiCoz(tahta({ rows: [satir(1, { reward: { key: 0, h2o: 1 } })] }))).toBeUndefined();
  });

  it('Int alanı kesirli gelirse düşer (rank · key · players)', () => {
    expect(kulvarTahtasiCoz(tahta({ rows: [satir(1.5)] }))).toBeUndefined();
    expect(kulvarTahtasiCoz(tahta({ rows: [satir(1, { reward: { key: 0.5, h2o: 0, gold: 0 } })] }))).toBeUndefined();
    expect(kulvarTahtasiCoz(tahta({ players: 2.5 }))).toBeUndefined();
  });

  it('`me` satırı ilk 100 dışındaysa da okunur', () => {
    expect(kulvarTahtasiCoz(tahta({ me: satir(140, { you: true }) }))?.me?.rank).toBe(140);
  });

  it('zorunlu alan eksik → düşer (lanes · cutoffAt · frozen · handle)', () => {
    const eksik = (alan: string) => {
      const t: Record<string, unknown> = tahta();
      delete t[alan];
      return t;
    };
    const lanesiz = eksik('lanes');
    const kesimsiz = eksik('cutoffAt');
    const donmasiz = eksik('frozen');
    expect(kulvarTahtasiCoz(lanesiz)).toBeUndefined();
    expect(kulvarTahtasiCoz(kesimsiz)).toBeUndefined();
    expect(kulvarTahtasiCoz(donmasiz)).toBeUndefined();
    expect(kulvarTahtasiCoz(tahta({ rows: [satir(1, { handle: 7 })] }))).toBeUndefined();
  });

  it('kesim kaydı: sıra yoksa `rank` boş; `goldPaid` tam sayı; `summary` taşınmaz', () => {
    const g = kesimGecmisiCoz({ records: [kayit({ lines: [{ lane: 'play', label: 'Fun', rank: null }] })], nextCursor: null });
    expect(g?.records[0].lines[0].rank).toBeUndefined();
    expect(g?.nextCursor).toBeUndefined();
    expect(Object.keys(g?.records[0] ?? {})).not.toContain('summary');
    expect(kesimGecmisiCoz({ records: [kayit({ goldPaid: 1.5 })], nextCursor: null })).toBeUndefined();
    expect(kesimGecmisiCoz({ records: [kayit({ totalKeyUnits: 12 })], nextCursor: null })).toBeUndefined();
  });
});

describe('kesim kayıtları hâlleri (iOS `SKKesimKayitlariServisi.sinifla`)', () => {
  it('200 → kayıtlar (boş liste de kayıtlar) · 404 → kapalı · çözülemez → okunamadı · ağ → OFFLINE', async () => {
    mockGet.mockResolvedValueOnce(ok({ records: [kayit()], nextCursor: '1' }));
    expect((await servis.kesimGecmisiOku()).tur).toBe('kayitlar');
    mockGet.mockResolvedValueOnce(ok({ records: [], nextCursor: null }));
    expect(await servis.kesimGecmisiOku()).toEqual({ tur: 'kayitlar', kayitlar: [] });
    mockGet.mockResolvedValueOnce(hata(404));
    expect(await servis.kesimGecmisiOku()).toEqual({ tur: 'kapali' });
    mockGet.mockResolvedValueOnce(ok({ records: 'x' }));
    expect(await servis.kesimGecmisiOku()).toEqual({ tur: 'okunamadi' });
    mockGet.mockResolvedValueOnce(hata(503));
    expect(await servis.kesimGecmisiOku()).toEqual({ tur: 'offline' });
    mockGet.mockResolvedValueOnce(hata(401));
    expect(await servis.kesimGecmisiOku()).toEqual({ tur: 'hesap' });
    mockGet.mockResolvedValueOnce(hata(429));
    expect(await servis.kesimGecmisiOku()).toEqual({ tur: 'sinirli' });
    mockGet.mockResolvedValueOnce(hata(422));
    expect(await servis.kesimGecmisiOku()).toEqual({ tur: 'istekReddi' });
  });
});

describe('kök kapısı (iOS `SKM3KokSiniflama` · `SKM3KokUcu.boards`)', () => {
  it('oyuncusu olan kulvar → açık; yoksa boş; 404 → kapalı; ağ → OFFLINE', async () => {
    mockGet.mockResolvedValueOnce(ok({ lanes: [{ lane: 'play', players: 0 }, { lane: 'arcade', players: 3 }] }));
    expect(await servis.kokKapisiOku()).toBe('acik');
    mockGet.mockResolvedValueOnce(ok({ lanes: [{ lane: 'play', players: 0 }] }));
    expect(await servis.kokKapisiOku()).toBe('bos');
    mockGet.mockResolvedValueOnce(hata(404));
    expect(await servis.kokKapisiOku()).toBe('kapali');
    mockGet.mockResolvedValueOnce(hata(401));
    expect(await servis.kokKapisiOku()).toBe('hesap');
    mockGet.mockResolvedValueOnce(hata(429));
    expect(await servis.kokKapisiOku()).toBe('sinirli');
    mockGet.mockResolvedValueOnce(hata(400));
    expect(await servis.kokKapisiOku()).toBe('istekReddi');
    mockGet.mockResolvedValueOnce(hata(503));
    expect(await servis.kokKapisiOku()).toBe('offline');
  });

  it('çözülemeyen 200 "sunucu cevap verdi" demektir → açık (iOS `APIError.decoding`)', () => {
    expect(kokKapisiCoz('<html>')).toBe('acik');
    expect(kokKapisiCoz({})).toBe('bos');
  });
});
