/**
 * X165-r · DERSLER KARAR 153 — RN SK_1 pozisyon PnL'i canlı ve yaşlı.
 *
 *  S  SÖZLEŞME — WS `pnlUpdate`/`equityUpdate` ve REST `pnlAsOf` adları Server KAYNAĞINA çivili (filo env'i:
 *     `kardesKaynak('Server')`, `git show <ref>`); fikstür Server'ın kendi testinden (`tests/sk/sk-x165-ws.test.ts`).
 *  Ö6 OKUYUCU — `pcs` okunur (1.3 `pnl` okuyordu → satır hiç yazılmıyordu); `asOf` taşınır; okunamayan yük düşer.
 *  K3 YAŞ — `şimdi − asOf > 5 sn` → soluk + «son görülen · N sn»; tam 5 sn taze; `asOf` yok → sayı aynen.
 *  K4 SEÇİM — REST ile canlıdan ANI YENİ olan (X159).
 *  455 TEK EV — SK_1 satırı istemcide hesaplanmaz: satır PnL'i yalnız `useSatirPnl`den (`useCalculatedPnL(`
 *     çağrısı başka yerde 0); equity yolu `rulesVersion` okumaz, toplamaz (KARAR 153 Ek).
 */
import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../tools/jest/altSurec';
import * as fs from 'fs';
import * as path from 'path';
import { kardesKaynak, kosullu } from '../../../../tools/jest/kardesDepo';
import { asOfMs, canliPnlKaresiYazilir, pnlFromWire, pnlListesiFromWire } from '../pnl.wire';
import { equityFromWire } from '../equity.wire';
import { emitPnlUpdate, emitEquityUpdate, sonCanliPnl, subscribePnl, type PnlData } from '../pnl.registry';
import { BAYAT_GORUNURLUK, TAZE_MS, canliSecim, yasDurumu, yasSatiri } from '../pnlYasi';

const BRUT = 99.99;
jest.mock('../../../hook/useCalculatedPnl', () => ({
  useCalculatedPnL: () => ({ pnl: 99.99, pnlPercent: 9.99, formattedPercent: '+9.99%', isProfit: true }),
}));

jest.mock('../../../providers/ThemeProvider/ThemeProvider', () => ({
  useTheme: () => ({ theme: { colors: { surface: '#111', text: { muted2: '#777' } } } }),
}));

// Üst bar tüketicilerinin render testi için: kanca dönüşü testten sürülür (gerçek kanca ayrı testte requireActual).
let mockUstBar: { unrealizedPnlUsd: string; projectedUsd: string; hasPositions: boolean; yas: { bayat: boolean; sn: number } | null } = {
  unrealizedPnlUsd: '12.34',
  projectedUsd: '3512.34',
  hasPositions: true,
  yas: null,
};
jest.mock('../../../hook/useUnrealizedPnl', () => ({ useUnrealizedPnl: () => mockUstBar }));
jest.mock('../../../hook/market/market.hook', () => ({
  useMarketFeed: () => ({ data: { pages: [{ data: [{ id: 'p1' }] }] } }),
  useCloseAllPositions: () => ({ closeAll: jest.fn(), isClosing: false }),
}));

let wsDinleyici: ((m: { type: string; payload: unknown }) => void) | null = null;
const gonderilen: unknown[] = [];
jest.mock('../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({
    isConnected: true,
    sendMessage: (m: unknown) => {
      gonderilen.push(m);
      return true;
    },
    subscribeMessages: (f: (m: { type: string; payload: unknown }) => void) => {
      wsDinleyici = f;
      return () => {
        wsDinleyici = null;
      };
    },
  }),
}));

// eslint-disable-next-line import/first
import { PnLFeedHandler } from '../../../components/PnLFeedHandler';
// eslint-disable-next-line import/first
import { useSatirPnl, type SatirPnl } from '../../../hook/market/useSatirPnl';
// eslint-disable-next-line import/first
import PnlDisplay from '../../../screens/TerminalScreen/components/TradeCards/shared/PnlDisplay';
// eslint-disable-next-line import/first
import CurrencyCard, { YAS_EN_KUCUK_OLCEK, YAS_HUCRESI_GENISLIGI } from '../../../components/SubHeader/CurrencyCard';
// eslint-disable-next-line import/first
import UPnlBar from '../../../screens/TerminalScreen/Contents/CryptoContent/components/UPnlBar';
// eslint-disable-next-line import/first
import RealizeSheet from '../../../screens/TerminalScreen/Contents/CryptoContent/components/RealizeSheet';

const T0 = Date.parse('2026-11-13T12:00:00.000Z');
const iso = (ms: number) => new Date(ms).toISOString();
const metinler = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));
const opaklik = (stil: unknown): number | undefined => {
  const duz = [stil].flat(Infinity).filter(Boolean) as Array<{ opacity?: number }>;
  return duz.reduce<number | undefined>((o, s) => (s.opacity !== undefined ? s.opacity : o), undefined);
};

// ── Server kaynağı ──────────────────────────────────────────────────────────
const KS = kardesKaynak('Server');
const serverOku = (yol: string): string | null => {
  try {
    return execFileSync('git', ['-C', KS.kok, 'show', `${KS.ref}:${yol}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
};
const GOZCU = serverOku('src/features/sk-terminal/terminal.gozcu.ts');
const EQUITY = serverOku('src/features/leverage/activeMission/equity.projected.ts');
const SERVIS = serverOku('src/features/leverage/activeMission/activeMission.service.ts');
const KONTROL = serverOku('src/features/leverage/activeMission/activeMission.controller.ts');
const WS_TEST = serverOku('tests/sk/sk-x165-ws.test.ts');
const serverVar = [GOZCU, EQUITY, SERVIS, KONTROL, WS_TEST].every(s => s !== null);

const yorumsuz = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
/** `export type Ad = { a: x; b?: y }` / `export interface Ad { … }` → alan adları (sıralı, `?` atılır). */
const tipAlanlari = (kaynak: string, bas: string): string[] => {
  const i = kaynak.indexOf(bas);
  if (i < 0) return [];
  const govde = yorumsuz(kaynak.slice(kaynak.indexOf('{', i) + 1));
  let derinlik = 1;
  let son = 0;
  for (; son < govde.length && derinlik > 0; son++) {
    if (govde[son] === '{') derinlik++;
    if (govde[son] === '}') derinlik--;
  }
  return Array.from(govde.slice(0, son - 1).matchAll(/(\w+)\??\s*:/g)).map(m => m[1]);
};
/** Server testindeki `it('<ad>' … const p = {…};` nesnesi (UID yerine sabit). */
const fikstur = (ad: string): Record<string, unknown> | null => {
  if (!WS_TEST) return null;
  const m = WS_TEST.match(new RegExp(`it\\('${ad}[\\s\\S]*?const p = (\\{[^;]*\\});`));
  // eslint-disable-next-line no-new-func
  return m ? (new Function('UID', `return ${m[1]};`)('uid-fikstur') as Record<string, unknown>) : null;
};
const RN_TIPLER = fs.readFileSync(path.resolve(__dirname, '../../../providers/WebSocketProvider/types.ts'), 'utf8');
const RN_POZISYON = fs.readFileSync(path.resolve(__dirname, '../market.types.ts'), 'utf8');

describe('S · Server sözleşmesine çivi', () => {
  kosullu(serverVar, 'Server')('S1 pnlUpdate: RN tipi = Server `Sk1PnlPayload` (alan `pcs`, `pnl` YOK)', () => {
    const server = tipAlanlari(GOZCU!, 'export type Sk1PnlPayload');
    expect(server).toEqual(['positionId', 'userId', 'pcs', 'asOf', 'rulesVersion']);
    expect(tipAlanlari(RN_TIPLER, 'export interface PnlUpdatePayload')).toEqual(server);
  });

  kosullu(serverVar, 'Server')('S2 equityUpdate: RN tipi = Server `EquityPayload`', () => {
    const server = tipAlanlari(EQUITY!, 'export type EquityPayload');
    expect(server).toEqual(['userId', 'balanceP1x', 'reservedP1x', 'baseEnergy', 'pendingCraftP1x', 'projectedP1x', 'asOf', 'rulesVersion']);
    expect(tipAlanlari(RN_TIPLER, 'export interface EquityUpdatePayload')).toEqual(server);
  });

  kosullu(serverVar, 'Server')('S3 REST: SK_1 satırı `pnlAsOf` taşır, controller silmez; RN `IPosition` okur', () => {
    expect(yorumsuz(SERVIS!)).toMatch(/pnlAsOf:\s*canli\.asOf/);
    expect(yorumsuz(KONTROL!)).toMatch(/result\.pnlUsd = String\(result\.craftedP1x/);
    expect(KONTROL!).not.toMatch(/'pnlAsOf'|'rulesVersion'/); // INTERNAL_FIELDS'te değil → telde kalır
    const alanlar = tipAlanlari(RN_POZISYON, 'export interface IPosition');
    expect(alanlar).toEqual(expect.arrayContaining(['pnlUsd', 'rulesVersion', 'pnlAsOf']));
  });

  kosullu(serverVar, 'Server')('S4 Server fikstürü (W1 SK_1 · W2 CH_13 · W4 equity) RN okuyucusundan geçer', () => {
    const w1 = fikstur('W1');
    const w2 = fikstur('W2');
    const w4 = fikstur('W4');
    expect(w1 && w2 && w4).toBeTruthy();
    expect(pnlFromWire(w1)).toEqual({ positionId: w1!.positionId, pnl: Number(w1!.pcs), sk1: true, asOf: Date.parse(String(w1!.asOf)) });
    expect(pnlFromWire(w2)).toEqual({ positionId: w2!.positionId, pnl: Number(w2!.pcs), sk1: false });
    expect(canliPnlKaresiYazilir(pnlFromWire(w1)!)).toBe(true);
    expect(canliPnlKaresiYazilir(pnlFromWire(w2)!)).toBe(false);
    expect(equityFromWire(w4)).toEqual({
      balanceUsd: w4!.balanceP1x,
      projectedUsd: w4!.projectedP1x,
      unrealizedPnlUsd: w4!.pendingCraftP1x,
      asOf: Date.parse(String(w4!.asOf)),
    });
  });
});

describe('Ö6 · okuyucu', () => {
  it('`pcs` okunur; eski `pnl` yalnız ikinci kaynak; `pcs` önceliklidir', () => {
    expect(pnlFromWire({ positionId: 'a', userId: 'u', pcs: '12.34' })).toEqual({ positionId: 'a', pnl: 12.34, sk1: false });
    expect(pnlFromWire({ positionId: 'a', userId: 'u', pnl: '-3.10' })).toEqual({ positionId: 'a', pnl: -3.1, sk1: false });
    expect(pnlFromWire({ positionId: 'a', pcs: '1.00', pnl: '9.00' })?.pnl).toBe(1);
  });

  it('okunamayan yük düşer (okunamadı ≠ 0): kimliksiz, değersiz, boş dize, NaN', () => {
    expect(pnlFromWire(null)).toBeNull();
    expect(pnlFromWire({ pcs: '1.00' })).toBeNull();
    expect(pnlFromWire({ positionId: 'a' })).toBeNull();
    expect(pnlFromWire({ positionId: 'a', pcs: '' })).toBeNull();
    expect(pnlFromWire({ positionId: 'a', pcs: 'x' })).toBeNull();
    expect(pnlListesiFromWire([{ positionId: 'a', pcs: '1' }, { positionId: 'b' }])).toEqual([{ positionId: 'a', pnl: 1, sk1: false }]);
  });

  it('`asOf` ISO → ms; çözülmeyen an YOK sayılır (uydurma an yok)', () => {
    expect(asOfMs('2026-11-13T12:00:00.500Z')).toBe(T0 + 500);
    expect(asOfMs('x')).toBeUndefined();
    expect(asOfMs(123)).toBeUndefined();
    expect(pnlFromWire({ positionId: 'a', pcs: '1', asOf: 'x', rulesVersion: 'SK_1' })).toEqual({ positionId: 'a', pnl: 1, sk1: true });
  });

  it('equity: `asOf` taşınır; CH_13 yayınında yok; `rulesVersion` değeri DEĞİŞTİRMEZ', () => {
    const tam = { userId: 'u', balanceP1x: '2500.00', reservedP1x: '0.00', baseEnergy: '1000.00', pendingCraftP1x: '12.34', projectedP1x: '3512.34' };
    expect(equityFromWire(tam)).toEqual({ balanceUsd: '2500.00', projectedUsd: '3512.34', unrealizedPnlUsd: '12.34' });
    const sk1 = equityFromWire({ ...tam, asOf: iso(T0), rulesVersion: 'SK_1' });
    const ch = equityFromWire({ ...tam, asOf: iso(T0), rulesVersion: 'CH_13' });
    expect(sk1).toEqual({ balanceUsd: '2500.00', projectedUsd: '3512.34', unrealizedPnlUsd: '12.34', asOf: T0 });
    expect(ch).toEqual(sk1);
  });

  it('PnLFeedHandler: SK_1 karesi `pcs` + `asOf` ile yazılır; etiketsiz (CH_13) kare YAZILMAZ (CH_13 kapısı · X185)', () => {
    const gelen: PnlData[] = [];
    const birak = subscribePnl('pos-s1', d => gelen.push(d));
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<PnLFeedHandler />);
    });
    expect(gonderilen).toContainEqual({ type: 'subscribe', payload: { topics: ['pcs'], positionIds: [] } });
    act(() => {
      wsDinleyici!({ type: 'pnlUpdate', payload: { positionId: 'pos-s1', userId: 'u', pcs: '12.34', asOf: iso(T0), rulesVersion: 'SK_1' } });
      wsDinleyici!({ type: 'pnlUpdate', payload: { positionId: 'pos-s1', userId: 'u', pcs: '-3.10' } });
      wsDinleyici!({ type: 'pnlUpdate', payload: { positionId: 'pos-s1', userId: 'u', pcs: '-4.00', rulesVersion: 'CH_13' } });
      wsDinleyici!({ type: 'pnlUpdate', payload: [{ positionId: 'pos-s1', userId: 'u', pcs: '-5.00' }] });
    });
    expect(gelen).toEqual([{ positionId: 'pos-s1', pnl: 12.34, asOf: T0 }]);
    expect(sonCanliPnl('pos-s1')).toEqual({ positionId: 'pos-s1', pnl: 12.34, asOf: T0 });
    birak();
    act(() => r.unmount());
  });

  it('kayıt son canlı değeri tutar: kart yayından SONRA kurulsa da canlıyı görür', () => {
    emitPnlUpdate('pos-gec', '7.50', T0);
    expect(sonCanliPnl('pos-gec')).toEqual({ positionId: 'pos-gec', pnl: 7.5, asOf: T0 });
    emitPnlUpdate('pos-gec', 'x', T0 + 1);
    expect(sonCanliPnl('pos-gec')?.pnl).toBe(7.5);
  });
});

describe('K3 · yaş', () => {
  it('tek eşik 5 sn: tam 5000 ms taze, 5001 ms bayat; satır «last seen · N s»', () => {
    expect(TAZE_MS).toBe(5000);
    expect(BAYAT_GORUNURLUK).toBe(0.6);
    expect(yasDurumu(T0, T0 + 5000)).toEqual({ bayat: false, sn: 5 });
    expect(yasDurumu(T0, T0 + 5001)).toEqual({ bayat: true, sn: 5 });
    expect(yasSatiri(yasDurumu(T0, T0 + 5000))).toBeNull();
    expect(yasSatiri(yasDurumu(T0, T0 + 6000))).toBe('last seen · 6 s');
  });

  it('`asOf` yok → yaş yok, satır yok (sayı aynen); gelecekteki an 0 sn', () => {
    expect(yasDurumu(undefined, T0)).toBeNull();
    expect(yasSatiri(null)).toBeNull();
    expect(yasDurumu(T0 + 3000, T0)).toEqual({ bayat: false, sn: 0 });
  });

  it('PnlDisplay: bayat → değer 0.6 + yaş satırı; taze ve yaşsız → düz, satır yok', () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<PnlDisplay pnlUsd="+$0.12" pnlPercent="+1.2%" isProfit yas={{ bayat: true, sn: 6 }} />);
    });
    expect(metinler(r)).toContain('last seen · 6 s');
    expect(opaklik(r.root.findByProps({ testID: 'pnl-soluk' }).props.style)).toBe(BAYAT_GORUNURLUK);
    for (const yas of [{ bayat: false, sn: 2 }, null, undefined]) {
      act(() => r.update(<PnlDisplay pnlUsd="+$0.12" pnlPercent="+1.2%" isProfit yas={yas} />));
      expect(r.root.findAllByProps({ testID: 'pnl-yas' })).toHaveLength(0);
      expect(r.root.findAllByProps({ testID: 'pnl-soluk' })).toHaveLength(0);
    }
    act(() => r.unmount());
  });

  it('üst bar hücresi: bayatken etiket satırı yaşı söyler, değer soluk; değilse «uPNL»', () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<CurrencyCard currency="uPNL" number="$35.12" yasSatiri="last seen · 7 s" />);
    });
    expect(metinler(r)).toEqual(['last seen · 7 s', '$35.12']);
    expect(opaklik(r.root.findByProps({ testID: 'pnl-soluk' }).props.style)).toBe(BAYAT_GORUNURLUK);
    act(() => r.update(<CurrencyCard currency="uPNL" number="$35.12" yasSatiri={null} />));
    expect(metinler(r)[1]).toBe('$35.12');
    expect(r.root.findAllByProps({ testID: 'pnl-soluk' })).toHaveLength(0);
    act(() => r.unmount());
  });

  it('yaş hücresi taşmaz: taze ve bayat AYNI sabit genişlik (üst sınır = alt sınır); metin tek satır, küçülür; öteki hücre serbest', () => {
    const genislik = (r: ReactTestRenderer.ReactTestRenderer) => {
      const duz = Object.assign({}, ...([r.root.findByProps({ testID: 'yas-hucresi' }).props.style].flat(Infinity).filter(Boolean)));
      return [duz.width, duz.minWidth, duz.maxWidth];
    };
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<CurrencyCard currency="uPNL" number="$35.12" yasSatiri={null} />);
    });
    const taze = genislik(r);
    expect(taze).toEqual([YAS_HUCRESI_GENISLIGI, YAS_HUCRESI_GENISLIGI, YAS_HUCRESI_GENISLIGI]);
    for (const satir of ['last seen · 59 s', 'son görülen · 59 sn', 'son görülen · 125 sn']) {
      act(() => r.update(<CurrencyCard currency="uPNL" number="$35.12" yasSatiri={satir} />));
      expect(genislik(r)).toEqual(taze);
      for (const t of r.root.findAllByType(Text)) {
        expect([t.props.numberOfLines, t.props.adjustsFontSizeToFit, t.props.minimumFontScale]).toEqual([1, true, YAS_EN_KUCUK_OLCEK]);
      }
    }
    act(() => r.update(<CurrencyCard currency="GOLD" number="—" />));
    expect(r.root.findAllByProps({ testID: 'yas-hucresi' })).toHaveLength(0);
    act(() => r.unmount());
  });

  it('uPNL şeridi ve realize sayfası: bayat → değer 0.6 + yaş satırı; taze/yaşsız → satır yok', () => {
    for (const El of [() => <UPnlBar onPress={() => {}} />, () => <RealizeSheet visible onClose={() => {}} />]) {
      mockUstBar = { ...mockUstBar, yas: { bayat: true, sn: 7 } };
      let r!: ReactTestRenderer.ReactTestRenderer;
      act(() => {
        r = ReactTestRenderer.create(<El />);
      });
      expect(metinler(r)).toContain('last seen · 7 s');
      expect(opaklik(r.root.findByProps({ testID: 'pnl-soluk' }).props.style)).toBe(BAYAT_GORUNURLUK);
      for (const yas of [{ bayat: false, sn: 3 }, null]) {
        mockUstBar = { ...mockUstBar, yas };
        act(() => r.update(<El />));
        expect(r.root.findAllByProps({ testID: 'pnl-yas' })).toHaveLength(0);
        expect(r.root.findAllByProps({ testID: 'pnl-soluk' })).toHaveLength(0);
      }
      act(() => r.unmount());
    }
  });
});

describe('K4 · seçim (X159)', () => {
  const canli = (pnl: number, asOf?: number): PnlData => (asOf === undefined ? { positionId: 'p', pnl } : { positionId: 'p', pnl, asOf });
  it('canlı yoksa REST; ikisinin anı varsa yeni olan; eşitlikte canlı; REST anı yoksa canlı', () => {
    expect(canliSecim({ pnl: 1, asOf: T0 }, undefined)).toEqual({ pnl: 1, asOf: T0 });
    expect(canliSecim({ pnl: 1, asOf: T0 }, canli(2, T0 + 1))).toEqual({ pnl: 2, asOf: T0 + 1 });
    expect(canliSecim({ pnl: 1, asOf: T0 + 2 }, canli(2, T0 + 1))).toEqual({ pnl: 1, asOf: T0 + 2 });
    expect(canliSecim({ pnl: 1, asOf: T0 }, canli(2, T0))).toEqual({ pnl: 2, asOf: T0 });
    expect(canliSecim({ pnl: 1 }, canli(2, T0))).toEqual({ pnl: 2, asOf: T0 });
  });
});

describe('455 · satır tek evden, SK_1 istemcide hesaplanmaz', () => {
  let son: SatirPnl | null = null;
  const Kart = (p: { id: string; rulesVersion?: string; pnlUsd: string; pnlAsOf?: string }) => {
    son = useSatirPnl({
      positionId: p.id,
      symbol: 'BTC',
      entryPrice: 100,
      leverage: 10,
      side: 'LONG',
      sizeUsd: 1000,
      pnlUsd: p.pnlUsd,
      rulesVersion: p.rulesVersion,
      pnlAsOf: p.pnlAsOf,
    });
    return null;
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(T0);
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('SK_1: REST net değer, sonra canlı `pcs`; brüt formül YOK; WS susunca 6. sn soluk + yaş, yeni yayında taze', () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<Kart id="sk1-a" rulesVersion="SK_1" pnlUsd="38.71" pnlAsOf={iso(T0)} />);
    });
    expect(son!.pnl).toBe(38.71);
    expect(son!.pnl).not.toBe(BRUT);
    expect(son!.pnlPercent).toBeCloseTo(38.71, 6); // teminat 1000/10 = 100
    expect(son!.yas).toEqual({ bayat: false, sn: 0 });

    act(() => emitPnlUpdate('sk1-a', '40.02', T0 + 1000));
    expect(son!.pnl).toBe(40.02);

    // Yayın anı T0+1000. Tam 5,000 sn (T0+6000) hâlâ taze; eşiği geçen ilk ms'de soluk (tek zamanlayıcı).
    act(() => jest.advanceTimersByTime(6000));
    expect(Date.now()).toBe(T0 + 6000);
    expect(son!.yas?.bayat).toBe(false); // tazeyken `sn` gösterilmez → her saniye çizim yok
    act(() => jest.advanceTimersByTime(1));
    expect(son!.yas?.bayat).toBe(true);
    expect(yasSatiri(son!.yas)).toBe('last seen · 5 s');
    // Bayatken ortak 1 Hz saat: «N sn» büyür.
    act(() => jest.advanceTimersByTime(3000));
    expect(yasSatiri(son!.yas)).toBe('last seen · 8 s');

    act(() => emitPnlUpdate('sk1-a', '41.00', Date.now()));
    expect(son!.pnl).toBe(41);
    expect(son!.yas?.bayat).toBe(false);
    act(() => r.unmount());
  });

  it('SK_1: REST anı canlıdan yeniyse REST (önbellek canlıyı ezmez, canlı da yeni yanıtı ezmez)', () => {
    act(() => {
      emitPnlUpdate('sk1-b', '5.00', T0);
    });
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<Kart id="sk1-b" rulesVersion="SK_1" pnlUsd="6.00" pnlAsOf={iso(T0 + 2000)} />);
    });
    expect(son!.pnl).toBe(6);
    act(() => r.update(<Kart id="sk1-b" rulesVersion="SK_1" pnlUsd="4.00" pnlAsOf={iso(T0 - 1000)} />));
    expect(son!.pnl).toBe(5);
    act(() => r.unmount());
  });

  it('SK_1 `pnlAsOf` yok (tik yok/eski sunucu): sayı aynen, yaş yok', () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<Kart id="sk1-c" rulesVersion="SK_1" pnlUsd="-2.50" />);
    });
    act(() => jest.advanceTimersByTime(60_000));
    expect(son!.pnl).toBe(-2.5);
    expect(son!.yas).toBeNull();
    act(() => r.unmount());
  });

  it('CH_13 / sürümsüz satır: bugünkü yol aynen (canlı yayın bu satırın sayısını değiştirmez), yaş yok', () => {
    for (const rv of ['CH_13', undefined]) {
      let r!: ReactTestRenderer.ReactTestRenderer;
      act(() => {
        r = ReactTestRenderer.create(<Kart id={`ch-${rv}`} rulesVersion={rv} pnlUsd="1.00" />);
      });
      act(() => emitPnlUpdate(`ch-${rv}`, '3.10', T0));
      expect(son!.pnl).toBe(BRUT);
      expect(son!.yas).toBeNull();
      act(() => r.unmount());
    }
  });

  it('tarama: `useCalculatedPnL(` yalnız tek evde; `.pnl` tel adı okunmaz; equity yolu `rulesVersion` okumaz', () => {
    const SRC = path.resolve(__dirname, '../../..');
    const dosyalar: string[] = [];
    const gez = (d: string) => {
      for (const a of fs.readdirSync(d, { withFileTypes: true })) {
        const y = path.join(d, a.name);
        if (a.isDirectory()) {
          if (a.name !== '__tests__' && a.name !== 'node_modules') gez(y);
        } else if (/\.(tsx?|jsx?)$/.test(a.name)) dosyalar.push(y);
      }
    };
    gez(SRC);
    const cagiranlar = dosyalar
      .filter(f => /useCalculatedPnL\(/.test(yorumsuz(fs.readFileSync(f, 'utf8'))))
      .map(f => path.relative(SRC, f))
      .sort();
    expect(cagiranlar).toEqual(['hook/market/useSatirPnl.ts']);

    // Aynı rol her yerde: `useUnrealizedPnl()` tüketen her yüzey yaşı gösterir; açık pozisyon kartları `yas`ı iletir.
    const ustTuketiciler = dosyalar
      .filter(f => /useUnrealizedPnl\(\)/.test(yorumsuz(fs.readFileSync(f, 'utf8'))))
      .map(f => path.relative(SRC, f))
      .sort();
    expect(ustTuketiciler.length).toBeGreaterThanOrEqual(4);
    for (const f of ustTuketiciler) {
      expect([f, /yasSatiri\(/.test(yorumsuz(fs.readFileSync(path.join(SRC, f), 'utf8')))]).toEqual([f, true]);
    }
    for (const f of [
      'screens/TerminalScreen/components/TradeCards/PositionCard/index.tsx',
      'screens/TerminalScreen/components/TradeCards/SignalCard/index.tsx',
    ]) {
      expect([f, /yas=\{yas\}/.test(fs.readFileSync(path.join(SRC, f), 'utf8'))]).toEqual([f, true]);
    }
    const pazarKarti = yorumsuz(fs.readFileSync(path.join(SRC, 'components/TradeCard/PositionCard.tsx'), 'utf8'));
    expect(pazarKarti).toMatch(/const satir = yasSatiri\(yas\)/);
    expect(pazarKarti).toMatch(/\{satir\}/);
    expect(yorumsuz(fs.readFileSync(path.join(SRC, 'screens/MarketScreen/Trades/TradeList.tsx'), 'utf8'))).toMatch(
      /rulesVersion=\{pos\.rulesVersion\}[\s\S]*pnlAsOf=\{pos\.pnlAsOf\}/,
    );

    const isleyici = yorumsuz(fs.readFileSync(path.join(SRC, 'components/PnLFeedHandler.tsx'), 'utf8'));
    expect(isleyici).not.toMatch(/(?:payload|item|msg)\.pnl\b/);
    expect(isleyici).toMatch(/pnlListesiFromWire\(msg\.payload\)\s*\.filter\(canliPnlKaresiYazilir\)/);
    // Equity yolu SEÇMEZ (KARAR 153 Ek): `rulesVersion` yalnız pnl kapısında (pnl.wire) okunur.
    for (const f of ['components/PnLFeedHandler.tsx', 'services/market/equity.wire.ts', 'hook/useUnrealizedPnl.ts', 'services/market/pnl.registry.ts']) {
      expect([f, /\.rulesVersion\b/.test(yorumsuz(fs.readFileSync(path.join(SRC, f), 'utf8')))]).toEqual([f, false]);
    }
  });

  it('üst bar kancası: açık pozisyon varken SK_1 toplamının yaşı 5 sn sonra soluk; asOf\'suz yayında yaş yok; pozisyon yoksa yok', () => {
    const { QueryClient, QueryClientProvider } = jest.requireActual('@tanstack/react-query');
    const { useUnrealizedPnl } = jest.requireActual('../../../hook/useUnrealizedPnl');
    const qc = new QueryClient();
    qc.setQueryData(['market-feed', 'positions'], { pages: [{ data: [{ id: 'p1' }] }] });
    let ust: { unrealizedPnlUsd: string; yas: unknown } | null = null;
    const Ust = () => {
      ust = useUnrealizedPnl();
      return null;
    };
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(
        <QueryClientProvider client={qc}>
          <Ust />
        </QueryClientProvider>,
      );
    });
    act(() => {
      jest.advanceTimersByTime(0);
      emitEquityUpdate({ balanceUsd: '2500.00', projectedUsd: '3512.34', unrealizedPnlUsd: '12.34', asOf: Date.now() });
    });
    expect(ust!.unrealizedPnlUsd).toBe('12.34');
    expect(yasSatiri(ust!.yas as never)).toBeNull();
    act(() => jest.advanceTimersByTime(5001));
    expect(yasSatiri(ust!.yas as never)).toBe('last seen · 5 s');
    // Ek karar 2: üst bar YALNIZ equityUpdate'ten — satır yayını (pnlUpdate) başlığı yazmaz, toplanmaz.
    const once = { u: ust!.unrealizedPnlUsd, y: yasSatiri(ust!.yas as never) };
    act(() => {
      emitPnlUpdate('p1', '999.99', Date.now());
      wsDinleyici?.({ type: 'pnlUpdate', payload: { positionId: 'p1', userId: 'u', pcs: '888.88', asOf: iso(Date.now()), rulesVersion: 'SK_1' } });
    });
    expect({ u: ust!.unrealizedPnlUsd, y: yasSatiri(ust!.yas as never) }).toEqual(once);
    act(() => emitEquityUpdate({ balanceUsd: '2500.00', projectedUsd: '3500.00', unrealizedPnlUsd: '0.00' }));
    expect(ust!.yas).toBeNull();
    act(() => {
      emitEquityUpdate({ balanceUsd: '2500.00', projectedUsd: '3512.34', unrealizedPnlUsd: '12.34', asOf: Date.now() - 9000 });
      qc.setQueryData(['market-feed', 'positions'], { pages: [{ data: [] }] });
      jest.advanceTimersByTime(0);
    });
    expect(ust!.yas).toBeNull();
    act(() => r.unmount());
  });

  it('üst bar: equity yayını toplam olarak kalır — son yayın aynen geçer, istemci birleştirmez', () => {
    const { subscribeEquity } = jest.requireActual('../pnl.registry');
    const goruldu: unknown[] = [];
    const birak = subscribeEquity((d: unknown) => goruldu.push(d));
    emitEquityUpdate({ balanceUsd: '1', projectedUsd: '10', unrealizedPnlUsd: '2', asOf: T0 });
    emitEquityUpdate({ balanceUsd: '1', projectedUsd: '11', unrealizedPnlUsd: '3' });
    expect(goruldu.slice(-2)).toEqual([
      { balanceUsd: '1', projectedUsd: '10', unrealizedPnlUsd: '2', asOf: T0 },
      { balanceUsd: '1', projectedUsd: '11', unrealizedPnlUsd: '3' },
    ]);
    birak();
  });
});

/**
 * X185-r · DERSLER KARAR 156 — Classic (CH_13) satırının TEK yazarı istemci kural yoludur. Worker'ın `pcs`
 * karesi (`rulesVersion`suz ya da `CH_13`) satırı YAZMAZ; SK_1 karesi yazar. Kapı (`PnLFeedHandler` →
 * `canliPnlKaresiYazilir`) geçici değil, ÜRÜN KURALIDIR: iki yazar ≤ 5 sn eski aynı sayıyı yaşsız getirip
 * titreşirdi (60.00 → 50.00 → 60.00). Yeniden açılma yalnız KARAR 156 (d) koşuluyla.
 */
describe('X185 · CH_13 karesi Classic satırını yazmaz (KARAR 156, ürün kuralı)', () => {
  const sonlar: Record<string, SatirPnl> = {};
  const Satir = (p: { id: string; rulesVersion?: string; pnlUsd: string }) => {
    sonlar[p.id] = useSatirPnl({
      positionId: p.id,
      symbol: 'BTC',
      entryPrice: 100,
      leverage: 5,
      side: 'LONG',
      sizeUsd: 5000,
      pnlUsd: p.pnlUsd,
      rulesVersion: p.rulesVersion,
    });
    return null;
  };

  it('uçtan uca: `rulesVersion`suz / CH_13 / dizi kare → Classic satırı istemci hesabında kalır, kayda bile girmez; SK_1 karesi SK_1 satırını yazar', () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(
        <>
          <PnLFeedHandler />
          <Satir id="x185-ch13" rulesVersion="CH_13" pnlUsd="0" />
          <Satir id="x185-surumsuz" pnlUsd="0" />
          <Satir id="x185-sk1" rulesVersion="SK_1" pnlUsd="1.00" />
        </>,
      );
    });
    // Kırmızıda da söküm: SK_1 satırının 1 Hz yaş saati açık kalırsa jest süreci çıkmaz (mutasyon koşusu asılır).
    try {
      expect(sonlar['x185-ch13'].pnl).toBe(BRUT);
      expect(sonlar['x185-surumsuz'].pnl).toBe(BRUT);

      act(() => {
        // Server CH_13 worker karesinin baytları: `{positionId,userId,pcs}` (asOf yok, rulesVersion yok).
        wsDinleyici!({ type: 'pnlUpdate', payload: { positionId: 'x185-ch13', userId: 'u', pcs: '50.00' } });
        wsDinleyici!({ type: 'pnlUpdate', payload: { positionId: 'x185-surumsuz', userId: 'u', pcs: '60.00' } });
        // İleride D uygulanırsa karenin taşıyacağı etiket — bugün yine yazılmaz.
        wsDinleyici!({ type: 'pnlUpdate', payload: { positionId: 'x185-ch13', userId: 'u', pcs: '50.00', asOf: iso(T0), rulesVersion: 'CH_13' } });
        wsDinleyici!({ type: 'pnlUpdate', payload: [{ positionId: 'x185-surumsuz', userId: 'u', pcs: '60.00' }] });
        wsDinleyici!({ type: 'pnlUpdate', payload: { positionId: 'x185-sk1', userId: 'u', pcs: '7.25', asOf: iso(T0), rulesVersion: 'SK_1' } });
      });

      for (const id of ['x185-ch13', 'x185-surumsuz']) {
        expect([id, sonlar[id].pnl, sonlar[id].yas, sonCanliPnl(id)]).toEqual([id, BRUT, null, undefined]);
      }
      expect(sonlar['x185-sk1'].pnl).toBe(7.25);
      expect(sonCanliPnl('x185-sk1')).toEqual({ positionId: 'x185-sk1', pnl: 7.25, asOf: T0 });
    } finally {
      act(() => r.unmount());
    }
  });

  it('kapı ürün kuralı olarak çivili: yalnız `rulesVersion: "SK_1"` geçer (büyük/küçük, boşluk, eksik etiket geçmez)', () => {
    const kare = (rv: unknown) => pnlFromWire({ positionId: 'k', userId: 'u', pcs: '1.00', rulesVersion: rv })!;
    expect(canliPnlKaresiYazilir(kare('SK_1'))).toBe(true);
    for (const rv of [undefined, null, '', 'CH_13', 'sk_1', 'SK_1 ', 'SK_2', 1]) {
      expect([rv, canliPnlKaresiYazilir(kare(rv))]).toEqual([rv, false]);
    }
    const SRC = path.resolve(__dirname, '../../..');
    const isleyici = fs.readFileSync(path.join(SRC, 'components/PnLFeedHandler.tsx'), 'utf8');
    const tel = fs.readFileSync(path.join(SRC, 'services/market/pnl.wire.ts'), 'utf8');
    // Yorum kuralın adını taşır: geçici iz («bugünkü gibi», KUYRUK) değil, KARAR 156.
    expect(isleyici).toMatch(/KARAR 156/);
    expect(tel).toMatch(/KARAR 156/);
    expect(`${isleyici}\n${tel}`).not.toMatch(/bugünkü gibi/);
  });
});
