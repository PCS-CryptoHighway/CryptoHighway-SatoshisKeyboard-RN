/**
 * A-24 · servis durum makinesi (iOS `SKPaketServisi`): yükleme hâlleri,
 * idempotent açılış kimliği, defter, geri alım. İstemci enjekte: gerçek
 * `apiClient`in döndüğü biçim (`{ data }` ya da `{ error: {status, code} }`).
 */
jest.mock('@env', () => ({ API_URL: undefined }), { virtual: true });

import { paketDeposuKur, type IstemciCevabi, type PaketIstemcisi, type Yontem } from '../servis';
import { UCLAR, type Paket } from '../sozlesme';

const PAKET = {
  id: 'scroll',
  name: 'Scroll Pack',
  blurb: 'b',
  price: { gold: 1200, h2o: 3000 },
  chainFee: { gold: 1, h2o: 20 },
  buyback: { gold: 1020, h2o: 2550 },
  odds: [{ id: 'a', label: 'A', weightBps: 10000, rarity: 'common' }],
};
const ACILIS = (id: string) => ({
  id,
  packId: 'scroll',
  currency: 'gold',
  price: 1200,
  rarity: 'common',
  reward: { type: 'scrolls', copy: 1, boost: 0 },
  roll: { nonce: 1, bps: 10, seedHash: 'h' },
  buybackUntil: '2026-10-01T10:01:00.000Z',
  buybackAmount: 1020,
  soldBackAt: null,
  createdAt: '2026-10-01T10:00:00.000Z',
});

type Cagri = { yol: string; yontem: Yontem; govde?: unknown };
const kur = (cevaplar: Record<string, (c: Cagri) => IstemciCevabi>, ortam: { adres?: boolean; oturum?: boolean } = {}) => {
  const cagrilar: Cagri[] = [];
  let n = 0;
  const istemci: PaketIstemcisi = async (yol, yontem, govde) => {
    const c = { yol, yontem, govde };
    cagrilar.push(c);
    const cevap = cevaplar[`${yontem} ${yol}`];
    if (!cevap) throw new Error(`beklenmeyen çağrı: ${yontem} ${yol}`);
    return cevap(c);
  };
  const depo = paketDeposuKur({
    istemci,
    adresVar: () => ortam.adres ?? true,
    oturumVar: () => ortam.oturum ?? true,
    kimlikUret: () => `rn-kimlik-${++n}`,
  });
  return { depo, cagrilar };
};
const LISTE = `GET ${UCLAR.liste.yol}`;
const DEFTER = `GET ${UCLAR.defter.yol}`;
const AC = `POST ${UCLAR.ac.yol}`;
const CUZDAN = `GET ${UCLAR.cuzdan.yol}`;
const CUZDAN_GOVDESI = { connected: true, balances: { usdCents: 0, gold: 500, h2oCenti: 450, keyUnits: 0 }, keysEarnable: false };

describe('yükleme hâlleri', () => {
  it('adres yok → OFFLINE, hiçbir istek gitmez', async () => {
    const { depo, cagrilar } = kur({}, { adres: false });
    await depo.getState().yukle();
    expect(depo.getState().durum).toEqual({ tur: 'offline' });
    expect(cagrilar).toHaveLength(0);
  });
  it('oturum yok → oturumYok, hiçbir istek gitmez', async () => {
    const { depo, cagrilar } = kur({}, { oturum: false });
    await depo.getState().yukle();
    expect(depo.getState().durum).toEqual({ tur: 'oturumYok' });
    expect(cagrilar).toHaveLength(0);
  });
  it('bayrak kapalı (404 Not Found) → kapalı/modulKapali, defter sorulmaz', async () => {
    const { depo, cagrilar } = kur({ [LISTE]: () => ({ error: { status: 404 } }) });
    await depo.getState().yukle();
    expect(depo.getState().durum).toEqual({ tur: 'kapali', hata: { tur: 'modulKapali' } });
    expect(cagrilar.map(c => c.yol)).toEqual(['/sk/packs']);
  });
  it('gövde sözleşmeye uymuyorsa "boş" değil ulaşılamadı', async () => {
    const { depo } = kur({ [LISTE]: () => ({ data: [{ id: 'x' }] }) });
    await depo.getState().yukle();
    expect(depo.getState().durum).toEqual({ tur: 'kapali', hata: { tur: 'ulasilamadi' } });
    expect(depo.getState().paketler).toEqual([]);
  });
  it('hazır: paketler → /sk/wallet (bakiye + keysEarnable, OPEN\'dan önce) → defter', async () => {
    const { depo, cagrilar } = kur({
      [LISTE]: () => ({ data: [PAKET] }),
      [CUZDAN]: () => ({ data: CUZDAN_GOVDESI }),
      [DEFTER]: () => ({ data: [ACILIS('rn-eski-0001')] }),
    });
    await depo.getState().yukle();
    expect(depo.getState().durum).toEqual({ tur: 'hazir' });
    expect(depo.getState().paketler.map(p => p.id)).toEqual(['scroll']);
    expect(depo.getState().acilislar.map(a => a.id)).toEqual(['rn-eski-0001']);
    expect(depo.getState().bakiye).toEqual({ gold: 500, h2oCenti: 450, keyUnits: 0 });
    expect(depo.getState().keysEarnable).toBe(false);
    expect(cagrilar.map(c => `${c.yontem} ${c.yol}`)).toEqual([LISTE, CUZDAN, DEFTER]);
  });
  it('cüzdan okunamazsa (iOS try?) bakiye ve keysEarnable bilinmez, ekran düşmez', async () => {
    const { depo } = kur({
      [LISTE]: () => ({ data: [PAKET] }),
      [CUZDAN]: () => ({ error: { status: 500 } }),
      [DEFTER]: () => ({ data: [] }),
    });
    await depo.getState().yukle();
    expect(depo.getState().durum).toEqual({ tur: 'hazir' });
    expect(depo.getState().bakiye).toBeUndefined();
    expect(depo.getState().keysEarnable).toBeUndefined();
  });
  it('defter düşerse ekran düşmez (iOS try?)', async () => {
    const { depo } = kur({ [LISTE]: () => ({ data: [PAKET] }), [CUZDAN]: () => ({ data: CUZDAN_GOVDESI }), [DEFTER]: () => ({ error: { status: 500 } }) });
    await depo.getState().yukle();
    expect(depo.getState().durum).toEqual({ tur: 'hazir' });
    expect(depo.getState().acilislar).toEqual([]);
  });
  it('yüklenirken ikinci yükleme istek doğurmaz', async () => {
    let bitir!: (c: IstemciCevabi) => void;
    const { depo, cagrilar } = kur({
      [LISTE]: () => new Promise<IstemciCevabi>(r => (bitir = r)) as unknown as IstemciCevabi,
      [CUZDAN]: () => ({ data: CUZDAN_GOVDESI }),
      [DEFTER]: () => ({ data: [] }),
    });
    const ilk = depo.getState().yukle();
    await depo.getState().yukle();
    bitir({ data: [PAKET] });
    await ilk;
    expect(cagrilar.filter(c => c.yol === '/sk/packs')).toHaveLength(1);
  });
});

describe('açılış — idempotent kimlik', () => {
  const hazirla = async (ac: (c: Cagri) => IstemciCevabi) => {
    const k = kur({ [LISTE]: () => ({ data: [PAKET] }), [CUZDAN]: () => ({ data: CUZDAN_GOVDESI }), [DEFTER]: () => ({ data: [] }), [AC]: ac });
    await k.depo.getState().yukle();
    return { ...k, paket: k.depo.getState().paketler[0] as Paket };
  };

  it('gövde: openingId · packId · currency (küçük harf)', async () => {
    const { depo, cagrilar, paket } = await hazirla(() => ({ data: { opening: ACILIS('rn-kimlik-1') } }));
    await depo.getState().paketAc(paket, 'h2o');
    expect(cagrilar.at(-1)?.govde).toEqual({ openingId: 'rn-kimlik-1', packId: 'scroll', currency: 'h2o' });
  });

  it('ağ düşünce yeniden deneme AYNI kimlikle gider (ikinci ücret yok)', async () => {
    let kacinci = 0;
    const { depo, cagrilar, paket } = await hazirla(c =>
      ++kacinci === 1 ? { error: { status: undefined } } : { data: { opening: ACILIS((c.govde as { openingId: string }).openingId) } },
    );
    const s1 = await depo.getState().paketAc(paket, 'gold');
    expect(s1).toEqual({ tamam: false, hata: { tur: 'ulasilamadi' } });
    const s2 = await depo.getState().paketAc(paket, 'gold');
    expect(s2.tamam).toBe(true);
    const kimlikler = cagrilar.filter(c => c.yol === UCLAR.ac.yol).map(c => (c.govde as { openingId: string }).openingId);
    expect(kimlikler).toEqual(['rn-kimlik-1', 'rn-kimlik-1']);
  });

  it('kesin cevap (409) kimliği düşürür: sonraki deneme yeni kimlik', async () => {
    let kacinci = 0;
    const { depo, cagrilar, paket } = await hazirla(() =>
      ++kacinci === 1 ? { error: { status: 409, code: 'INSUFFICIENT_GOLD' } } : { data: { opening: ACILIS('rn-kimlik-2') } },
    );
    expect(await depo.getState().paketAc(paket, 'gold')).toEqual({ tamam: false, hata: { tur: 'yetersiz', para: 'gold' } });
    await depo.getState().paketAc(paket, 'gold');
    const kimlikler = cagrilar.filter(c => c.yol === UCLAR.ac.yol).map(c => (c.govde as { openingId: string }).openingId);
    expect(kimlikler).toEqual(['rn-kimlik-1', 'rn-kimlik-2']);
  });

  it('kimlik paket+para başına: farklı para ayrı kimlik', async () => {
    const { depo, cagrilar, paket } = await hazirla(() => ({ error: { status: undefined } }));
    await depo.getState().paketAc(paket, 'gold');
    await depo.getState().paketAc(paket, 'h2o');
    await depo.getState().paketAc(paket, 'gold');
    const kimlikler = cagrilar.filter(c => c.yol === UCLAR.ac.yol).map(c => (c.govde as { openingId: string }).openingId);
    expect(kimlikler).toEqual(['rn-kimlik-1', 'rn-kimlik-2', 'rn-kimlik-1']);
  });

  it('başarı: açılış deftere en üste, sunucu bakiyesi saklanır, kimlik düşer', async () => {
    const { depo, cagrilar, paket } = await hazirla(c => ({
      data: { opening: ACILIS((c.govde as { openingId: string }).openingId), balances: { usdCents: 1, gold: 80, h2oCenti: 450 } },
    }));
    const s = await depo.getState().paketAc(paket, 'gold');
    expect(s.tamam && s.deger.id).toBe('rn-kimlik-1');
    expect(depo.getState().acilislar.map(a => a.id)).toEqual(['rn-kimlik-1']);
    expect(depo.getState().bakiye).toEqual({ gold: 80, h2oCenti: 450 });
    await depo.getState().paketAc(paket, 'gold');
    const kimlikler = cagrilar.filter(c => c.yol === UCLAR.ac.yol).map(c => (c.govde as { openingId: string }).openingId);
    expect(kimlikler).toEqual(['rn-kimlik-1', 'rn-kimlik-2']);
    expect(depo.getState().acilislar.map(a => a.id)).toEqual(['rn-kimlik-2', 'rn-kimlik-1']);
  });

  it('KARAR 55 d: 409 PACK_CURRENCY_CLOSED kendi hatası; katalog ve cüzdan yeniden okunur', async () => {
    const { depo, cagrilar, paket } = await hazirla(() => ({
      error: { status: 409, code: 'PACK_CURRENCY_CLOSED', message: 'KEYS can’t open packs yet. x' },
    }));
    const once = cagrilar.length;
    expect(await depo.getState().paketAc(paket, 'keys')).toEqual({
      tamam: false,
      hata: { tur: 'paraKapali', en: 'KEYS can’t open packs yet. x' },
    });
    expect(cagrilar.slice(once).map(c => `${c.yontem} ${c.yol}`)).toEqual([AC, LISTE, CUZDAN]);
  });

  it('INSUFFICIENT_KEYS kendi hatası; katalog yeniden OKUNMAZ', async () => {
    const { depo, cagrilar, paket } = await hazirla(() => ({ error: { status: 409, code: 'INSUFFICIENT_KEYS' } }));
    const once = cagrilar.length;
    expect(await depo.getState().paketAc(paket, 'keys')).toEqual({ tamam: false, hata: { tur: 'yetersiz', para: 'keys' } });
    expect(cagrilar.slice(once).map(c => `${c.yontem} ${c.yol}`)).toEqual([AC]);
  });

  it('hediye: gövde gift:true + currency gold; ayrı kimlik; açılınca katalog yeniden okunur', async () => {
    const { depo, cagrilar, paket } = await hazirla(c => ({
      data: { opening: { ...ACILIS((c.govde as { openingId: string }).openingId), gift: true }, balances: { gold: 80, keyUnits: 0 } },
    }));
    const once = cagrilar.length;
    const s = await depo.getState().paketAc(paket, 'h2o', true);
    expect(s.tamam && s.deger.gift).toBe(true);
    expect(cagrilar[once].govde).toEqual({ openingId: 'rn-kimlik-1', packId: 'scroll', currency: 'gold', gift: true });
    await new Promise(r => setImmediate(r));
    expect(cagrilar.slice(once).map(c => `${c.yontem} ${c.yol}`)).toEqual([AC, LISTE, CUZDAN]);
  });

  it('hediye ağda düşerse yeniden deneme aynı hediye kimliğiyle; para kimliğinden ayrı', async () => {
    const { depo, cagrilar, paket } = await hazirla(() => ({ error: { status: undefined } }));
    await depo.getState().paketAc(paket, 'gold', true);
    await depo.getState().paketAc(paket, 'gold');
    await depo.getState().paketAc(paket, 'gold', true);
    const kimlikler = cagrilar.filter(c => c.yol === UCLAR.ac.yol).map(c => (c.govde as { openingId: string }).openingId);
    expect(kimlikler).toEqual(['rn-kimlik-1', 'rn-kimlik-2', 'rn-kimlik-1']);
  });

  it('409 GIFT_PACK_USED kataloğu bayat sayar; 400 GIFT_PACK_COSMETIC_ONLY saymaz', async () => {
    let kod = 'GIFT_PACK_USED';
    let status = 409;
    const { depo, cagrilar, paket } = await hazirla(() => ({ error: { status, code: kod } }));
    let once = cagrilar.length;
    expect(await depo.getState().paketAc(paket, 'gold', true)).toEqual({ tamam: false, hata: { tur: 'hediyeKullanildi' } });
    expect(cagrilar.slice(once).map(c => c.yol)).toEqual(['/sk/packs/open', '/sk/packs', '/sk/wallet']);
    kod = 'GIFT_PACK_COSMETIC_ONLY';
    status = 400;
    once = cagrilar.length;
    expect(await depo.getState().paketAc(paket, 'gold', true)).toEqual({ tamam: false, hata: { tur: 'hediyeYalnizKozmetik' } });
    expect(cagrilar.slice(once).map(c => c.yol)).toEqual(['/sk/packs/open']);
  });

  it('aynı açılış ikinci kez dönerse (200) defterde tek satır', async () => {
    const { depo, paket } = await hazirla(() => ({ data: { opening: ACILIS('rn-ayni-0001') } }));
    await depo.getState().paketAc(paket, 'gold');
    await depo.getState().paketAc(paket, 'gold');
    expect(depo.getState().acilislar.map(a => a.id)).toEqual(['rn-ayni-0001']);
  });
});

describe('geri alım', () => {
  it('yol kimliği taşır, bakiye güncellenir, defter yeniden okunur', async () => {
    const satildi = { ...ACILIS('rn-kimlik-1'), soldBackAt: '2026-10-01T10:00:30.000Z' };
    let defter = 0;
    const { depo, cagrilar } = kur({
      [LISTE]: () => ({ data: [PAKET] }),
      [CUZDAN]: () => ({ data: CUZDAN_GOVDESI }),
      [DEFTER]: () => ({ data: ++defter === 1 ? [] : [satildi] }),
      [AC]: () => ({ data: { opening: ACILIS('rn-kimlik-1') } }),
      'POST /sk/packs/rn-kimlik-1/sell-back': () => ({ data: { refund: 1020, currency: 'gold', balances: { gold: 2000 } } }),
    });
    await depo.getState().yukle();
    const a = await depo.getState().paketAc(depo.getState().paketler[0], 'gold');
    if (!a.tamam) throw new Error('açılış düşmedi sanılıyordu');
    const s = await depo.getState().geriSat(a.deger);
    expect(s).toEqual({ tamam: true, deger: { refund: 1020, currency: 'gold', balances: { gold: 2000 } } });
    expect(cagrilar.at(-2)).toEqual({ yol: '/sk/packs/rn-kimlik-1/sell-back', yontem: 'POST', govde: {} });
    expect(depo.getState().bakiye).toEqual({ gold: 2000 });
    expect(depo.getState().acilislar[0].soldBackAt).toBe(Date.parse('2026-10-01T10:00:30.000Z'));
  });
  it('409 BUYBACK_CLOSED → geriAlimKapali', async () => {
    const { depo } = kur({
      [LISTE]: () => ({ data: [PAKET] }),
      [CUZDAN]: () => ({ data: CUZDAN_GOVDESI }),
      [DEFTER]: () => ({ data: [ACILIS('rn-eski-0001')] }),
      'POST /sk/packs/rn-eski-0001/sell-back': () => ({ error: { status: 409, code: 'BUYBACK_CLOSED' } }),
    });
    await depo.getState().yukle();
    expect(await depo.getState().geriSat(depo.getState().acilislar[0])).toEqual({
      tamam: false,
      hata: { tur: 'geriAlimKapali' },
    });
  });
});
