/**
 * Kural kopyası · hata tablosu · biçim · besleme · dil · ayna (A-9).
 *
 *  K1 `kural/perps.rules.ts` Server'ın KENDİ vektör dosyasını (aynı sayılar,
 *     aynı tolerans) yeniden üretir — kopya sapmadı kanıtı.
 *  K2 hata tablosu: iOS'un sınıfladığı her kod + MATCH_OVER · MATCH_BUSY ·
 *     MATCH_MARKET · MATCH_NOT_FOUND · RANKED_* · MARGIN_TOO_SMALL; her
 *     türün EN ve TR metni var (dürüst satır susmaz).
 *  K3 biçim iOS `SKSanalDolar` ile aynı çıktı.
 *  K4 besleme hâli iOS `SKTerminalBesleme.durum` tablosu (5 s / 8 s).
 *  K5 dil: EN = TR anahtar kümesi, boş değer yok, `%` yer tutucu sayıları eş.
 *  K6 ayna manifesti dosyalarla tutarlı (sha256) — elle değişen kopya yakalanır.
 */
import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
import { closePosition, markPosition, openPosition, quote } from '../kural/perps.rules';
import type { Market, MarketId } from '../kural/tipler';
import vektorler from './vektorler/perps-sk1.json';
import { HATA_METNI, sunucuHatasiniSinifla, type HataTuru } from '../hata';
import { KAPANIS_SEBEBI, sebepMetni } from '../SkPozisyonPaneli';
import { kardes, olcumlu } from '../../../../tools/jest/kardesDepo';
import { fiyat, fiyatIkiHane, girdiSayisi, kademe, kaldiracYazisi, klavyeAdi, once, yuzde } from '../bicim';
import { isaretli, kisa, metin } from '../../para/sanalDolar';
import { oranTeminati } from '../makine';
import { beslemeHali, TAZELIK } from '../besleme';
import { bicimle, dilAnahtarlari } from '../dil';
import en from '../dil/en.json';
import tr from '../dil/tr.json';
import yerli from '../dil/yerli.json';

/** Server `sk-cekirdek/sk.config.ts` › `MARKETS` (07838f36) — e2e `GET /markets` ile aynısı ölçüldü. */
const MARKETS: Record<MarketId, Market> = {
  BTC: { id: 'BTC', symbol: 'BTCUSDT', name: 'Bitcoin', openFeeBps: 10, closeFeeBps: 10, impactUsdPerBps: 2_500_000, borrowPctPerHour: 0.0012, slippageBps: 1 },
  ETH: { id: 'ETH', symbol: 'ETHUSDT', name: 'Ethereum', openFeeBps: 10, closeFeeBps: 10, impactUsdPerBps: 1_500_000, borrowPctPerHour: 0.0014, slippageBps: 1 },
  SOL: { id: 'SOL', symbol: 'SOLUSDT', name: 'Solana', openFeeBps: 10, closeFeeBps: 10, impactUsdPerBps: 1_000_000, borrowPctPerHour: 0.0018, slippageBps: 2 },
  JUP: { id: 'JUP', symbol: 'JUPUSDT', name: 'Jupiter', openFeeBps: 10, closeFeeBps: 10, impactUsdPerBps: 150_000, borrowPctPerHour: 0.003, slippageBps: 6 },
};

describe('K1 · kural kopyası Server vektörlerini üretir', () => {
  it('vektör dosyası dört pazar × iki yön', () => {
    expect(vektorler.vakalar).toHaveLength(8);
  });
  for (const v of vektorler.vakalar) {
    const g = v.girdi;
    it(`${g.market} ${g.side}`, () => {
      const m = MARKETS[g.market as MarketId];
      const side = g.side as 'long' | 'short';
      const q = quote(m, side, g.margin, g.leverage, g.markPrice);
      const p = openPosition({ id: 'v', market: m, side, margin: g.margin, leverage: g.leverage, markPrice: g.markPrice, now: 0, keyboardId: 'kb' });
      const c = closePosition(p, g.closePrice, g.heldMs, 'manual');
      const b = v.beklenen;
      const yakin = (x: number, y: number) => expect(Math.abs(x - y)).toBeLessThan(vektorler.tolerans);
      yakin(q.openFee, b.openFee);
      yakin(q.impactFee, b.impactFee);
      yakin(q.slippageUsd, b.slippageUsd);
      yakin(q.closeFee, b.closeFee);
      yakin(q.collateral, b.collateral);
      yakin(q.entryPrice, b.entryPrice);
      yakin(markPosition(p, g.markPrice, 0).liqPrice, b.liqPrice);
      yakin(c.payout, b.kapanis.payout);
      yakin(c.pnlNet, b.kapanis.pnlNet);
      for (const k of ['open', 'impact', 'slippage', 'borrow', 'close', 'total'] as const) yakin(c.costs[k], b.kapanis.costs[k]);
    });
  }
});

describe('K2 · hata tablosu', () => {
  it.each<[number, string | undefined, HataTuru]>([
    [409, 'PRICE_OFFLINE', 'fiyatYok'],
    [409, 'POSITION_OPEN', 'pozisyonAcik'],
    [402, 'NO_FUNDS', 'bakiyeYok'],
    [409, 'NO_FUNDS', 'bakiyeYok'],
    [409, 'NO_BATTERY', 'bataryaYok'],
    [422, 'TRIGGER_INVALID', 'tetikGecersiz'],
    [422, 'MARGIN_TOO_SMALL', 'teminatYetmez'],
    [409, 'TRIAL_IN_RANKED', 'denemeRanked'],
    [409, 'KEYBOARD_CHANGED', 'klavyeDegisti'],
    [409, 'RANKED_NOT_OPEN', 'rankedKapali'],
    [409, 'OWN_KEYBOARD_REQUIRED', 'kendiKlavye'], // iOS 8cb4367c
    [403, 'ACCOUNT_LINK_REQUIRED', 'hesapBagla'],   // iOS 8cb4367c (KARAR 53)
    [409, 'MATCH_MODE', 'macModu'],                 // iOS 8cb4367c
    [409, 'RANKED_LANE_FULL', 'rankedDiger'],
    [409, 'MATCH_OVER', 'macBitti'],
    [409, 'MATCH_BUSY', 'macMesgul'],
    [409, 'MATCH_MARKET', 'macPazari'],
    [404, 'MATCH_NOT_FOUND', 'macYok'],
    [409, 'POSITION_STATE_CHANGED', 'durumDegisti'],
    [409, 'ACCOUNT_REQUIRED', 'hesapGerekli'],
    [401, undefined, 'hesapGerekli'],
    [404, 'POSITION_NOT_FOUND', 'bulunamadi'],
    [404, undefined, 'modulKapali'],
    [503, 'SIGNING_KEY_MISSING', 'kaynakYok'],
    [503, 'FEED_UNAVAILABLE', 'kaynakYok'],
    [409, 'BILINMEYEN', 'ulasilamadi'],
    [500, undefined, 'ulasilamadi'],
  ])('%i %s → %s', (status, code, tur) => {
    expect(sunucuHatasiniSinifla({ status, code }).tur).toBe(tur);
  });
  it('422 TRIGGER_INVALID alanı taşır', () => {
    expect(sunucuHatasiniSinifla({ status: 422, code: 'TRIGGER_INVALID', details: { field: 'sl' } }).alan).toBe('sl');
  });
  it('her türün EN ve TR metni var', () => {
    const enT = new Set(dilAnahtarlari('en'));
    const trT = new Set(dilAnahtarlari('tr'));
    for (const a of Object.values(HATA_METNI)) {
      expect(enT.has(a)).toBe(true);
      expect(trT.has(a)).toBe(true);
    }
  });
});

describe('K2b · kapanış sebebi (iOS SKKapanisSebebi = Server TerminalKapanisSebebi)', () => {
  const server = kardes('Server');
  olcumlu(server)('Server listesinin her sebebi etiketli (EN + TR anahtarı var); fazlası yok', () => {
    const adaptor = readFileSync(server.dosya('src/features/sk-terminal/terminal.adapter.ts')!, 'utf8');
    const satir = /export type TerminalKapanisSebebi =([^\n]*)/.exec(adaptor)![1];
    const sebepler = [...satir.matchAll(/'([a-z-]+)'/g)].map(x => x[1]);
    expect(sebepler).toContain('legend-lost');
    expect(Object.keys(KAPANIS_SEBEBI).sort()).toEqual([...sebepler].sort());
    const enT = new Set(dilAnahtarlari('en'));
    const trT = new Set(dilAnahtarlari('tr'));
    for (const [anahtar] of Object.values(KAPANIS_SEBEBI)) {
      expect(enT.has(anahtar)).toBe(true);
      expect(trT.has(anahtar)).toBe(true);
    }
  });
  it('etiket dil tablosundan; bilinmeyen sebep ham kalır', () => {
    expect(sebepMetni('legend-lost')).toBe('keyboard lost');
    expect(sebepMetni('trial-ended')).toBe('trial ended');
    expect(sebepMetni('yeni-sebep')).toBe('yeni-sebep');
  });
});

describe('K3 · biçim (iOS SKSanalDolar)', () => {
  it('sanal $ tek modülden (KARAR 52 R1) · EN aynı, TR kendi kuralıyla', () => {
    expect(metin(81100, 'en')).toBe('$81,100.00');
    expect(metin(81100, 'tr')).toBe('$81.100,00');
    expect(metin(1.005, 'en')).toBe('$1.01');
    expect(metin(-0.001, 'en')).toBe('$0.00');
    expect(metin(-2.5, 'en')).toBe('-$2.50');
    expect(metin(-2.5, 'tr')).toBe('-$2,50');
    expect(metin(NaN, 'tr')).toBe('—');
    expect(isaretli(0, 'en')).toBe('+$0.00');
    expect(isaretli(-12.345, 'en')).toBe('-$12.35');
    expect(isaretli(-12.345, 'tr')).toBe('-$12,35');
    expect(kisa(1_234_567, 'en')).toBe('$1.2M');
    expect(kisa(1_234_567, 'tr')).toBe('$1,2\u00A0Mn');
    expect(kisa(999.99, 'en')).toBe('$999');
    expect(kisa(1_999_999, 'en')).toBe('$1.9M');
  });
  it('oran teminatı: P1X bakiye ÷100, kuruşa aşağı, okunamazsa null', () => {
    expect(oranTeminati('1000000', 0.1, 'en')).toBe('1000.00');
    expect(oranTeminati(1_000_000, 1, 'en')).toBe('10000.00');
    expect(oranTeminati('12345', 0.25, 'en')).toBe('30.86');
    expect(oranTeminati('1', 0.5, 'en')).toBe('0.00');
    expect(oranTeminati(undefined, 0.1, 'en')).toBeNull();
    expect(oranTeminati(null, 0.1, 'en')).toBeNull();
    expect(oranTeminati('', 0.1, 'en')).toBeNull();
    expect(oranTeminati('abc', 0.1, 'en')).toBeNull();
    // TR (KARAR 52 i): girdi alanı, binlik yok, ondalık virgül; girdiSayisi geri okur.
    expect(oranTeminati('1000000', 0.1, 'tr')).toBe('1000,00');
    expect(oranTeminati('12345', 0.25, 'tr')).toBe('30,86');
    expect(girdiSayisi(oranTeminati('12345', 0.25, 'tr')!)).toBe(30.86);
  });
  it('fiyat · yüzde (KARAR 52 (i): dilin kuralıyla, tek biçimleyici sayi.ts)', () => {
    expect(fiyatIkiHane(81100, 'en')).toBe('$81,100.00');
    expect(fiyatIkiHane(81100, 'tr')).toBe('$81.100,00');
    expect(fiyatIkiHane(-0.001, 'en')).toBe('$0.00');
    expect(fiyatIkiHane(-5, 'tr')).toBe('-$5,00');
    expect(fiyatIkiHane(NaN, 'tr')).toBe('—');
    expect(yuzde(1.234, 'en')).toBe('+1.23%');
    expect(yuzde(1.234, 'tr')).toBe('+%1,23');
    expect(yuzde(-0.4, 'en')).toBe('-0.40%');
    expect(yuzde(-0.4, 'tr')).toBe('-%0,40');
    expect(yuzde(0, 'en')).toBe('0.00%'); // sıfır işaretsiz (eski kopya `+0.00%` basıyordu)
    expect(fiyat(81234.567, 'en')).toBe('$81,234.57');
    expect(fiyat(81234.567, 'tr')).toBe('$81.234,57');
    expect(fiyat(1.23456, 'tr')).toBe('$1,235');
    expect(fiyat(0.332109, 'en')).toBe('$0.33211');
    expect(fiyat(-150, 'tr')).toBe('-$150,000');
  });
  it('kaldıraç · kademe · klavye adı · zaman · girdi', () => {
    expect(kaldiracYazisi(1, 'en')).toBe('1.0x');
    expect(kaldiracYazisi(1, 'tr')).toBe('1,0x'); // KARAR 62
    expect(kaldiracYazisi(12.5, 'tr')).toBe('12,5x');
    expect(kademe(1)).toBe('standard');
    expect(kademe(2)).toBe('paragon');
    expect(kademe(250)).toBe('pal');
    expect(kademe(0)).toBeNull();
    expect(klavyeAdi('standard')).toBe("Satoshi's Keyboard Standard +0");
    const simdi = Date.parse('2026-10-01T10:00:00Z');
    expect(once('2026-10-01T09:59:30Z', 'now', simdi)).toBe('now');
    expect(once('2026-10-01T09:57:00Z', 'now', simdi)).toBe('3m');
    expect(once('2026-10-01T07:00:00Z', 'now', simdi)).toBe('3h');
    expect(once('bozuk', 'now', simdi)).toBe('—');
    expect(girdiSayisi('1,250.50')).toBe(1250.5);
    expect(girdiSayisi('1250,5')).toBe(1250.5);
    expect(girdiSayisi('1.250,5')).toBe(1250.5);
    expect(girdiSayisi('')).toBeNull();
    expect(girdiSayisi('-5')).toBeNull();
    expect(girdiSayisi('abc')).toBeNull();
  });
});

describe('K4 · besleme hâli (iOS tablosu)', () => {
  const h = (g: Partial<Parameters<typeof beslemeHali>[0]>) =>
    beslemeHali({ adresVar: true, soket: 'acik', sonTikYasiMs: null, akisYasiMs: null, baglanmaSuresiMs: null, ...g });
  it('üç hâl, tek sayı', () => {
    expect(TAZELIK).toEqual({ tazeMs: 5000, baglanmaMs: 8000, denetimMs: 1000 });
    expect(h({ adresVar: false, sonTikYasiMs: 0 })).toBe('cevrimdisi');
    expect(h({ soket: 'kapali', sonTikYasiMs: 0 })).toBe('cevrimdisi');
    expect(h({ soket: 'devredildi', sonTikYasiMs: 0 })).toBe('cevrimdisi');
    expect(h({ sonTikYasiMs: 5000 })).toBe('canli');
    expect(h({ sonTikYasiMs: 5001 })).toBe('cevrimdisi');
    expect(h({ soket: 'baglaniyor', baglanmaSuresiMs: 8000 })).toBe('baglaniyor');
    expect(h({ soket: 'baglaniyor', baglanmaSuresiMs: 8001 })).toBe('cevrimdisi');
    expect(h({ baglanmaSuresiMs: 100 })).toBe('baglaniyor');
  });
});

describe('K5 · dil', () => {
  it('EN = TR, boş yok, yer tutucular eş', () => {
    const e = en as Record<string, string>;
    const t = tr as Record<string, string>;
    expect(Object.keys(e).sort()).toEqual(Object.keys(t).sort());
    expect(Object.keys(yerli.en).sort()).toEqual(Object.keys(yerli.tr).sort());
    const say = (s: string) => (s.match(/%[@d]/g) ?? []).join('');
    for (const k of Object.keys(e)) {
      expect(e[k].trim()).not.toBe('');
      expect(t[k].trim()).not.toBe('');
      expect([k, say(t[k])]).toEqual([k, say(e[k])]);
    }
    expect(bicimle('last seen %@ · %d s', '$81,000.00', 12.7)).toBe('last seen $81,000.00 · 12 s');
  });
});

describe('K6 · ayna manifesti', () => {
  it('her kopyanın sha256ı manifestte yazılı olanla aynı', () => {
    const kok = join(__dirname, '..');
    const ayna = JSON.parse(readFileSync(join(kok, 'AYNA.json'), 'utf8')) as { dosyalar: Record<string, { sha256: string }> };
    const adlar = Object.keys(ayna.dosyalar);
    expect(adlar.length).toBe(10); // 2 dil + 6 ⓘ + kural + vektör (manifestin kendisi hariç)
    for (const ad of adlar) {
      const sha = createHash('sha256').update(readFileSync(join(kok, ad), 'utf8')).digest('hex');
      expect([ad, sha]).toEqual([ad, ayna.dosyalar[ad].sha256]);
    }
  });
});
