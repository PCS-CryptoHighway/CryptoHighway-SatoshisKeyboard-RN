/**
 * Piyasa servisi (A-25): bağlantı kapısı, yol + gövde, hata sınıflama.
 * Ağ katmanı (`apiClient`) ikizle değiştirilir; gerçek ağ yok.
 */
import * as servis from '../servis';

const mockGet = jest.fn();
const mockPost = jest.fn();
const mockDelete = jest.fn();
let mockBagli = true;

jest.mock('../../../services/apiClient', () => ({
  apiClient: {
    get: (...a: unknown[]) => mockGet(...a),
    post: (...a: unknown[]) => mockPost(...a),
    delete: (...a: unknown[]) => mockDelete(...a),
  },
}));
let mockOturumsuz = false;
jest.mock('../baglanti', () => ({ baglanabilir: () => mockBagli, oturumsuz: () => mockOturumsuz }));

const ok = <T>(data: T) => ({ data, error: undefined });

beforeEach(() => {
  mockGet.mockReset();
  mockPost.mockReset();
  mockDelete.mockReset();
  mockBagli = true;
  mockOturumsuz = false;
});

describe('bağlantı kapısı', () => {
  it('adres/oturum yoksa istek KURULMAZ → ulasilamadi (OFFLINE)', async () => {
    mockBagli = false;
    await expect(servis.enstrumanlar()).rejects.toMatchObject({ tur: 'ulasilamadi' });
    expect(mockGet).not.toHaveBeenCalled();
  });

  // X46 (iOS `SKM3Istemci.oturumsuz`, KARAR 93): adres var, yerel oturum yok → hesap bağlanmalı; OFFLINE yalan olur.
  it('adres var ama oturum yok → hesapGerekli; istek yine KURULMAZ', async () => {
    mockBagli = false;
    mockOturumsuz = true;
    await expect(servis.enstrumanlar()).rejects.toMatchObject({ tur: 'hesapGerekli' });
    await expect(servis.klines('BTC', '1h', 40)).rejects.toMatchObject({ tur: 'hesapGerekli' });
    expect(mockGet).not.toHaveBeenCalled();
  });

  it('istemci fırlatırsa (taban adres yok) → ulasilamadi, uydurma yok', async () => {
    mockGet.mockImplementation(() => {
      throw new TypeError('Invalid URL');
    });
    await expect(servis.lansmanAkisi()).rejects.toMatchObject({ tur: 'ulasilamadi' });
  });

  it('boş gövde (204) veri sayılmaz', async () => {
    mockGet.mockResolvedValue({ data: undefined, error: undefined });
    await expect(servis.board()).rejects.toMatchObject({ tur: 'ulasilamadi' });
  });
});

describe('yollar ve gövdeler (iOS SKPiyasaServisi birebir)', () => {
  it('okumalar', async () => {
    mockGet.mockResolvedValue(ok({}));
    await servis.lansmanAkisi();
    await servis.lansmanDetayi('a/b');
    await servis.enstrumanlar();
    await servis.defter('L1');
    await servis.serit('L1');
    await servis.balinalar('L1');
    await servis.board();
    await servis.benimDurumum('L1');
    await servis.pozisyonlar();
    expect(mockGet.mock.calls.map(c => c[0])).toEqual([
      '/sk/launch/feed',
      '/sk/launch/a%2Fb',
      '/sk/manip/instruments',
      '/sk/manip/L1/book',
      '/sk/manip/L1/tape',
      '/sk/manip/L1/whales',
      '/sk/manip/board',
      '/sk/manip/L1/me',
      '/sk/manip/positions',
    ]);
    expect(mockGet.mock.calls[4][1]).toEqual({ params: { limit: 12 } });
  });

  it('yazmalar', async () => {
    mockPost.mockResolvedValue(ok({}));
    mockDelete.mockResolvedValue(ok({}));
    await servis.lansmanAc({ ad: 'Hash', ticker: 'HASH', devBuy: 250, antiSniper: true, vestPct: 10 });
    await servis.islem('L1', true, 250);
    await servis.islem('L1', false, 12.5, true);
    await servis.ucretTalepEt('L1');
    await servis.emirVer('L1', false, 0.5, 10);
    await servis.pozisyonAc('L1', true, 500);
    await servis.pozisyonKapat('P1');
    await servis.emirIptal('O1');
    expect(mockPost.mock.calls).toEqual([
      ['/sk/launch', { name: 'Hash', ticker: 'HASH', devBuy: 250, antiSniper: true, vestPct: 10 }],
      ['/sk/launch/L1/trade', { side: 'buy', amount: 250, dev: undefined }],
      ['/sk/launch/L1/trade', { side: 'sell', amount: 12.5, dev: true }],
      ['/sk/launch/L1/claim-fees'],
      ['/sk/manip/L1/order', { side: 'SELL', price: 0.5, size: 10 }],
      ['/sk/manip/L1/position', { side: 'long', margin: 500 }],
      ['/sk/manip/position/P1/close'],
    ]);
    expect(mockDelete.mock.calls).toEqual([['/sk/manip/order/O1']]);
    // `dev: undefined` JSON'a yazılmaz (iOS `nil` → alan yok).
    expect(JSON.stringify(mockPost.mock.calls[1][1])).toBe('{"side":"buy","amount":250}');
  });
});

describe('hata yolu', () => {
  it('409 kodu sınıflanır, durum taşınır', async () => {
    mockPost.mockResolvedValue({ data: undefined, error: { status: 409, code: 'SHORT_NOT_AVAILABLE', message: 'x' } });
    await expect(servis.pozisyonAc('L1', false, 100)).rejects.toMatchObject({ tur: 'shortYok', durum: 409 });
  });
  it('kodsuz 404 = modül kapalı (bayrak)', async () => {
    mockGet.mockResolvedValue({ data: undefined, error: { status: 404, message: 'Not Found' } });
    await expect(servis.enstrumanlar()).rejects.toMatchObject({ tur: 'modulKapali' });
  });
  it('ağ hatası (status yok) = ulaşılamadı', async () => {
    mockGet.mockResolvedValue({ data: undefined, error: { message: 'Network error' } });
    await expect(servis.enstrumanlar()).rejects.toMatchObject({ tur: 'ulasilamadi' });
  });
});

describe('WS kanal adları tek yerde (abonelik yok, iOS ile aynı)', () => {
  it('sk · sk:token · sk:manip', () => {
    expect(servis.PIYASA_KANALI).toEqual({ konu: 'sk', token: 'sk:token', manip: 'sk:manip' });
    expect(servis.YEDEK_OKUMA_MS).toBe(5000);
  });
});
