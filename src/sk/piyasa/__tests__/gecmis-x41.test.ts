/**
 * RN X41 — piyasa geçmişi uçları (iOS `SKPiyasaServisi.klines` / `markKlines`, Blok 544 · S-P08g) ve `istekReddi`
 * hâli (iOS `SKPiyasaDurumu.istekReddi`, KARAR 97). Ağ katmanı ikiz; gerçek ağ yok, uydurma mum yok.
 */
import * as servis from '../servis';
import { durumHatadan, durumSatiri, hataMetni } from '../durum';

const mockGet = jest.fn();
let mockBagli = true;

jest.mock('../../../services/apiClient', () => ({
  apiClient: { get: (...a: unknown[]) => mockGet(...a), post: jest.fn(), delete: jest.fn() },
}));
let mockOturumsuz = false;
jest.mock('../baglanti', () => ({ baglanabilir: () => mockBagli, oturumsuz: () => mockOturumsuz }));

const mum = (openTime: number, close: number) => ({
  openTime,
  open: close,
  high: close,
  low: close,
  close,
  volume: 0,
  closeTime: openTime + 899_999,
});

beforeEach(() => {
  mockGet.mockReset();
  mockBagli = true;
  mockOturumsuz = false;
});

describe('GET /market/klines', () => {
  it('sorgu iOS ile aynı: symbol · interval · limit; startTime yalnız verilince', async () => {
    mockGet.mockResolvedValue({ data: { symbol: 'BTC', interval: '15m', source: 'binance', candles: [] }, error: undefined });
    await servis.klines('BTC', '15m', 21);
    // Katı eşitlik: `startTime: undefined` anahtarı da olmamalı (iOS: `nil` → istek birebir eskisi).
    expect(mockGet.mock.calls[0]).toStrictEqual(['/market/klines', { params: { symbol: 'BTC', interval: '15m', limit: 21 } }]);
    await servis.klines('BTC', '15m', 16, 1_761_910_896_000);
    expect(mockGet).toHaveBeenLastCalledWith('/market/klines', {
      params: { symbol: 'BTC', interval: '15m', limit: 16, startTime: 1_761_910_896_000 },
    });
  });

  it('dönen değer gövdenin mumları (zarf `apiClient`te açılır), sıra ve sayılar aynen', async () => {
    const mumlar = [mum(1_000, 76_000.5), mum(2_000, 76_010.25)];
    mockGet.mockResolvedValue({ data: { symbol: 'BTC', interval: '15m', source: 'binance', candles: mumlar }, error: undefined });
    await expect(servis.klines('BTC', '15m', 2)).resolves.toEqual(mumlar);
  });

  it('503 KLINES_OFFLINE → ulasilamadi (veri uydurulmaz)', async () => {
    mockGet.mockResolvedValue({ data: undefined, error: { status: 503, code: 'KLINES_OFFLINE', message: 'x' } });
    await expect(servis.klines('BTC', '1h', 40)).rejects.toMatchObject({ tur: 'ulasilamadi', durum: 503 });
  });

  it('400 (kapsam dışı sembol) → istekReddi, OFFLINE değil', async () => {
    mockGet.mockResolvedValue({ data: undefined, error: { status: 400, message: 'x' } });
    await expect(servis.klines('DOGE', '1h', 40)).rejects.toMatchObject({ tur: 'istekReddi', durum: 400 });
  });

  it('bağlantı yoksa istek KURULMAZ', async () => {
    mockBagli = false;
    await expect(servis.klines('BTC', '1h', 40)).rejects.toMatchObject({ tur: 'ulasilamadi' });
    expect(mockGet).not.toHaveBeenCalled();
  });
});

describe('GET /market/mark-klines', () => {
  it('sorgu symbol · interval · limit (startTime yok); mumlar aynen', async () => {
    const mumlar = [mum(3_600_000, 76_100)];
    mockGet.mockResolvedValue({ data: { symbol: 'BTC', interval: '1h', source: 'binance-usdm-mark', candles: mumlar }, error: undefined });
    await expect(servis.markKlines('BTC', '1h', 60)).resolves.toEqual(mumlar);
    expect(mockGet).toHaveBeenLastCalledWith('/market/mark-klines', { params: { symbol: 'BTC', interval: '1h', limit: 60 } });
  });

  it('503 MARK_KLINES_OFFLINE → ulasilamadi', async () => {
    mockGet.mockResolvedValue({ data: undefined, error: { status: 503, code: 'MARK_KLINES_OFFLINE', message: 'x' } });
    await expect(servis.markKlines('BTC', '1h', 60)).rejects.toMatchObject({ tur: 'ulasilamadi' });
  });
});

describe('istekReddi hâli (iOS SKPiyasaDurumu.istekReddi)', () => {
  const red = new servis.PiyasaIstekHatasi('istekReddi', 400);

  it('ekran hâli istekReddi; satırı kök ailesinden (BÜYÜK HARF), OFFLINE değil', () => {
    expect(durumHatadan(red)).toBe('istekReddi');
    expect(durumSatiri('istekReddi')).toBe('REQUEST NOT ACCEPTED');
    expect(durumSatiri('istekReddi')).not.toBe(durumSatiri('offline'));
  });

  it('eylem hatası cümle biçimiyle (Onay 230)', () => {
    expect(hataMetni('istekReddi')).toBe('Request not accepted.');
  });

  it('öteki hâller değişmedi: 404 kapali · ağ offline', () => {
    expect(durumHatadan(new servis.PiyasaIstekHatasi('modulKapali', 404))).toBe('kapali');
    expect(durumHatadan(new servis.PiyasaIstekHatasi('ulasilamadi'))).toBe('offline');
  });
});
