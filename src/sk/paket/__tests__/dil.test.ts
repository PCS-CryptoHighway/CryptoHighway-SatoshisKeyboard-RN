/**
 * A-24 · dil: koddaki her `paketT('sk.paket.*' | 'paket.*', varsayılan)` anahtarı EN ve
 * TR tablosunda var; varsayılan metin EN tablosuyla aynı (iOS `value:` =
 * `en.lproj`); EN ve TR aynı anahtar kümesi; tablo iOS'tan kaymadı
 * (`araclar/ayna.mjs --dogrula`, iOS deposu yoksa ÖLÇÜLEMEDİ). `paket.*` anahtarları
 * iOS `SKPaket.strings`ten (KARAR 55, iOS d57474b2); `sk.paket.*` iOS `Localizable`dan.
 */
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import en from '../dil/en.json';
import tr from '../dil/tr.json';
import { kosullu } from '../../../../tools/jest/kardesDepo';

const PAKET = path.resolve(__dirname, '..');
const urun = fs
  .readdirSync(PAKET)
  .filter(f => /\.(ts|tsx)$/.test(f))
  .map(f => fs.readFileSync(path.join(PAKET, f), 'utf8'))
  .join('\n');

/** `paketT('k', 'v')` + tablo biçimli `['k', 'v']` çiftleri (hata tablosu · KEYS kaynak satırı). */
const cagrilar = [
  ...urun.matchAll(/paketT\(\s*'((?:sk\.)?paket\.[^']+)',\s*'((?:[^'\\]|\\.)*)'\s*\)/g),
  ...urun.matchAll(/\[\s*'((?:sk\.)?paket\.[^']+)',\s*'((?:[^'\\]|\\.)*)'\s*\]/g),
].map(m => ({ anahtar: m[1], varsayilan: m[2].replace(/\\'/g, "'") }));

describe('SK paket dili', () => {
  it('kodda en az 40 sabit anahtar okunuyor (tarayıcı boş değil)', () => {
    expect(new Set(cagrilar.map(c => c.anahtar)).size).toBeGreaterThanOrEqual(40);
  });

  it('her anahtar EN ve TR tablosunda var', () => {
    const eksik = cagrilar.filter(c => !(c.anahtar in en) || !(c.anahtar in tr)).map(c => c.anahtar);
    expect(eksik).toEqual([]);
  });

  it('varsayılan metin EN tablosuyla aynı (ikinci bir metin doğmaz)', () => {
    const fark = cagrilar
      .filter(c => (en as Record<string, string>)[c.anahtar] !== c.varsayilan)
      .map(c => `${c.anahtar}: kod "${c.varsayilan}" ≠ en "${(en as Record<string, string>)[c.anahtar]}"`);
    expect(fark).toEqual([]);
  });

  it('nadirlik anahtarları (dinamik) dört nadirliğin hepsini kapsıyor', () => {
    for (const n of ['common', 'rare', 'epic', 'relic']) {
      expect(en).toHaveProperty([`sk.paket.nadirlik.${n}`]);
      expect(tr).toHaveProperty([`sk.paket.nadirlik.${n}`]);
    }
  });

  it('iOS SKPaket.strings tablosunun her anahtarı kodda okunuyor (ölü satır yok, KARAR 55)', () => {
    const okunan = new Set(cagrilar.map(c => c.anahtar));
    const tablodaki = Object.keys(en).filter(k => k.startsWith('paket.'));
    expect(tablodaki.length).toBeGreaterThanOrEqual(9);
    expect(tablodaki.filter(k => !okunan.has(k))).toEqual([]);
  });

  it('EN ve TR aynı anahtar kümesi', () => {
    expect(Object.keys(tr).sort()).toEqual(Object.keys(en).sort());
  });

  const ayna = spawnSync('node', [path.join(PAKET, 'araclar/ayna.mjs'), '--dogrula'], { encoding: 'utf8' });
  const olculdu = ayna.status !== 2;
  kosullu(olculdu, 'IOS')(
    olculdu ? 'tablo iOS origin/sk Localizable.strings + SKPaket.strings ile birebir (ayna --dogrula)' : 'ayna — ÖLÇÜLEMEDİ: iOS deposu yok',
    () => {
      expect(`${ayna.stdout}${ayna.stderr}`).not.toMatch(/🔴/);
      expect(ayna.status).toBe(0);
    },
  );
});
