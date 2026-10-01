/**
 * A-17 · defterlerin sözleşmesi (jest yarısı; kaynak deposu gerektirmeyen kısım).
 *   1. Dil: EN ve TR aynı anahtarlar, boş değer yok; kaynakta LİTERAL geçen her
 *      metin anahtarı tabloda (ham anahtar ekrana düşmez).
 *   2. REST: defterlerin attığı her çağrı sunucu rota tablosunda; çağrı listesi
 *      donuk (yeni uç eklenirse burası ve `yanit-aynasi.json` birlikte güncellenir).
 * Kaynağa karşı ölçüm (iOS `.strings`, Server alan adları): `sozlesme/nobet.sh`.
 */
import fs from 'fs';
import path from 'path';
import en from '../../src/sk/ekranlar/defterler/dil/en.json';
import tr from '../../src/sk/ekranlar/defterler/dil/tr.json';
import aynasi from '../../src/sk/ekranlar/defterler/sozlesme/yanit-aynasi.json';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { istemciYollari, eslesir } = require('../../src/services/__contract__/istemci-yollari');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const snapshot = require('../../src/services/__contract__/server-rotalar.json');

const KOK = path.resolve(__dirname, '../../src/sk/ekranlar/defterler');
const dosyalar = (d: string): string[] =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return dosyalar(p);
    return /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });

describe('defter dili', () => {
  const E = en as Record<string, string>;
  const T = tr as Record<string, string>;
  it('EN ve TR aynı anahtar kümesi, boş değer yok', () => {
    expect(Object.keys(T).sort()).toEqual(Object.keys(E).sort());
    expect(Object.entries(E).filter(([, v]) => !v.trim())).toEqual([]);
    expect(Object.entries(T).filter(([, v]) => !v.trim())).toEqual([]);
  });

  it('kaynakta literal geçen her anahtar tabloda', () => {
    const re = /\b(?:dt|dtf|lt|ltf|wrt|wrtf)\(\s*'([a-zA-Z][\w.]*)'/g;
    const eksik: string[] = [];
    let sayi = 0;
    for (const f of dosyalar(KOK)) {
      const metin = fs.readFileSync(f, 'utf8');
      for (const [, k] of metin.matchAll(re)) {
        sayi++;
        if (!(k in E)) eksik.push(`${k}  ${path.relative(KOK, f)}`);
      }
    }
    expect(sayi).toBeGreaterThan(100);
    expect(eksik).toEqual([]);
  });

  it('biçim belirteçleri iki dilde aynı (sayı ve tür)', () => {
    const belirtec = (s: string) =>
      (s.match(/%(?:\d+\$)?(?:\.\d+)?(?:l{0,2}d|i|u|@|s|f)/g) ?? [])
        .map(b => b.replace(/^%\d+\$/, '%').replace(/^%\.\d+/, '%'))
        .sort();
    const fark = Object.keys(E).filter(k => belirtec(E[k]).join() !== belirtec(T[k]).join());
    expect(fark).toEqual([]);
  });
});

describe('defter REST çağrıları', () => {
  const cagrilar: { key: string | null; yer: string }[] = istemciYollari(KOK);
  const snapKeys: string[] = snapshot.rotalar.map((r: { key: string }) => r.key);

  it('her yol çözülüyor ve sunucu rota tablosunda', () => {
    expect(cagrilar.filter(c => c.key === null)).toEqual([]);
    const kirik = cagrilar.filter(c => !snapKeys.some(s => eslesir(c.key, s))).map(c => `${c.key}  ${c.yer}`);
    expect(kirik).toEqual([]);
  });

  it('çağrı kümesi donuk — yeni uç alan aynasına da yazılır', () => {
    expect([...new Set(cagrilar.map(c => c.key))].sort()).toEqual([
      'GET /active-intel',
      'GET /daily-challenge/status',
      'GET /intel/progress',
      'GET /ledger',
      'GET /orders/standings',
      'GET /refinement/proving',
      'GET /season/home',
      'GET /statistics/{}/lfa',
      'GET /users/{}/items',
      'POST /ledger/claim',
    ]);
  });

  it('her çağıran dosya alan aynasında okuyan olarak yazılı', () => {
    const okuyanlar = new Set(aynasi.uclar.map(u => u.okuyan));
    const dosyasi = (yer: string) => `src/sk/ekranlar/${yer.split(':')[0]}`;
    const eksik = [...new Set(cagrilar.map(c => dosyasi(c.yer)))].filter(d => !okuyanlar.has(d));
    expect(eksik).toEqual([]);
  });
});
