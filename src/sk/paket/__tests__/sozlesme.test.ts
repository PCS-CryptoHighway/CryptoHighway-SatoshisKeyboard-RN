/**
 * A-24 · sözleşme çekirdeği: birimler, oran biçimi, çalışma anı çözücüleri,
 * hata sınıflaması — iOS `SKPaketServisi` / `SKOranTablosu` davranışıyla.
 */
import {
  TAM_TABLO_BPS,
  acCevabiCoz,
  acilisCoz,
  geriAlimAcik,
  geriSatCevabiCoz,
  geriSatYolu,
  hataAnahtari,
  hataKesin,
  hataSinifla,
  listeCoz,
  oranToplami,
  paketCoz,
  paketParalari,
  paraMetni,
  yuzde,
  type PaketHatasi,
} from '../sozlesme';

// Tel biçimi Server `paket.rules.ts` › `paketKatalogu()` + `paket.service.ts` › `acilisDTO()`
// (sayılar test girdisidir; ürün kodunda oran/fiyat sayısı yok — oranNobeti.test).
const paket = (fazla: Record<string, unknown> = {}) => ({
  id: 'scroll',
  name: 'Scroll Pack',
  blurb: 'Copy and Boost scrolls.',
  price: { gold: 1200, h2o: 3000 },
  chainFee: { gold: 1, h2o: 20 },
  buyback: { gold: 1020, h2o: 2550 },
  odds: [
    { id: 'a', label: 'A', weightBps: 7000, rarity: 'common' },
    { id: 'b', label: 'B', weightBps: 3000, rarity: 'rare' },
  ],
  ...fazla,
});
const acilis = (fazla: Record<string, unknown> = {}) => ({
  id: 'rn-abc12345',
  packId: 'scroll',
  currency: 'gold',
  price: 1200,
  chainFee: 1,
  oddsId: 'a',
  rarity: 'rare',
  reward: { type: 'scrolls', copy: 2, boost: 1 },
  roll: { nonce: 7, clientSeed: 'x', bps: 4321, seedHash: 'h', serverSeed: null },
  cosmeticRoll: null,
  buybackUntil: '2026-10-01T10:01:00.000Z',
  buybackAmount: 1020,
  soldBackAt: null,
  createdAt: '2026-10-01T10:00:00.000Z',
  ...fazla,
});

describe('birimler (iOS SKPaketParasi.metin)', () => {
  it('gold tam sayı, dilin gruplamasıyla', () => {
    expect(paraMetni('gold', 1200, 'en')).toBe('1,200 gold');
    expect(paraMetni('gold', 1200, 'tr')).toBe('1.200 gold');
    expect(paraMetni('gold', 5, 'en')).toBe('5 gold');
  });
  it('H2O centi: tam ise kesirsiz, değilse iki hane', () => {
    expect(paraMetni('h2o', 3000, 'en')).toBe('30 H2O');
    expect(paraMetni('h2o', 2550, 'en')).toBe('25.50 H2O');
    expect(paraMetni('h2o', 2550, 'tr')).toBe('25,50 H2O');
    expect(paraMetni('h2o', 20, 'en')).toBe('0.20 H2O');
  });
});

describe('oran biçimi (iOS SKOranBicimi)', () => {
  it('bps → yüzde: tam ise kesirsiz, değilse tek hane', () => {
    expect(yuzde(5500, 'en')).toBe('55%');
    expect(yuzde(450, 'en')).toBe('4.5%');
    expect(yuzde(50, 'en')).toBe('0.5%');
    expect(yuzde(450, 'tr')).toBe('4,5%');
  });
  it('toplam 10 000 bps tanımı', () => {
    const p = paketCoz(paket())!;
    expect(oranToplami(p.odds)).toBe(TAM_TABLO_BPS);
    expect(oranToplami(p.odds.slice(1))).not.toBe(TAM_TABLO_BPS);
  });
});

describe('çalışma anı çözücüleri', () => {
  it('geçerli paket okunur; fiyat paraları sunucudan', () => {
    const p = paketCoz(paket());
    expect(p?.name).toBe('Scroll Pack');
    expect(paketParalari(p!)).toEqual(['gold', 'h2o']);
    expect(paketParalari(paketCoz(paket({ price: { h2o: 3000 } }))!)).toEqual(['h2o']);
  });
  it('zorunlu alan yoksa ya da tipi yanlışsa kayıt düşer', () => {
    expect(paketCoz(paket({ price: undefined }))).toBeUndefined();
    expect(paketCoz(paket({ name: 3 }))).toBeUndefined();
    expect(paketCoz(paket({ price: { gold: '1200' } }))).toBeUndefined();
    expect(paketCoz(paket({ odds: [{ id: 'a', label: 'A', weightBps: 55.5, rarity: 'common' }] }))).toBeUndefined();
  });
  it('opsiyonel alan gelmezse parça yok sayılır, uydurulmaz', () => {
    const p = paketCoz(paket({ chainFee: undefined, buyback: null }))!;
    expect(p.chainFee).toBeUndefined();
    expect(p.buyback).toBeUndefined();
  });
  it('liste: çıplak dizi ya da sarmal; tek bozuk kayıt listeyi düşürür', () => {
    expect(listeCoz([paket()], paketCoz)).toHaveLength(1);
    expect(listeCoz({ packs: [paket()] }, paketCoz)).toHaveLength(1);
    expect(listeCoz({ openings: [acilis()], nextCursor: 'x' }, acilisCoz)).toHaveLength(1);
    expect(listeCoz([paket(), paket({ odds: 'x' })], paketCoz)).toBeUndefined();
    expect(listeCoz({ data: [] }, paketCoz)).toBeUndefined();
  });
  it('açılış: ISO anlar epoch ms, null alanlar yok', () => {
    const a = acilisCoz(acilis())!;
    expect(a.buybackUntil).toBe(Date.parse('2026-10-01T10:01:00.000Z'));
    expect(a.soldBackAt).toBeUndefined();
    expect(a.roll).toEqual({ bps: 4321, nonce: 7, seedHash: 'h' });
    expect(acilisCoz(acilis({ buybackUntil: 'dün' }))).toBeUndefined();
    expect(acilisCoz(acilis({ reward: { copy: 1 } }))).toBeUndefined();
  });
  it('aç/geri sat cevapları', () => {
    const c = acCevabiCoz({ opening: acilis(), balances: { usdCents: 0, gold: 80, h2oCenti: 450 } })!;
    expect(c.opening.id).toBe('rn-abc12345');
    expect(c.balances).toEqual({ gold: 80, h2oCenti: 450 });
    expect(acCevabiCoz({ balances: {} })).toBeUndefined();
    expect(geriSatCevabiCoz({ refund: 1020, currency: 'gold', balances: { gold: 1100 } })).toEqual({
      refund: 1020,
      currency: 'gold',
      balances: { gold: 1100 },
    });
    expect(geriSatCevabiCoz({ refund: '1020', currency: 'gold' })).toBeUndefined();
  });
  it('geri sat yolu kimliği URL-güvenli taşır', () => {
    expect(geriSatYolu('rn-abc_123')).toBe('/sk/packs/rn-abc_123/sell-back');
  });
});

describe('geri alım penceresi yalnız sunucunun anı', () => {
  const a = acilisCoz(acilis())!;
  const son = Date.parse('2026-10-01T10:01:00.000Z');
  it('süre içinde açık, sonra kapalı, satıldıysa kapalı', () => {
    expect(geriAlimAcik(a, son - 1)).toBe(true);
    expect(geriAlimAcik(a, son)).toBe(false);
    expect(geriAlimAcik({ ...a, soldBackAt: son - 5 }, son - 1)).toBe(false);
    expect(geriAlimAcik({ ...a, buybackAmount: undefined }, son - 1)).toBe(false);
  });
});

describe('hata sınıflaması (iOS SKPaketHatasi.sinifla)', () => {
  const tablo: [{ status?: number; code?: string } | undefined, PaketHatasi][] = [
    [{ status: 409, code: 'INSUFFICIENT_GOLD' }, { tur: 'yetersiz', para: 'gold' }],
    [{ status: 409, code: 'INSUFFICIENT_H2O' }, { tur: 'yetersiz', para: 'h2o' }],
    [{ status: 409, code: 'BUYBACK_CLOSED' }, { tur: 'geriAlimKapali' }],
    [{ status: 409, code: 'ACCOUNT_REQUIRED' }, { tur: 'hesapGerekli' }],
    [{ status: 403, code: 'ACCOUNT_LINK_REQUIRED' }, { tur: 'hesapGerekli' }],
    [{ status: 404, code: 'OPENING_NOT_FOUND' }, { tur: 'geriAlimKapali' }],
    // Modül kapısı 404 `{message:'Not Found'}` — kod yok.
    [{ status: 404 }, { tur: 'modulKapali' }],
    [{ status: 401, code: 'INVALID_CREDENTIAL' }, { tur: 'modulKapali' }],
    [{ status: 409, code: 'OPENING_CLAIM_LOST' }, { tur: 'ulasilamadi' }],
    [{ status: 500, code: 'INTERNAL_ERROR' }, { tur: 'ulasilamadi' }],
    [{ status: undefined }, { tur: 'ulasilamadi' }],
    [undefined, { tur: 'ulasilamadi' }],
  ];
  it.each(tablo)('%j → %j', (girdi, beklenen) => {
    expect(hataSinifla(girdi)).toEqual(beklenen);
  });
  it('yalnız ağ hatası kesin değildir (bekleyen kimlik kalır)', () => {
    expect(hataKesin({ tur: 'ulasilamadi' })).toBe(false);
    expect(hataKesin({ tur: 'yetersiz', para: 'gold' })).toBe(true);
    expect(hataKesin({ tur: 'modulKapali' })).toBe(true);
  });
  it('kapalı modülün dürüst cümlesi', () => {
    expect(hataAnahtari({ tur: 'modulKapali' })).toEqual([
      'sk.paket.hata.kapali',
      'Packs are not open on this server yet.',
    ]);
  });
});
