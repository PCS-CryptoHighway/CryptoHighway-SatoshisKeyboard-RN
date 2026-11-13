/**
 * RN Blok 389 · KARAR 97 · onay 80 §D-5/D-6 — grafiğin yaş metni üç platformda tek biçim (iOS Blok 383 Seçenek A).
 *
 *  Y1 SINIR — iOS `tools/i18n/yas_parite_383_guard.py` `SINIR` tablosunun AYNI değerleri, EN + TR bayt bayt
 *     (0 sn · 59 sn · 59 dk · 23 sa 59 dk · 24 sa 00 dk · 31 sa 05 dk · 100+ sa; negatif/kesir dahil).
 *  Y2 NaN — sonlu olmayan girdi (NaN · ±∞) 0 sayılır: iOS `SKGecenSure.kisa` `sn.isFinite ? sn : 0` eşi (D-6).
 *  Y3 GÜN 0 — hiçbir çıktıda «gün» / "d" birimi yok.
 *  Y4 ORTAK — buradaki tablo iOS guard'ın `SINIR`ıyla aynı satırlar (iOS kökü yoksa ⚪).
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../tools/jest/altSurec';

jest.mock('i18next', () => ({ language: 'en' }));

import i18next from 'i18next';
import { yasYazisi } from '../grafik/cevrimdisi';
import { kardesKaynak, kosullu } from '../../../../tools/jest/kardesDepo';

const dil = (d: 'en' | 'tr') => {
  (i18next as unknown as { language: string }).language = d;
};

/** (saniye, EN, TR) — iOS 383 `SINIR` ile satır satır aynı (Y4 ölçer). */
const SINIR: ReadonlyArray<readonly [number, string, string]> = [
  [-5, '0s', '0 sn'],
  [0, '0s', '0 sn'],
  [0.4, '0s', '0 sn'],
  [59, '59s', '59 sn'],
  [59.9, '59s', '59 sn'],
  [60, '1m', '1 dk'],
  [3540, '59m', '59 dk'],
  [3599, '59m', '59 dk'],
  [3600, '1h 00m', '1 sa 00 dk'],
  [86340, '23h 59m', '23 sa 59 dk'],
  [86399, '23h 59m', '23 sa 59 dk'],
  [86400, '24h 00m', '24 sa 00 dk'],
  [111900, '31h 05m', '31 sa 05 dk'],
  [360000, '100h 00m', '100 sa 00 dk'],
  [604800, '168h 00m', '168 sa 00 dk'],
  [31536000, '8760h 00m', '8760 sa 00 dk'],
];

describe('Y1 sınır tablosu', () => {
  it.each(SINIR)('%p sn → EN %p · TR %p', (sn, en, tr) => {
    dil('en');
    expect(yasYazisi(Math.round(sn * 1000))).toBe(en);
    dil('tr');
    expect(yasYazisi(Math.round(sn * 1000))).toBe(tr);
  });
});

describe('Y2 sonlu olmayan girdi 0 sayılır (onay 80 D-6)', () => {
  it.each([NaN, Infinity, -Infinity])('%p → 0s / 0 sn', ms => {
    dil('en');
    expect(yasYazisi(ms)).toBe('0s');
    dil('tr');
    expect(yasYazisi(ms)).toBe('0 sn');
  });
});

it('Y3 gün birimi yok', () => {
  for (const d of ['en', 'tr'] as const) {
    dil(d);
    for (const [sn] of SINIR) expect(yasYazisi(Math.round(sn * 1000))).not.toMatch(/gün|\d+d\b/);
  }
});

const ios = kardesKaynak('IOS');
const iosSinir = (() => {
  try {
    return execFileSync('git', ['-C', ios.kok, 'show', `${ios.ref}:tools/i18n/yas_parite_383_guard.py`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
})();

kosullu(iosSinir !== null, 'IOS')('Y4 tablo = iOS 383 guard SINIR', () => {
  const govde = iosSinir!.slice(iosSinir!.indexOf('SINIR = ['), iosSinir!.indexOf(']\n', iosSinir!.indexOf('SINIR = [')));
  const satirlar = [...govde.matchAll(/\((-?[\d.]+), "([^"]+)", "([^"]+)"\)/g)].map(m => [Number(m[1]), m[2], m[3]]);
  expect(satirlar.length).toBeGreaterThan(0);
  expect(satirlar).toEqual(SINIR.map(s => [...s]));
});
