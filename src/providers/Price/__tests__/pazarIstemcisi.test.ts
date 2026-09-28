import { tickerlariCoz, tickerlariGetir, grafikGetir } from '../pazarIstemcisi';

const yanit = (govde: unknown, ok = true, status = 200) =>
  (async () => ({ ok, status, json: async () => govde })) as unknown as typeof fetch;

describe('pazarIstemcisi', () => {
  it('tickers: sunucu şekli çözülür, bozuk satır atılır', () => {
    const r = tickerlariCoz({
      data: [
        { symbol: 'BTC', name: 'Bitcoin', currentPrice: 78000, priceChange24h: -500, priceChangePercentage24h: -0.64, totalVolume: 1e10, high24h: 79000, low24h: 77000, marketCap: 1 },
        { symbol: 'ETH', currentPrice: null },
        'x',
      ],
    });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ symbol: 'BTC', currentPrice: 78000, priceChange24h: -500 });
  });

  it('grafik: doğru uç ve sorgu, [ms,fiyat] noktaya döner', async () => {
    const cagrilar: string[] = [];
    const getir = (async (u: string) => {
      cagrilar.push(u);
      return { ok: true, status: 200, json: async () => ({ data: [[1000, 5], [2000, 6]] }) };
    }) as unknown as typeof fetch;
    const n = await grafikGetir('btcusdt', '1m', getir, 'http://yerel:3000/');
    expect(cagrilar).toEqual(['http://yerel:3000/market/chart?symbol=BTC&interval=1m']);
    expect(n).toEqual([{ time: 1, value: 5 }, { time: 2, value: 6 }]);
  });

  it('HTTP hatası fırlatır (ekran OFFLINE der, sahte veri yok)', async () => {
    await expect(tickerlariGetir(yanit({}, false, 503), 'http://x')).rejects.toThrow('HTTP 503');
  });

  it('API_URL yoksa istek atılmaz', async () => {
    await expect(tickerlariGetir(yanit({ data: [] }), '')).rejects.toThrow('API_URL yok');
  });
});
