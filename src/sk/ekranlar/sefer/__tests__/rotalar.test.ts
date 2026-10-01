/**
 * A-22 · rota kaydı (A-13 kancasının grup dosyası). Ortak dosyaya
 * (`yol.ts` · `SkNavigator.tsx`) DOKUNULMADAN ölçülür: kaydın biçimi, adların
 * çakışmazlığı ve A-13'ün yapacağı bindirmenin sonucu.
 */
jest.mock('../../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));

import fs from 'fs';
import path from 'path';
import { SK_YOLLAR } from '../../../kabuk/sozlesme';
import { BOS_KOK_ROTASI, YOL_TABLOSU, bosKok } from '../../../kabuk/yol';
import { seferRotalari } from '../rotalar';

test('kayıt iki yolu taşır: sefer · hunt — ikisi de SKYol sözleşmesinde', () => {
  expect(Object.keys(seferRotalari.yollar).sort()).toEqual(['hunt', 'sefer']);
  for (const y of Object.keys(seferRotalari.yollar)) expect(SK_YOLLAR).toContain(y);
});

test('her yolun rotası kayıtlı bir ekrana gider; ekran adları tekil ve SkNavigator\'ın adlarıyla çakışmaz', () => {
  const adlar = seferRotalari.ekranlar.map(e => e.ad);
  expect(new Set(adlar).size).toBe(adlar.length);
  for (const h of Object.values(seferRotalari.yollar)) expect(adlar).toContain(h!.rota);
  for (const e of seferRotalari.ekranlar) expect(typeof e.component).toBe('function');
  const nav = fs.readFileSync(path.resolve(__dirname, '../../../../navigations/SkNavigator.tsx'), 'utf8');
  const mevcut = [...nav.matchAll(/name="(\w+)"/g)].map(m => m[1]).concat(BOS_KOK_ROTASI, 'SkKok');
  for (const a of adlar) expect(mevcut).not.toContain(a);
});

test('A-13 öncesi: yol.ts bu iki yolu hâlâ DÜRÜST BOŞ KÖK tutar (ortak satıra dokunulmadı)', () => {
  expect(bosKok('sefer')).toBeDefined();
  expect(bosKok('hunt')).toBeDefined();
});

test('A-13 bindirmesi benzetimi: tablo + grup → iki yol rota olur, 78 korunur, sayı [29, 49]', () => {
  const bindirilmis = { ...YOL_TABLOSU, ...seferRotalari.yollar };
  expect(Object.keys(bindirilmis).sort()).toEqual([...SK_YOLLAR].sort());
  let ekran = 0;
  let bos = 0;
  for (const y of SK_YOLLAR) {
    const h = bindirilmis[y as keyof typeof bindirilmis];
    if (h && 'bos' in h) bos++;
    else ekran++;
  }
  expect([ekran, bos]).toEqual([29, 49]);
  expect(bindirilmis.sefer).toEqual({ rota: 'SkSefer' });
  expect(bindirilmis.hunt).toEqual({ rota: 'SkHunt' });
});
