/**
 * A-20 · SÖZLEŞME — RN lonca ↔ Server `sk` (+ iOS metin/renk).
 *
 *   1. Tip alan listeleri = Server kaynağından üretilen `server-sekil.json`.
 *   2. REST: dilimin her çağrısı Server rota tablosunda VAR ve küme iOS'un
 *      çağırdığı kümeyle aynı (fazlası da eksiği de kırmızı).
 *   3. WS: `clash:changed` A-2 mesaj setinde; her sunucu sebebi işlenir.
 *   4. Metin: kaynakta geçen her anahtar + sunucunun her etki/yetenek/kart
 *      anahtarı EN ve TR tabloda var.
 * `sozlesme/nobet.sh` ayrıca JSON'ların KAYNAKTAN kaymadığını ölçer.
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import fs from 'fs';
import path from 'path';
import sekil from '../sozlesme/server-sekil.json';
import { ALANLAR } from '../servis/tipler';
import { CLASH_ANAHTAR, CLASH_WS_TIPI, clashDurtusunuIsle } from '../clash/durtu';
import { GELEN_TIPLER } from '../../../../providers/WebSocketProvider/mesajSeti';
import { loncaAnahtariVar } from '../dil';
import en from '../dil/en.json';
import tr from '../dil/tr.json';

const { istemciYollari, eslesir } = require('../../../../services/__contract__/istemci-yollari');
const snapshot = require('../../../../services/__contract__/server-rotalar.json');

const LONCA = path.resolve(__dirname, '..');
const SRC = path.resolve(__dirname, '../../../..');
const sirala = (a: readonly string[]) => [...a].sort();

describe('1 · alan listeleri = Server', () => {
  const ciftler: [string, readonly string[], string[]][] = [
    ...Object.entries(ALANLAR.clash).map(([k, v]) => [`clash.${k}`, v, (sekil.clash as any)[k]] as [string, readonly string[], string[]]),
    ...Object.entries(ALANLAR.orders).map(([k, v]) => [`orders.${k}`, v, (sekil.orders as any)[k]] as [string, readonly string[], string[]]),
  ];
  test.each(ciftler)('%s', (_ad, rn, server) => {
    expect(server).toBeDefined();
    expect(sirala(rn)).toEqual(sirala(server));
  });

  test('Server-3 `settlementAt` gönderir (iOS da okur; ayrışma kapandı — giderse bu test haber verir)', () => {
    expect(sekil.orders.standings).toContain('settlementAt');
    expect(ALANLAR.orders.standings).toContain('settlementAt');
  });

  test('iOS `GET /clashes`i maç görünümü sanar; Server yalnız özet döner (ölçülen ayrışma)', () => {
    for (const ios of ['stake', 'youAre', 'youSubmitted', 'canRaise']) {
      expect(sekil.clash.liste).not.toContain(ios);
      expect(sekil.clash.gorunum).toContain(ios);
    }
  });
});

describe('2 · REST', () => {
  const cagrilar: { key: string | null; yer: string }[] = istemciYollari(SRC).filter((c: { yer: string }) =>
    c.yer.startsWith('src/sk/ekranlar/lonca/'),
  );
  const anahtarlar = cagrilar.map(c => c.key);

  test('dilimin çağrı kümesi = iOS ClashService + OrdersService + SaluteStore', () => {
    expect(sirala(anahtarlar as string[])).toEqual(
      sirala([
        'GET /clashes/cards',
        'GET /clashes',
        'GET /clashes/{}',
        'GET /clashes/queue',
        'POST /clashes/queue',
        'DELETE /clashes/queue',
        'GET /clashes/ladder',
        'POST /clashes/{}/turn',
        'POST /clashes/{}/raise',
        'POST /clashes/{}/retreat',
        'GET /orders/standings',
        'GET /orders/feed',
        'POST /orders/feed/{}/salute',
      ]),
    );
  });

  test('her çağrı Server rota tablosunda var (snapshot)', () => {
    const rotalar = snapshot.rotalar.map((r: { key: string }) => r.key);
    const kirik = anahtarlar.filter(k => !rotalar.some((r: string) => eslesir(k, r)));
    expect(kirik).toEqual([]);
  });
});

describe('3 · WS dürtüsü', () => {
  test('tip adı Server ile aynı ve A-2 mesaj setinde', () => {
    expect(sekil.clash.wsTipi).toBe(CLASH_WS_TIPI);
    expect(GELEN_TIPLER).toContain(CLASH_WS_TIPI);
  });

  test.each(sekil.clash.durtuSebepleri)('sebep "%s" işlenir; tahta verisi okunmaz', reason => {
    const invalidateQueries = jest.fn();
    const setQueryData = jest.fn();
    const eslesti = jest.fn();
    const ok = clashDurtusunuIsle(
      { type: 'clash:changed', payload: { userId: 'u', clashId: 'c1', reason, turn: 2, status: 'ACTIVE', yourHand: ['SIZINTI'] } },
      { invalidateQueries, setQueryData },
      eslesti,
    );
    expect(ok).toBe(true);
    const bayat = invalidateQueries.mock.calls.map(c => c[0].queryKey);
    expect(bayat).toContainEqual(CLASH_ANAHTAR.liste);
    if (reason === 'matched') {
      expect(eslesti).toHaveBeenCalledWith('c1');
      expect(setQueryData).toHaveBeenCalledWith(CLASH_ANAHTAR.kuyruk, { inQueue: false });
    } else {
      expect(eslesti).not.toHaveBeenCalled();
      expect(bayat).toContainEqual(CLASH_ANAHTAR.mac('c1'));
    }
    // Dürtü hiçbir sorguya VERİ yazmaz (kuyruk "değil" dışında).
    expect(setQueryData.mock.calls.every(c => c[0] === CLASH_ANAHTAR.kuyruk)).toBe(true);
  });

  test('başka tip ya da bozuk yük yok sayılır', () => {
    const q = { invalidateQueries: jest.fn(), setQueryData: jest.fn() };
    expect(clashDurtusunuIsle({ type: 'sk:wallet', payload: { reason: 'x' } }, q)).toBe(false);
    expect(clashDurtusunuIsle({ type: 'clash:changed', payload: { reason: 'raised' } }, q)).toBe(false);
    expect(clashDurtusunuIsle({ type: 'clash:changed' }, q)).toBe(false);
    expect(q.invalidateQueries).not.toHaveBeenCalled();
  });
});

describe('4 · metin', () => {
  const kaynaklar = (d: string): string[] =>
    fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
      const p = path.join(d, e.name);
      if (e.isDirectory()) return e.name === '__tests__' ? [] : kaynaklar(p);
      return /\.tsx?$/.test(e.name) ? [p] : [];
    });

  test('kaynakta `lonca(\'…\')` ile çağrılan her anahtar EN + TR tabloda', () => {
    const anahtarlar = new Set<string>();
    for (const f of kaynaklar(LONCA)) {
      for (const m of fs.readFileSync(f, 'utf8').matchAll(/lonca\(\s*'([^'$`]+)'/g)) anahtarlar.add(m[1]);
      // Üçlü seçim: lonca(x ? 'a' : 'b')
      for (const m of fs.readFileSync(f, 'utf8').matchAll(/lonca\([^)]*?\?\s*'([^']+)'\s*:\s*'([^']+)'/g)) {
        anahtarlar.add(m[1]);
        anahtarlar.add(m[2]);
      }
    }
    expect(anahtarlar.size).toBeGreaterThan(50);
    expect([...anahtarlar].filter(k => !loncaAnahtariVar(k))).toEqual([]);
  });

  test('Server\'ın her alan etkisi, yeteneği ve kartı iki dilde de adlı', () => {
    const gerekli = [
      ...sekil.clash.alanEtkileri.flatMap(e => [`clash.effect.${e}`, `clash.effect.${e}.desc`]),
      'clash.effect.hidden',
      ...sekil.clash.yetenekTurleri.map(t => `clash.ability.${t}`),
      ...sekil.clash.kartAnahtarlari,
    ];
    expect(gerekli.filter(k => !loncaAnahtariVar(k))).toEqual([]);
  });

  test('EN ve TR tabloları aynı anahtar kümesini taşır', () => {
    expect(sirala(Object.keys(tr))).toEqual(sirala(Object.keys(en)));
  });
});
