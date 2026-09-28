import { fiyatDeposuKur, BAYATLIK_MS, DENETIM_MS, FiyatAni } from '../fiyatDeposu';
import { tabanSembol } from '../sembol';

const kur = () => {
  let saat = 1_000_000;
  const kareler: (() => void)[] = [];
  const araliklar: { fn: () => void; ms: number }[] = [];
  const depo = fiyatDeposuKur({
    simdi: () => saat,
    kareIste: fn => kareler.push(fn),
    aralikKur: (fn, ms) => {
      const a = { fn, ms };
      araliklar.push(a);
      return a;
    },
    aralikSil: a => araliklar.splice(araliklar.indexOf(a as any), 1),
  });
  return {
    depo,
    kareler,
    araliklar,
    kare: () => kareler.splice(0).forEach(f => f()),
    ilerle: (ms: number) => {
      saat += ms;
    },
  };
};

describe('tabanSembol', () => {
  it('BTCUSDT, btc, BTC/USDT, SOLP1X → taban', () => {
    expect(['BTCUSDT', 'btc', 'BTC/USDT', 'ETHUSD', 'SOLP1X', ' eth '].map(tabanSembol)).toEqual([
      'BTC',
      'BTC',
      'BTC',
      'ETH',
      'SOL',
      'ETH',
    ]);
    expect(tabanSembol('')).toBeNull();
    expect(tabanSembol('USDT')).toBe('USDT');
  });
});

describe('fiyatDeposu', () => {
  it('aynı karede gelen iki mesaj tek commit (son değer) üretir', () => {
    const { depo, kareler, kare } = kur();
    depo.baglantiDegisti(true);
    const gelen: FiyatAni[] = [];
    depo.abone('BTCUSDT', a => gelen.push(a));
    depo.fiyatlariAl({ prices: { BTC: 100, ETH: 5 } });
    depo.fiyatlariAl({ prices: { BTC: 101 } });
    expect(kareler).toHaveLength(1);
    expect(gelen).toHaveLength(0);
    kare();
    expect(gelen).toEqual([{ sembol: 'BTC', fiyat: 101, zaman: 1_000_000, durum: 'LIVE' }]);
  });

  it('15 sn mesajsız → OFFLINE, sayı yok; mesaj gelince LIVE', () => {
    const { depo, kare, ilerle } = kur();
    depo.baglantiDegisti(true);
    const gelen: FiyatAni[] = [];
    depo.abone('BTC', a => gelen.push(a));
    depo.fiyatlariAl({ prices: { BTC: 100 } });
    kare();
    ilerle(BAYATLIK_MS); // sınır dahil taze
    depo.denetle();
    expect(depo.oku('BTC').durum).toBe('LIVE');
    ilerle(1);
    depo.denetle();
    expect(gelen[gelen.length - 1]).toEqual({ sembol: 'BTC', fiyat: null, zaman: 1_000_000, durum: 'OFFLINE' });
    depo.fiyatlariAl({ prices: { BTC: 102 } });
    kare();
    expect(gelen[gelen.length - 1].durum).toBe('LIVE');
    expect(gelen[gelen.length - 1].fiyat).toBe(102);
  });

  it('soket kapanınca anında OFFLINE', () => {
    const { depo, kare } = kur();
    depo.baglantiDegisti(true);
    const gelen: FiyatAni[] = [];
    depo.abone('ETH', a => gelen.push(a));
    depo.fiyatlariAl({ prices: { ETH: 3000 } });
    kare();
    depo.baglantiDegisti(false);
    expect(gelen.map(g => g.durum)).toEqual(['LIVE', 'OFFLINE']);
    expect(depo.oku('ETH').fiyat).toBeNull();
  });

  it('bağlıyken hiç yayınlanmayan coin 15 sn sonra OFFLINE (kapsam dışı: XRP)', () => {
    const { depo, ilerle } = kur();
    expect(depo.oku('XRP').durum).toBe('BEKLIYOR');
    depo.baglantiDegisti(true);
    ilerle(BAYATLIK_MS + 1);
    expect(depo.oku('XRP').durum).toBe('OFFLINE');
  });

  it('denetim yalnız abone varken koşar (2 sn)', () => {
    const { depo, araliklar } = kur();
    const bitir = depo.abone('BTC', () => {});
    expect(araliklar.map(a => a.ms)).toEqual([DENETIM_MS]);
    bitir();
    expect(araliklar).toHaveLength(0);
  });

  it('geçersiz gövde reddedilir', () => {
    const { depo, kareler } = kur();
    expect(depo.fiyatlariAl(null)).toBe(0);
    expect(depo.fiyatlariAl({ prices: { BTC: 'x', ETH: -1, SOL: NaN } })).toBe(0);
    expect(depo.fiyatlariAl({ prices: { BTC: '78500.5' } })).toBe(1);
    expect(kareler).toHaveLength(1);
  });
});
