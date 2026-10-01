/**
 * A-16 · mağaza dili: biçimleyici iOS `String(format:)` gibi; tablo ↔ kod
 * eşliği (ölü anahtar yok, eksik anahtar yok); EN ve TR aynı anahtar kümesi.
 * iOS ile birebirlik `dil/cikar.mjs --ios <kök> --dogrula`nın işi (DURUM kanıtı).
 */
import fs from 'fs';
import path from 'path';

let mockDil = 'en';
jest.mock('i18next', () => ({ get language() { return mockDil; } }));

import { bicimle, mT, tabloAnahtarlari } from '../../src/sk/ekranlar/magaza/dil';

const KOK = path.resolve(__dirname, '../../src/sk/ekranlar/magaza');
const kaynaklar = (d: string): string[] =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return e.name === 'dil' ? [] : kaynaklar(p);
    return /\.(ts|tsx)$/.test(e.name) ? [p] : [];
  });
// Üreticinin (`dil/cikar.mjs`) iki deseninin aynısı.
const AD_ALANI = /'((?:purchase|subs|offer|guide|currency|founder|page|common|sk)\.[A-Za-z0-9_.]+)'/g;
const koddakiler = () => {
  const s = new Set<string>();
  for (const f of kaynaklar(KOK)) {
    const kod = fs.readFileSync(f, 'utf8');
    for (const m of kod.matchAll(/\bmTf?\(\s*'([^']+)'/g)) s.add(m[1]);
    for (const m of kod.matchAll(AD_ALANI)) s.add(m[1]);
  }
  return [...s].sort();
};

describe('biçimleyici (iOS String(format:))', () => {
  it('%@ · %d · konumlu %1$d %2$@ · %%', () => {
    expect(bicimle('Subscribe — %@/mo', ['$4.99'])).toBe('Subscribe — $4.99/mo');
    expect(bicimle('%1$d days free · then %2$@/mo', [7, '$4.99'])).toBe('7 days free · then $4.99/mo');
    expect(bicimle('%2$@ then %1$@', ['a', 'b'])).toBe('b then a');
    expect(bicimle('%d%%', [3.9])).toBe('3%');
    expect(bicimle('%@ %@', ['x'])).toBe('x ');
  });
});

describe('tablo ↔ kod', () => {
  it('koddaki HER anahtar tabloda, tablodaki her anahtar kodda (ölü/eksik yok)', () => {
    expect(tabloAnahtarlari('en').sort()).toEqual(koddakiler());
  });
  it('EN ve TR aynı anahtar kümesi; hiçbir değer boş değil', () => {
    expect(tabloAnahtarlari('tr').sort()).toEqual(tabloAnahtarlari('en').sort());
    for (const d of ['en', 'tr'] as const) {
      const tablo = JSON.parse(fs.readFileSync(path.join(KOK, 'dil', `${d}.json`), 'utf8')) as Record<string, string>;
      expect(Object.entries(tablo).filter(([, v]) => !v.trim())).toEqual([]);
    }
  });
  it('şablon dizesiyle anahtar kurulmaz (üretici göremez)', () => {
    const ihlal = kaynaklar(KOK).filter(f => /\bmTf?\(\s*`/.test(fs.readFileSync(f, 'utf8')));
    expect(ihlal).toEqual([]);
  });
  it('uygulama dili TR ise TR, bilinmeyen dilde EN; yoksa anahtarın kendisi', () => {
    mockDil = 'tr-TR';
    const tr = mT('purchase.restore');
    mockDil = 'de';
    const en = mT('purchase.restore');
    expect(en).not.toBe(tr);
    expect(mT('yok.boyle.bir.anahtar')).toBe('yok.boyle.bir.anahtar');
    mockDil = 'en';
  });
});
