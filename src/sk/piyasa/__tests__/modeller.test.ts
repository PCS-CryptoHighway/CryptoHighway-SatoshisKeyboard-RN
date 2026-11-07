/**
 * Manipulation + Token Launch modelleri (A-25; iOS `SKManipModeli`,
 * `SKLaunchModeli`). Sunucu ikizi (`__yardim__/sunucu.ts`) ile: üç dürüst
 * hâl, seçim yarışı, eylem kapısı, 409 sözlüğü, ≤ 4 Hz tazeleme.
 */
import { manipDeposuKur, alarmBul, biletKapaliSebebi, pompaliyor, bosaltiyor, sayiOku } from '../manipModeli';
import { launchDeposuKur, formGecerli, tickerSuz, seciliKart, benimkiler } from '../launchModeli';
import { PiyasaIstekHatasi, hataSinifla } from '../servis';
import { PiyasaNabzi } from '../nabiz';
import { balina, bosDefter, detay, enstruman, hata, kart, pozisyon, sunucuKur } from '../__yardim__/sunucu';

/** Her istek bir öncekinden 1 sn sonra: kenetleme hiç beklemez (sıra testte belirleyici). */
const anindaNabiz = () => {
  let an = 0;
  return new PiyasaNabzi(() => (an += 1000), () => 0, () => undefined);
};

describe('hata sözlüğü (iOS SKPiyasaHatasi.sinifla)', () => {
  it.each([
    [hata(400, 'TICKER_INVALID'), 'tickerGecersiz'],
    [hata(409, 'TICKER_TAKEN'), 'tickerAlinmis'],
    [hata(409, 'NO_GOLD'), 'goldYok'],
    [hata(409, 'NO_FUNDS'), 'bakiyeYok'],
    [hata(409, 'SHORT_NOT_AVAILABLE'), 'shortYok'],
    [hata(409, 'POSITION_OPEN'), 'pozisyonAcik'],
    [hata(403, 'NOT_CREATOR'), 'kurucuDegil'],
    [hata(404, 'LAUNCH_NOT_FOUND'), 'bulunamadi'],
    [hata(404), 'modulKapali'],
    // X45 (iOS `hesapGerekli`, Blok 210): sunucu cevap verdi, önce hesap — «açık değil» yalan olurdu.
    [hata(401), 'hesapGerekli'],
    [hata(409, 'ACCOUNT_REQUIRED'), 'hesapGerekli'],
    [hata(403, 'ACCOUNT_LINK_REQUIRED'), 'hesapGerekli'],
    [hata(403), 'istekReddi'],
    // X41 (iOS `case (400...499, _): return .istekReddi`): sunucuya ulaşıldı, isteği kabul etmedi — OFFLINE yalan olur.
    [hata(400, 'BAD_REQUEST'), 'istekReddi'],
    [hata(400), 'istekReddi'],
    [hata(409, 'UNKNOWN_CONFLICT'), 'istekReddi'],
    [hata(422), 'istekReddi'],
    [hata(429), 'sinirli'],
    [hata(500, 'INTERNAL_ERROR'), 'ulasilamadi'],
    [hata(503, 'KLINES_OFFLINE'), 'ulasilamadi'],
    [{ message: 'Network error' }, 'ulasilamadi'],
    [new PiyasaIstekHatasi('talepYok'), 'talepYok'],
  ])('%p → %s', (e, beklenen) => expect(hataSinifla(e)).toBe(beklenen));
});

describe('Manipulation modeli', () => {
  it('ağ yok → OFFLINE; enstrüman okunmaz, uydurulmaz', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockRejectedValue(new PiyasaIstekHatasi('ulasilamadi'));
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    expect(d.getState().durum).toBe('offline');
    expect(d.getState().enstrumanlar).toEqual([]);
  });

  it('bayrak kapalı (404) → KAPALI', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockRejectedValue(new PiyasaIstekHatasi('modulKapali', 404));
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    expect(d.getState().durum).toBe('kapali');
  });

  it('kimse lansman yapmamış → BOŞ; defter/şerit/balina okunmaz', async () => {
    const s = sunucuKur();
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    expect(d.getState().durum).toBe('bos');
    expect(d.getState().seciliId).toBeNull();
    expect(s.defter).not.toHaveBeenCalled();
    expect(s.balinalar).not.toHaveBeenCalled();
  });

  it('gerçek enstrüman → HAZIR; ilk seçili; beş okuma sunucudan', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman({ id: 'A' }), enstruman({ id: 'B', ticker: 'BEE' })] });
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    const h = d.getState();
    expect(h.durum).toBe('hazir');
    expect(h.seciliId).toBe('A');
    expect(s.lansmanDetayi).toHaveBeenCalledWith('A');
    expect(s.defter).toHaveBeenCalledWith('A');
    expect(s.serit).toHaveBeenCalledWith('A');
    expect(s.balinalar).toHaveBeenCalledWith('A');
    expect(s.benimDurumum).toHaveBeenCalledWith('A');
    expect(h.defter?.empty).toBe(true);
    expect(h.defter?.bids).toEqual([]);
    expect(h.defter?.asks).toEqual([]);
  });

  it('seçim yarışı: eski enstrümanın geç gelen okuması yazılmaz', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman({ id: 'A' }), enstruman({ id: 'B' })] });
    let birak: (() => void) | null = null;
    s.defter.mockImplementation(
      (inst: string) =>
        new Promise(r => {
          if (inst === 'A') birak = () => r({ ...bosDefter('A'), empty: false });
          else r(bosDefter(inst));
        }),
    );
    const d = manipDeposuKur(s, anindaNabiz());
    const yukleme = d.getState().yukle();
    // A'nın defter okuması yolda olana dek bekle, sonra seçimi değiştir.
    for (let i = 0; i < 50 && !birak; i++) await Promise.resolve();
    expect(birak).not.toBeNull();
    d.getState().sec('B');
    (birak as unknown as () => void)();
    await yukleme;
    await new Promise(r => setImmediate(r));
    expect(d.getState().seciliId).toBe('B');
    expect(d.getState().defter?.instrument).toBe('B');
  });

  it('SHORT: sunucu 409 SHORT_NOT_AVAILABLE → tek satır hata, pozisyon uydurulmaz', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman()] });
    s.pozisyonAc.mockRejectedValue(new PiyasaIstekHatasi('shortYok', 409));
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    d.getState().ayarla({ long: false, teminat: 1000 });
    expect(await d.getState().pozisyonAc()).toBe(false);
    expect(s.pozisyonAc).toHaveBeenCalledWith('L1', false, 1000);
    expect(d.getState().hata).toBe('shortYok');
    expect(d.getState().pozisyonlar).toEqual([]);
    expect(d.getState().yukleniyor).toBe(false);
  });

  it('pozisyon açılınca liste SUNUCUDAN yeniden okunur; hata silinir', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman()] });
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    s.pozisyonlar.mockResolvedValue({ positions: [pozisyon()] });
    expect(await d.getState().pozisyonAc()).toBe(true);
    expect(d.getState().pozisyonlar).toHaveLength(1);
    expect(d.getState().hata).toBeNull();
  });

  it('limit emir: geçersiz girdi sunucuya gitmez; virgül nokta sayılır', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman()] });
    s.emirVer.mockResolvedValue({
      order: {
        id: 'O1', instrument: 'L1', side: 'BUY', price: 0.5, size: 10, filled: 0, remaining: 10,
        status: 'OPEN', reservedUsd: 5, createdAt: '2026-10-01T07:00:00.000Z',
      },
      fills: [],
    });
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    d.getState().ayarla({ emirFiyat: '', emirAdet: '10' });
    expect(await d.getState().emirVer()).toBe(false);
    expect(s.emirVer).not.toHaveBeenCalled();
    d.getState().ayarla({ emirFiyat: '0,5', emirAdet: '10' });
    expect(await d.getState().emirVer()).toBe(true);
    expect(s.emirVer).toHaveBeenCalledWith('L1', true, 0.5, 10);
    expect(d.getState().emirFiyat).toBe('');
    expect(sayiOku('1,25')).toBe(1.25);
    expect(Number.isNaN(sayiOku('abc'))).toBe(true);
  });

  it('eylem kapısı: meşgulken ikinci eylem sunucuya gitmez', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman()] });
    let birak: () => void = () => undefined;
    s.pozisyonAc.mockImplementation(() => new Promise(r => (birak = () => r(pozisyon()))));
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    const ilk = d.getState().pozisyonAc();
    expect(await d.getState().pozisyonAc()).toBe(false);
    birak();
    await ilk;
    expect(s.pozisyonAc).toHaveBeenCalledTimes(1);
  });

  it('yedek tik: OFFLINE iken baştan dener, bağlantı gelince açılır', async () => {
    const s = sunucuKur();
    s.enstrumanlar.mockRejectedValueOnce(new PiyasaIstekHatasi('ulasilamadi'));
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    expect(d.getState().durum).toBe('offline');
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman()] });
    await d.getState().yedekTik();
    expect(d.getState().durum).toBe('hazir');
  });

  it('yenile: boş → ilk gerçek lansman gelince HAZIR; hepsi gidince BOŞ', async () => {
    const s = sunucuKur();
    const d = manipDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    s.enstrumanlar.mockResolvedValue({ instruments: [enstruman({ id: 'X' })] });
    d.getState().yenile();
    await new Promise(r => setImmediate(r));
    expect(d.getState().durum).toBe('hazir');
    expect(d.getState().seciliId).toBe('X');
    s.enstrumanlar.mockResolvedValue({ instruments: [] });
    d.getState().yenile();
    await new Promise(r => setImmediate(r));
    expect(d.getState().durum).toBe('bos');
  });

  it('bilet kapısı konuşur: açık pozisyon · EXPIRED (Prisma BÜYÜK harf)', () => {
    const h = manipDeposuKur(sunucuKur(), anindaNabiz()).getState();
    expect(biletKapaliSebebi(h, enstruman())).toBeNull();
    expect(biletKapaliSebebi(h, enstruman({ status: 'EXPIRED' }))).toBe('lansmanBitti');
    expect(biletKapaliSebebi({ ...h, benim: { instrument: 'L1', bag: null, openOrders: [], position: pozisyon(), markPrice: 1 } }, enstruman())).toBe(
      'pozisyonAcik',
    );
  });

  it('alarm = son 30 sn içindeki GERÇEK balina; yoksa null (uydurulmaz)', () => {
    const simdi = Date.parse('2026-10-01T07:00:20.000Z');
    expect(alarmBul([], simdi)).toBeNull();
    expect(alarmBul([balina({ at: '2026-10-01T06:59:00.000Z' })], simdi)).toBeNull();
    const b = balina({ at: '2026-10-01T07:00:00.000Z' });
    expect(alarmBul([b], simdi)).toBe(b);
    expect(pompaliyor(b, detay({ change5m: 0.03 }))).toBe(true);
    expect(pompaliyor(b, detay({ change5m: 0.01 }))).toBe(false);
    expect(bosaltiyor(balina({ movePct: -0.2 }), detay({ change5m: -0.05 }))).toBe(true);
    expect(pompaliyor(null, detay({ change5m: 0.5 }))).toBe(false);
  });
});

describe('Token Launch modeli', () => {
  it('boş akış → BOŞ (form yine açık); OFFLINE ve KAPALI ayrı', async () => {
    const s = sunucuKur();
    const d = launchDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    expect(d.getState().durum).toBe('bos');
    s.lansmanAkisi.mockRejectedValue(new PiyasaIstekHatasi('modulKapali', 404));
    const d2 = launchDeposuKur(s, anindaNabiz());
    await d2.getState().yukle();
    expect(d2.getState().durum).toBe('kapali');
  });

  it('akış = sunucunun kartları; holders sunucunun sayısı, istemci artırmaz', async () => {
    const s = sunucuKur();
    s.lansmanAkisi.mockResolvedValue({ windowMs: 5_400_000, launches: [kart({ id: 'K1', holders: 3, mine: true }), kart({ id: 'K2', holders: 0 })] });
    const d = launchDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    for (let i = 0; i < 5; i++) {
      d.getState().yenile();
      await new Promise(r => setImmediate(r));
    }
    expect(d.getState().akis.map(k => k.holders)).toEqual([3, 0]);
    expect(seciliKart(d.getState())?.id).toBe('K1');
    expect(benimkiler(d.getState()).map(k => k.id)).toEqual(['K1']);
  });

  it('form: ad 2–24 · ticker 2–8 A–Z0–9; geçersizse sunucuya gitmez', async () => {
    expect(tickerSuz('ha$sh-1ç')).toBe('HASH1');
    expect(tickerSuz('abcdefghijk')).toBe('ABCDEFGH');
    expect(formGecerli({ ad: ' a ', ticker: 'HA' })).toBe(false);
    expect(formGecerli({ ad: 'Hash Coin', ticker: 'H' })).toBe(false);
    expect(formGecerli({ ad: 'Hash Coin', ticker: 'HASH' })).toBe(true);
    const s = sunucuKur();
    const d = launchDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    expect(await d.getState().lansmanAc()).toBe(false);
    expect(s.lansmanAc).not.toHaveBeenCalled();
  });

  it('lansman: 201 → yeni lansman seçilir, form temizlenir, gövde sunucunun kümesinden', async () => {
    const s = sunucuKur();
    const d = launchDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    d.getState().ayarla({ ad: '  Hash Coin ', ticker: 'HASH', devBuy: 250, antiSniper: false, vestPct: 20 });
    s.lansmanAkisi.mockResolvedValue({ windowMs: 1, launches: [kart({ mine: true })] });
    expect(await d.getState().lansmanAc()).toBe(true);
    expect(s.lansmanAc).toHaveBeenCalledWith({ ad: 'Hash Coin', ticker: 'HASH', devBuy: 250, antiSniper: false, vestPct: 20 });
    const h = d.getState();
    expect(h.durum).toBe('hazir');
    expect(h.seciliId).toBe('L1');
    expect(h.ad).toBe('');
    expect(h.ticker).toBe('');
  });

  it('409 NO_GOLD → tek satır hata, lansman uydurulmaz', async () => {
    const s = sunucuKur();
    s.lansmanAc.mockRejectedValue(new PiyasaIstekHatasi('goldYok', 409));
    const d = launchDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    d.getState().ayarla({ ad: 'Hash', ticker: 'HASH' });
    expect(await d.getState().lansmanAc()).toBe(false);
    expect(d.getState().hata).toBe('goldYok');
    expect(d.getState().akis).toEqual([]);
  });

  it('satış: miktar sunucunun çantasından (oyuncu kısmı / lansman çantası ayrı)', async () => {
    const s = sunucuKur();
    s.lansmanAkisi.mockResolvedValue({ windowMs: 1, launches: [kart()] });
    s.lansmanDetayi.mockResolvedValue(
      detay({ bag: { amount: 1000, devAmount: 600, costUsd: 10, valueIfSoldNowUsd: 12, pnlUsd: 2 }, creatorIsYou: true }),
    );
    const d = launchDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    await d.getState().sat(0.5);
    expect(s.islem).toHaveBeenLastCalledWith('L1', false, 200, false);
    await d.getState().sat(1, true);
    expect(s.islem).toHaveBeenLastCalledWith('L1', false, 600, true);
  });

  it('çanta yoksa satış sunucuya gitmez', async () => {
    const s = sunucuKur();
    s.lansmanAkisi.mockResolvedValue({ windowMs: 1, launches: [kart()] });
    const d = launchDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    expect(await d.getState().sat(1)).toBeNull();
    expect(s.islem).not.toHaveBeenCalled();
  });

  it('seçim değişince rug onayı düşer', async () => {
    const s = sunucuKur();
    s.lansmanAkisi.mockResolvedValue({ windowMs: 1, launches: [kart({ id: 'A' }), kart({ id: 'B' })] });
    const d = launchDeposuKur(s, anindaNabiz());
    await d.getState().yukle();
    d.getState().ayarla({ rugOnayi: true });
    d.getState().sec('B');
    expect(d.getState().rugOnayi).toBe(false);
    expect(d.getState().detay).toBeNull();
  });
});
