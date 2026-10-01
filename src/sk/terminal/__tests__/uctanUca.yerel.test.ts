/**
 * UÇTAN UCA — yerel sunucuya karşı (A-9). Ortam yoksa ATLANIR (normal koşu
 * ağa çıkmaz). Koşu:
 *   SK_E2E_URL=http://127.0.0.1:3019 SK_E2E_UID=<tohum oyuncusu> \
 *   SK_E2E_KAYIT=<json yolu> npx jest src/sk/terminal/__tests__/uctanUca.yerel.test.ts
 *
 * Sunucu KENDİ worktree'si + KENDİ DB'si (dev DB'ye yazılmaz), kimlik
 * `FIREBASE_AUTH_MOCK` (mock-token), fiyat CANLI Binance (`BINANCE_WS_ENABLED`).
 * Burada koşan şey uygulamanın KENDİ katmanları: `terminalDeposuKur` (servis +
 * emir/pozisyon makineleri), `sozlesme.ts` çözücüleri, `hata.ts` tablosu,
 * `kural/kanon.ts` Ed25519 doğrulaması, `kural/perps.rules.ts` (kotasyon
 * eşitliği). Yalnız taşıma (fetch + ws) test ortamınındır.
 *
 *  U1 yükleme: dört pazar, imza anahtarı, terminal açık
 *  U2 kotasyon = istemci kural kopyası (aynı tikle, 1e-9) · Ranked 409
 *  U3 aç (TP/SL uzak) → ikinci açılış 409 POSITION_OPEN
 *  U4 tetik: TP değişir · yanlış yöndeki TP 422 {field: tp}
 *  U5 kapat → karne → Ed25519 Verify GEÇERLİ (sunucunun imzası, RN'in doğrulaması)
 *  U6 gözcü: TAKE-PROFIT · STOP-LOSS · TRAILING STOP canlı fiyatla tetiklenir,
 *     WS `positionClosedDetail` karneyi koyar, imza geçerli
 *  U7 OFFLINE pazar (o an tiki > 5 s olan) → 409 PRICE_OFFLINE, hiçbir şey açılmaz
 */
import { writeFileSync } from 'fs';
import { sunucuHatasiniSinifla, TerminalIstekHatasi } from '../hata';
import { terminalDeposuKur, type TerminalIstemcisi } from '../servis';
import { quote } from '../kural/perps.rules';
import type { Market, MarketId } from '../kural/tipler';

const URL_ = process.env.SK_E2E_URL;
const UID = process.env.SK_E2E_UID ?? 'sk_a9_e2e_oyuncu_0000000001';
const tanimla = URL_ ? describe : describe.skip;
const TOKEN = `mock-token.${Buffer.from(JSON.stringify({ uid: UID, anon: true })).toString('base64url')}`;

const gunluk: Array<Record<string, unknown>> = [];
const yaz = (olay: string, veri: Record<string, unknown> = {}) => gunluk.push({ an: new Date().toISOString(), olay, ...veri });

const istemci: TerminalIstemcisi = async (yol, yontem, govde) => {
  let res: Response;
  try {
    res = await fetch(`${URL_}${yol}`, {
      method: yontem,
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', 'Accept-Language': 'en' },
      body: govde === undefined ? undefined : JSON.stringify(govde),
    });
  } catch {
    throw new TerminalIstekHatasi({ tur: 'ulasilamadi' });
  }
  const metin = await res.text();
  const json = metin ? JSON.parse(metin) : undefined;
  if (!res.ok) {
    const h = sunucuHatasiniSinifla({ status: res.status, code: json?.code, details: json?.details });
    yaz('http.hata', { yol, yontem, durum: res.status, kod: json?.code, tur: h.tur, alan: h.alan });
    throw new TerminalIstekHatasi(h);
  }
  return json;
};

let n = 0;
const depo = terminalDeposuKur({ istemci, oturum: () => true, anahtar: () => `a9-e2e-${Date.now()}-${++n}` });
const S = () => depo.getState();
const bekle = (ms: number) => new Promise(r => setTimeout(r, ms));

let soket: { close(): void } | null = null;
const wsBaglan = () =>
  new Promise<void>((coz, red) => {
    const WS = require('ws');
    const s = new WS(`${URL_!.replace(/^http/, 'ws')}?token=${encodeURIComponent(TOKEN)}`);
    soket = s;
    s.on('open', () => {
      s.send(JSON.stringify({ type: 'subscribe', payload: { topics: ['activeMissions'] } }));
      coz();
    });
    s.on('error', red);
    s.on('message', (ham: Buffer) => {
      try {
        const m = JSON.parse(ham.toString());
        if (m.type === 'positionClosedDetail' || m.type === 'positionsDirty') {
          yaz(`ws.${m.type}`, { reason: m.payload?.reason, positionId: m.payload?.positionId, imzali: !!m.payload?.signature });
          S().wsMesaji(m);
        }
      } catch {
        // bozuk kare yok sayılır
      }
    });
  });

/** Pazarın o anki canlı tiki (sunucunun `feed`i). */
const tik = async (id: string) => {
  await S().yenile();
  const p = S().pazarlar.find(x => x.id === id)!;
  return p;
};

const marketOf = (id: string): Market => {
  const p = S().pazarlar.find(x => x.id === id)!;
  return { id: p.id as MarketId, symbol: p.symbol, name: p.name, openFeeBps: p.openFeeBps, closeFeeBps: p.closeFeeBps, impactUsdPerBps: p.impactUsdPerBps, borrowPctPerHour: p.borrowPctPerHour, slippageBps: p.slippageBps };
};

const formuKur = (sembol: string, marj: string, tp = '', sl = '', trail = '') => {
  const e = S().emirOlayi;
  e({ tur: 'SEMBOL', sembol });
  e({ tur: 'YAZ', alan: 'marjMetni', metin: marj });
  e({ tur: 'YAZ', alan: 'tpMetni', metin: tp });
  e({ tur: 'YAZ', alan: 'slMetni', metin: sl });
  e({ tur: 'YAZ', alan: 'trailMetni', metin: trail });
};

/** Gözcünün karnesini bekler (WS); süre dolarsa null. */
const karneBekle = async (id: string, ms: number) => {
  const son = Date.now() + ms;
  while (Date.now() < son) {
    if (S().karne?.id === id) return S().karne;
    await bekle(250);
  }
  return null;
};

tanimla('A-9 uçtan uca (yerel sunucu)', () => {
  jest.setTimeout(900_000);

  beforeAll(async () => {
    await wsBaglan();
    yaz('ws.bagli');
  });

  afterAll(() => {
    soket?.close();
    if (process.env.SK_E2E_KAYIT) writeFileSync(process.env.SK_E2E_KAYIT, JSON.stringify(gunluk, null, 2));
  });

  it('U1 yükleme', async () => {
    await S().yukle();
    expect(S().acik).toBe(true);
    expect(S().pazarlar.map(p => p.id)).toEqual(['BTC', 'ETH', 'SOL', 'JUP']);
    expect(S().imzaAnahtari?.alg).toBe('ed25519');
    yaz('U1', { pazarlar: S().pazarlar.map(p => `${p.id}:${p.feed.status}`), anahtar: S().imzaAnahtari?.keyId, acikPozisyon: S().pozisyonlar.length });
  });

  it('U2 kotasyon = kural kopyası · Ranked 409', async () => {
    formuKur('BTC', '100');
    expect(await S().kotasyonIste('fun')).toBe('tamam');
    const k = S().emir.kotasyon!;
    const yerel = quote(marketOf('BTC'), 'long', 100, k.leverage!, k.markPrice!);
    for (const a of ['size', 'qty', 'entryPrice', 'openFee', 'impactFee', 'slippageUsd', 'closeFee', 'borrowPerHour', 'collateral', 'liqPrice', 'openCosts'] as const) {
      expect(Math.abs(k[a] - yerel[a])).toBeLessThan(1e-9);
    }
    expect(S().emir.kaldirac).toBe(1);
    expect(k.battery?.gold).toBe(1);
    yaz('U2.fun', { markPrice: k.markPrice, entry: k.entryPrice, openFee: k.openFee, liq: k.liqPrice, kural_esit: true });
    expect(await S().kotasyonIste('ranked')).toBe('dustu');
    expect(S().emir.hata?.tur).toBe('rankedKapali');
    yaz('U2.ranked', { tur: S().emir.hata?.tur, kod: S().emir.hata?.kod });
  });

  let acikId = '';
  it('U3 aç → ikinci açılış 409', async () => {
    const p = await tik('BTC');
    const f = p.feed.price!;
    formuKur('BTC', '100', String(Math.round(f * 1.5)), String(Math.round(f * 0.5)));
    expect(await S().ac('long', 'fun', true)).toBe(true);
    const poz = S().pozisyonlar.find(x => x.rulesVersion === 'SK_1')!;
    acikId = poz.id;
    expect(poz).toMatchObject({ side: 'long', mode: 'fun', marketId: 'BTC' });
    expect(S().emir).toMatchObject({ asama: 'bos', tpMetni: '', slMetni: '', marjMetni: '100' });
    yaz('U3.acildi', { id: poz.id, entry: (poz as { entryPrice: number }).entryPrice, liq: (poz as { liqPrice: number }).liqPrice });
    expect(await S().ac('short', 'fun', true)).toBe(false);
    expect(S().emir.hata?.tur).toBe('pozisyonAcik');
  });

  it('U4 tetik: TP değişir · yanlış yön 422', async () => {
    const f = (await tik('BTC')).feed.price!;
    expect(await S().tetikUygula(acikId, { tp: Math.round(f * 1.4) })).toBe(true);
    const poz = S().pozisyonlar.find(x => x.id === acikId) as { tp: number };
    expect(poz.tp).toBe(Math.round(f * 1.4));
    expect(await S().tetikUygula(acikId, { tp: Math.round(f * 0.9) })).toBe(false);
    expect(S().kartlar[acikId].hata).toMatchObject({ tur: 'tetikGecersiz', alan: 'tp' });
    yaz('U4', { yeniTp: poz.tp, hata: S().kartlar[acikId].hata });
  });

  it('U5 kapat → karne → Verify geçerli', async () => {
    const k = await S().kapat(acikId, true);
    expect(k?.id).toBe(acikId);
    expect(k?.reason).toBe('manual');
    expect(k?.signatureVersion).toBe('v2-ed25519');
    expect(S().karne?.id).toBe(acikId);
    expect(S().dogrula(k!)).toBe('gecerli');
    // Bir alanı bozulmuş kopya geçersiz (kanon gerçekten imzalanan metin).
    expect(S().dogrula({ ...k!, id: k!.id, pnlNetUsd: k!.pnlNetUsd + 0.01 })).toBe('gecersiz');
    S().dogrula(k!);
    yaz('U5', { reason: k?.reason, pnlNetUsd: k?.pnlNetUsd, costs: k?.costs.total, imza: k?.signature?.slice(0, 10), dogrulama: 'gecerli' });
    await S().yenile();
    expect(S().islemler.some(t => t.id === acikId)).toBe(true);
    expect(S().ayMaliyetiUsd ?? 0).toBeGreaterThan(0);
    S().karneDus();
  });

  /**
   * Canlı fiyat yön seçmez: seviye ±0,003% konur; 75 sn'de tetiklenmezse
   * pozisyon ELLE kapatılır (kayda geçer) ve taze tikle yeniden açılır.
   */
  const gozcuVakasi = async (ad: string, sebep: string, form: (f: number) => [string, string, string]) => {
    for (let deneme = 0; deneme < 6; deneme++) {
      const f = (await tik('BTC')).feed.price!;
      const [tp, sl, tr] = form(f);
      formuKur('BTC', '50', tp, sl, tr);
      const oldu = await S().ac('long', 'fun', true);
      if (!oldu) {
        yaz(`${ad}.acilmadi`, { deneme, hata: S().emir.hata });
        if (S().emir.hata?.tur === 'tetikGecersiz') continue; // fiyat seviyeyi geçti: taze tikle yeniden
        throw new Error(`açılmadı: ${JSON.stringify(S().emir.hata)}`);
      }
      const id = S().pozisyonlar.find(x => x.rulesVersion === 'SK_1')!.id;
      yaz(`${ad}.acildi`, { deneme, id, f, tp, sl, tr });
      const k = await karneBekle(id, 75_000);
      if (!k) {
        const elle = await S().kapat(id, true);
        yaz(`${ad}.tetiklenmedi_elle_kapandi`, { deneme, id, reason: elle?.reason ?? null });
        S().karneDus();
        continue;
      }
      yaz(`${ad}.kapandi`, { deneme, id, reason: k.reason, exit: k.exitPrice, sure_ms: Date.parse(k.closedAt) - Date.parse(k.openedAt) });
      expect(k.reason).toBe(sebep);
      expect(S().dogrula(k)).toBe('gecerli');
      S().karneDus();
      return k;
    }
    return null;
  };

  it('U6a gözcü TAKE-PROFIT (canlı)', async () => {
    const k = await gozcuVakasi('U6a', 'take-profit', f => [(f * 1.00003).toFixed(2), '', '']);
    expect(k).not.toBeNull();
  });

  it('U6b gözcü STOP-LOSS (canlı)', async () => {
    const k = await gozcuVakasi('U6b', 'stop-loss', f => ['', (f * 0.99997).toFixed(2), '']);
    expect(k).not.toBeNull();
  });

  it('U6c gözcü TRAILING STOP (canlı)', async () => {
    const k = await gozcuVakasi('U6c', 'trailing-stop', () => ['', '', '0.003']);
    expect(k).not.toBeNull();
  });

  it('U7 OFFLINE pazar → 409 PRICE_OFFLINE', async () => {
    await S().yenile();
    const kapali = S().pazarlar.find(p => p.feed.status === 'offline');
    if (!kapali) {
      yaz('U7.olculemedi', { neden: 'o an dört pazar da LIVE' });
      return;
    }
    const once = S().pozisyonlar.length;
    formuKur(kapali.id, '20');
    expect(await S().kotasyonIste('fun')).toBe('dustu');
    expect(S().emir.hata?.tur).toBe('fiyatYok');
    expect(await S().ac('long', 'fun', true)).toBe(false);
    expect(S().emir.hata?.tur).toBe('fiyatYok');
    expect(S().pozisyonlar.length).toBe(once);
    yaz('U7', { pazar: kapali.id, ageMs: kapali.feed.ageMs, tur: 'fiyatYok' });
  });
});
