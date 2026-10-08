/**
 * Servis deposu (A-9) — sahte istemciyle, sunucunun GERÇEK gövde biçimleri
 * (Server `terminal.service.ts` `pozisyonDto` · `kapanisDto` · hata gövdesi).
 *
 *  S1 oturum yok → ağa çıkmaz, kapalı + "Sign in to trade"
 *  S2 yükleme: dört uç paralel; imza anahtarı 503 iken terminal YİNE açılır (K4)
 *  S3 markets 404 (bayrak kapalı) → kapalı + modulKapali; sözleşme dışı gövde → kapalı
 *  S4 kotasyon: teminat yokken istek yok; 409 RANKED_NOT_OPEN tek satır
 *  S5 açılış gövdesi: tp/sl/trail sayıya çevrilir, boşlar null, clientKey gider
 *  S6 409 MATCH_OVER · MATCH_BUSY · RANKED_* sınıflanır, hiçbir şey açılmaz
 *  S7 kapanış → karne; 409 POSITION_STATE_CHANGED → kayıttan aynı kayıt
 *  S8 WS `positionClosedDetail` (SK_1 `trade`) karneyi koyar; 1.3 kapanışı yok sayılır
 *  S9 `positionsDirty` liste + kayıt + ay maliyetini yeniler
 *  S10 tetik isteği: boş alan + eski değer = kaldır, aynı değer = dokunma
 *  S11 Server'ın 7 kapanış sebebi (legend-lost dahil) + bilinmeyen yeni sebep: tek satır listeyi düşürmez
 */
import { TerminalIstekHatasi, sunucuHatasiniSinifla } from '../hata';
import { terminalDeposuKur, tetikIstegiKur, type TerminalIstemcisi } from '../servis';

type Cevap = unknown | { __hata: { status: number; code?: string; details?: unknown } };

const sunucu = (tablo: Record<string, Cevap | ((govde: unknown) => Cevap)>) => {
  const cagrilar: Array<{ yol: string; yontem: string; govde?: unknown }> = [];
  const istemci: TerminalIstemcisi = async (yol, yontem, govde) => {
    cagrilar.push({ yol, yontem, govde });
    const anahtar = `${yontem} ${yol}`;
    const c = tablo[anahtar];
    if (c === undefined) throw new TerminalIstekHatasi({ tur: 'ulasilamadi' });
    const v = typeof c === 'function' ? (c as (g: unknown) => Cevap)(govde) : c;
    if (v && typeof v === 'object' && '__hata' in (v as object)) {
      throw new TerminalIstekHatasi(sunucuHatasiniSinifla((v as { __hata: { status: number; code?: string } }).__hata));
    }
    return v;
  };
  return { istemci, cagrilar };
};

const PAZAR = (id: string) => ({
  id, symbol: `${id}USDT`, name: id, openFeeBps: 10, closeFeeBps: 10, borrowPctPerHour: 0.0012, slippageBps: 1,
  impactUsdPerBps: 2_500_000, feed: { status: 'live', ageMs: 400, price: 81000 },
});
const POZ = (id: string, ek: object = {}) => ({
  id, marketId: 'BTC', side: 'long', mode: 'fun', rulesVersion: 'SK_1', leverage: 1, marginUsd: 250, collateralUsd: 249.73,
  sizeUsd: 250, qty: 0.00308, entryPrice: 81008.1, markAtOpen: 81000, openedAt: '2026-10-01T10:00:00.000Z', tp: null, sl: null,
  trailPct: null, trailAnchor: null,
  feeSnapshot: { openFeeBps: 10, closeFeeBps: 10, borrowPctPerHour: 0.0012, slippageBps: 1, impactUsdPerBps: 2_500_000 },
  costsSoFar: { open: 0.25, impact: 0, slipEntry: 0.02 }, liqPrice: 162.32, status: 'OPEN', ...ek,
});
const CH13 = {
  id: 'c13', marketId: 'ETH', side: 'short', mode: 'classic', rulesVersion: 'CH_13', leverage: 3, marginUsd: 100,
  collateralUsd: null, sizeUsd: 300, qty: 0.1, entryPrice: 3000, markAtOpen: null, openedAt: '2026-09-01T10:00:00.000Z',
  tp: null, sl: null, trailPct: null, trailAnchor: null, feeSnapshot: null, costsSoFar: null, liqPrice: null, status: 'OPEN',
};
const KAYIT = (id: string, ek: object = {}) => ({
  id, marketId: 'BTC', side: 'long', mode: 'fun', leverage: 1, marginUsd: 250, sizeUsd: 250, entryPrice: 81008.1,
  exitPrice: 81100, openedAt: '2026-10-01T10:00:00.000Z', closedAt: '2026-10-01T10:30:00.000Z', reason: 'manual',
  payoutUsd: 249.77, pnlNetUsd: -0.23, pnlPct: -0.092, gross: 0.28, costs: { open: 0.25, impact: 0, slippage: 0.03, borrow: 0.0015, close: 0.25, total: 0.5315 },
  breakEvenMovePct: 0.21, movePct: 0.12, atr15m: null, signature: null, signatureKeyId: null, signatureVersion: null, ...ek,
});

const TEMEL = {
  'GET /sk/terminal/markets': ['BTC', 'ETH', 'SOL', 'JUP'].map(PAZAR),
  'GET /sk/terminal/positions': { open: [POZ('p1'), CH13] },
  'GET /sk/terminal/trades?limit=12': { items: [KAYIT('t0')], next: null, monthCostsUsd: 1.25 },
  'GET /sk/terminal/signing-key': { __hata: { status: 503, code: 'SIGNING_KEY_MISSING' } },
};

const kur = (tablo: Record<string, unknown> = {}, oturum = true) => {
  const s = sunucu({ ...TEMEL, ...tablo });
  let n = 0;
  const depo = terminalDeposuKur({ istemci: s.istemci, oturum: () => oturum, anahtar: () => `anahtar-${++n}-xxxx` });
  return { depo, cagrilar: s.cagrilar };
};

describe('servis deposu', () => {
  it('S1 oturum yok → ağa çıkmaz', async () => {
    const { depo, cagrilar } = kur({}, false);
    await depo.getState().yukle();
    expect(cagrilar).toHaveLength(0);
    expect(depo.getState()).toMatchObject({ acik: false, neden: { tur: 'hesapGerekli' } });
  });

  it('S2 yükleme; imza anahtarı 503 iken terminal açılır, CH_13 satırı listede', async () => {
    const { depo, cagrilar } = kur();
    await depo.getState().yukle();
    const s = depo.getState();
    expect(s.acik).toBe(true);
    expect(s.imzaAnahtari).toBeNull();
    expect(s.pazarlar.map(p => p.id)).toEqual(['BTC', 'ETH', 'SOL', 'JUP']);
    expect(s.pozisyonlar.map(p => p.rulesVersion)).toEqual(['SK_1', 'CH_13']);
    expect(s.islemler[0].id).toBe('t0');
    expect(s.ayMaliyetiUsd).toBe(1.25);
    expect(cagrilar.map(c => c.yol).sort()).toEqual(
      ['/sk/terminal/markets', '/sk/terminal/positions', '/sk/terminal/signing-key', '/sk/terminal/trades?limit=12'].sort(),
    );
    await depo.getState().yukle(); // ikinci kez sormaz
    expect(cagrilar).toHaveLength(4);
  });

  it('S3 bayrak kapalı (404) ve sözleşme dışı gövde → kapalı', async () => {
    const a = kur({ 'GET /sk/terminal/markets': { __hata: { status: 404 } } });
    await a.depo.getState().yenile();
    expect(a.depo.getState()).toMatchObject({ acik: false, neden: { tur: 'modulKapali' } });
    const b = kur({ 'GET /sk/terminal/positions': { open: [{ ...POZ('x'), entryPrice: 'sayı değil' }] } });
    await b.depo.getState().yenile();
    expect(b.depo.getState().acik).toBe(false);
    expect(b.depo.getState().neden?.kod).toContain('SOZLESME');
  });

  it('S4 kotasyon: teminat yokken istek yok; RANKED_NOT_OPEN tek satır', async () => {
    const { depo, cagrilar } = kur({ 'POST /sk/terminal/quote': (g: unknown) =>
      (g as { mode: string }).mode === 'ranked'
        ? { __hata: { status: 409, code: 'RANKED_NOT_OPEN' } }
        : { size: 250, qty: 0.003, entryPrice: 81008.1, openFee: 0.25, impactFee: 0.0000025, slippageUsd: 0.02, closeFee: 0.25, borrowPerHour: 0.003, collateral: 249.75, liqPrice: 162, openCosts: 0.27, leverage: 1, battery: { gold: 1, h2o: 0, networkFeeH2o: 0 }, markPrice: 81000, priceAt: '2026-10-01T10:00:00.000Z' } });
    await depo.getState().yukle();
    const n = cagrilar.length;
    expect(await depo.getState().kotasyonIste('fun')).toBe('atlandi');
    expect(cagrilar).toHaveLength(n);
    depo.getState().emirOlayi({ tur: 'YAZ', alan: 'marjMetni', metin: '250' });
    expect(await depo.getState().kotasyonIste('fun')).toBe('tamam');
    expect(cagrilar[n].govde).toEqual({ marketId: 'BTC', side: 'long', margin: 250, mode: 'fun' });
    expect(depo.getState().emir.kaldirac).toBe(1);
    expect(await depo.getState().kotasyonIste('ranked')).toBe('dustu');
    expect(depo.getState().emir.hata?.tur).toBe('rankedKapali');
    expect(depo.getState().emir.kotasyon).toBeNull();
  });

  it('S5 açılış gövdesi ve sonuç', async () => {
    const { depo, cagrilar } = kur({ 'POST /sk/terminal/positions': (g: unknown) => POZ('yeni', { tp: (g as { tp: number }).tp }) });
    await depo.getState().yukle();
    const e = depo.getState().emirOlayi;
    e({ tur: 'YAZ', alan: 'marjMetni', metin: '1,250.50' });
    e({ tur: 'YAZ', alan: 'tpMetni', metin: '90000' });
    e({ tur: 'YAZ', alan: 'trailMetni', metin: '0,5' });
    expect(await depo.getState().ac('long', 'fun', true)).toBe(true);
    const g = cagrilar.find(c => c.yol === '/sk/terminal/positions' && c.yontem === 'POST')!.govde as Record<string, unknown>;
    expect(g).toMatchObject({ marketId: 'BTC', side: 'long', margin: 1250.5, mode: 'fun', tp: 90000, sl: null, trailPct: 0.5 });
    expect(String(g.clientKey).length).toBeGreaterThanOrEqual(8);
    const s = depo.getState();
    expect(s.pozisyonlar[0].id).toBe('yeni');
    expect(s.emir).toMatchObject({ asama: 'bos', tpMetni: '', trailMetni: '', marjMetni: '1,250.50' });
    // OFFLINE'da basış ağa çıkmaz
    const n = cagrilar.length;
    expect(await depo.getState().ac('short', 'fun', false)).toBe(false);
    expect(cagrilar).toHaveLength(n);
  });

  it.each([
    ['MATCH_OVER', 'macBitti'],
    ['MATCH_BUSY', 'macMesgul'],
    ['RANKED_NOT_OPEN', 'rankedKapali'],
    ['RANKED_WINDOW_CLOSED', 'rankedDiger'],
    ['PRICE_OFFLINE', 'fiyatYok'],
    ['POSITION_OPEN', 'pozisyonAcik'],
    ['NO_BATTERY', 'bataryaYok'],
  ])('S6 409 %s → %s, hiçbir şey açılmaz', async (kod, tur) => {
    const { depo } = kur({ 'POST /sk/terminal/positions': { __hata: { status: 409, code: kod } } });
    await depo.getState().yukle();
    depo.getState().emirOlayi({ tur: 'YAZ', alan: 'marjMetni', metin: '250' });
    expect(await depo.getState().ac('long', 'fun', true)).toBe(false);
    expect(depo.getState().emir.hata?.tur).toBe(tur);
    expect(depo.getState().pozisyonlar.map(p => p.id)).toEqual(['p1', 'c13']);
  });

  it('S7 kapanış karnesi; gözcü önce kapattıysa kayıttan', async () => {
    const a = kur({ 'POST /sk/terminal/positions/p1/close': KAYIT('p1') });
    await a.depo.getState().yukle();
    const t = await a.depo.getState().kapat('p1', true);
    expect(t?.id).toBe('p1');
    expect(a.depo.getState().karne?.id).toBe('p1');
    expect(a.depo.getState().pozisyonlar.map(p => p.id)).toEqual(['c13']);

    let trades = { items: [KAYIT('t0')], next: null, monthCostsUsd: 1.25 };
    const b = kur({
      'POST /sk/terminal/positions/p1/close': { __hata: { status: 409, code: 'POSITION_STATE_CHANGED' } },
      'GET /sk/terminal/trades?limit=12': () => trades,
    });
    await b.depo.getState().yukle();
    trades = { items: [KAYIT('p1', { reason: 'stop-loss' }), KAYIT('t0')], next: null, monthCostsUsd: 1.78 };
    const k = await b.depo.getState().kapat('p1', true);
    expect(k?.reason).toBe('stop-loss');
    expect(b.depo.getState().karne?.reason).toBe('stop-loss');
    expect(b.depo.getState().ayMaliyetiUsd).toBe(1.78);

    const c = kur({ 'POST /sk/terminal/positions/p1/close': { __hata: { status: 409, code: 'PRICE_OFFLINE' } } });
    await c.depo.getState().yukle();
    expect(await c.depo.getState().kapat('p1', true)).toBeNull();
    expect(c.depo.getState().pozisyonlar.map(p => p.id)).toContain('p1');
    expect(c.depo.getState().kartlar.p1.hata?.tur).toBe('fiyatYok');
  });

  it('S8 WS positionClosedDetail', async () => {
    const { depo } = kur();
    await depo.getState().yukle();
    depo.getState().wsMesaji({ type: 'positionClosedDetail', payload: { positionId: 'c13', pnl: '-500' } });
    expect(depo.getState().karne).toBeNull();
    depo.getState().wsMesaji({
      type: 'positionClosedDetail',
      payload: { positionId: 'p1', rulesVersion: 'SK_1', reason: 'take-profit', trade: KAYIT('p1', { reason: 'take-profit' }) },
    });
    expect(depo.getState().karne?.reason).toBe('take-profit');
    expect(depo.getState().pozisyonlar.map(p => p.id)).toEqual(['c13']);
  });

  it('S9 positionsDirty yeniler', async () => {
    let pozlar: unknown[] = [POZ('p1'), CH13];
    const { depo } = kur({
      'GET /sk/terminal/positions': () => ({ open: pozlar }),
      'GET /sk/terminal/trades?limit=12': () => ({ items: [], next: null, monthCostsUsd: pozlar.length }),
    });
    await depo.getState().yukle();
    pozlar = [CH13];
    depo.getState().wsMesaji({ type: 'positionsDirty', payload: { reason: 'CLOSED' } });
    await new Promise(r => setTimeout(r, 0));
    expect(depo.getState().pozisyonlar.map(p => p.id)).toEqual(['c13']);
    expect(depo.getState().ayMaliyetiUsd).toBe(1);
  });

  it('S10 tetik isteği kurulumu', () => {
    expect(tetikIstegiKur({ tp: '', sl: '', trailPct: '' }, { tp: null, sl: null, trailPct: null })).toEqual({});
    expect(tetikIstegiKur({ tp: '', sl: '80000', trailPct: '1' }, { tp: 90000, sl: 80000, trailPct: null })).toEqual({ tp: null, trailPct: 1 });
    expect(tetikIstegiKur({ tp: 'abc', sl: '', trailPct: '' }, { tp: 1, sl: null, trailPct: null })).toEqual({ });
  });

  // Web istemcisi `legend-lost`u tanımıyordu; tek satır bütün geçmişi düşürüyordu (Blok 87 aynası).
  // Server `terminal.adapter.ts` › `TerminalKapanisSebebi` 7 sebep; RN `reason`ı metin olarak alır.
  it('S11 legend-lost ve bilinmeyen sebep geçmişi düşürmez', async () => {
    const sebepler = ['manual', 'take-profit', 'stop-loss', 'trailing-stop', 'liquidation', 'trial-ended', 'legend-lost', 'gelecek-sebep'];
    const { depo } = kur({
      'GET /sk/terminal/trades?limit=12': { items: sebepler.map((r, i) => KAYIT(`t${i}`, { reason: r })), next: null, monthCostsUsd: 0 },
    });
    await depo.getState().yukle();
    expect(depo.getState().acik).toBe(true);
    expect(depo.getState().islemler.map(t => t.reason)).toEqual(sebepler);
    depo.getState().wsMesaji({
      type: 'positionClosedDetail',
      payload: { positionId: 'p1', rulesVersion: 'SK_1', reason: 'legend-lost', trade: KAYIT('p1', { reason: 'legend-lost' }) },
    });
    expect(depo.getState().karne?.reason).toBe('legend-lost');
  });
});
