/**
 * A-15 · dil tablosu: ekranların okuduğu her anahtar iki dilde VAR (sessiz
 * İngilizce düşüşü yok), Android geçersiz kılması dar ve "iOS" demiyor,
 * üretici iOS'la uyuşuyor (`--dogrula`; iOS yoksa ⚪ atlanır).
 */
import fs from 'fs';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';

let mockDil = 'en';
jest.mock('i18next', () => ({
  get language() {
    return mockDil;
  },
  t: (k: string) => k,
}));

import en from '../dil/en.json';
import tr from '../dil/tr.json';
import android from '../dil/android.json';
import { aT, aTf, ayarYereli } from '../dil';
import { kosullu, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
const { cogulMetinleri, cogulYolu } = require('../../../../../tools/jest/cogulMetin');

const KLASOR = path.resolve(__dirname, '..');
// iOS kökü filo kuralından (RN 357): `SK_IOS_KOK` → `SK_IOS_DIR` (takma ad) → ../IOS (`tools/jest/kardesRef.js`).
const IOS = kardesKaynak('IOS').kok;

/** Ekran kaynağındaki sabit `aT('…')` / `aTf('…'` anahtarları. */
const kaynakAnahtarlari = () => {
  const out = new Set<string>();
  for (const f of fs.readdirSync(KLASOR).filter(x => /\.tsx?$/.test(x))) {
    const metin = fs.readFileSync(path.join(KLASOR, f), 'utf8');
    for (const m of metin.matchAll(/\baTf?\(\s*'([^'`$]+)'/g)) out.add(m[1]);
  }
  return [...out];
};

/** Şablonla kurulan anahtarlar (`settings.graphics.fx.${ad}` …) — ekranın kurduğu tam küme. */
const sablonAnahtarlari = () => {
  const fx = ['pops', 'flash', 'shake', 'glow', 'slash', 'ambient', 'celebrations', 'motion'];
  const ch = ['pops', 'flash', 'shake', 'glow', 'slash', 'ambient', 'celebrate'];
  const dokum: Record<string, number> = { lowPower: 6, performance: 5, balanced: 5, medium: 4, max: 4, ultra: 4 };
  return [
    ...fx.flatMap(f => [`settings.graphics.fx.${f}`, `settings.graphics.fx.${f}.detail`]),
    ...ch.map(c => `settings.graphics.ch.${c}`),
    ...Object.keys(dokum).flatMap(q => [`settings.graphics.preset.${q}`, `settings.graphics.preset.sub.${q}`]),
    ...Object.entries(dokum).flatMap(([q, n]) => Array.from({ length: n }, (_, i) => `settings.graphics.preset.d.${q}.${i + 1}`)),
    ...['system', 'marketplace', 'trade', 'marketing', 'social'].map(k => `settings.notif.topic.${k}`),
  ];
};

it('ekranların okuduğu her anahtar EN ve TR tablosunda var', () => {
  const hepsi = [...kaynakAnahtarlari(), ...sablonAnahtarlari()];
  expect(hepsi.length).toBeGreaterThan(100);
  expect(hepsi.filter(k => !(k in en))).toEqual([]);
  expect(hepsi.filter(k => !(k in tr))).toEqual([]);
});

it('TR tablosu gerçekten Türkçe (EN kopyası değil)', () => {
  expect((tr as Record<string, string>)['settings.notif.topics']).toBe('Bildirim Konuları');
  expect(Object.keys(tr)).toEqual(Object.keys(en));
});

it('Android geçersiz kılması: üç anahtar, ikisi de tabloda var, hiçbiri "iOS" demiyor', () => {
  for (const dil of ['en', 'tr'] as const) {
    const o = android[dil] as Record<string, string>;
    expect(Object.keys(o).sort()).toEqual(['notifications.disabled.body', 'notifications.primer.body', 'notifications.primer.cta']);
    for (const [k, v] of Object.entries(o)) {
      expect(k in en).toBe(true);
      expect(v).not.toMatch(/iOS/);
      expect(v).toMatch(/Android/);
    }
  }
});

it('aT dil seçimini izler; aTf %d ve %@ doldurur', () => {
  mockDil = 'tr';
  expect(aT('General')).toBe('Genel');
  expect(ayarYereli()).toBe('tr-TR');
  expect(aTf('stats.sealed.at', '', '3 Eyl 2026')).toBe('MÜHÜRLENDİ 3 Eyl 2026');
  mockDil = 'en';
  expect(aT('notifications.primer.cta')).toBe('Ask Android now');
  expect(aTf('a11y.rank.has', '', 7)).toBe('Rank 7');
  expect(aT('yok.boyle.anahtar', 'yedek')).toBe('yedek');
});

const iosVar = fs.existsSync(path.join(IOS, 'CryptoHighway/Localization/en.lproj/Localizable.strings'));
/** iOS tablosu: `.strings` satırları + `.stringsdict` `other` açılımı (iOS 156 çoğul taşıması, Blok 164a). */
const iosTablosu = (dil: string): Record<string, string> => {
  const yol = path.join(IOS, `CryptoHighway/Localization/${dil}.lproj/Localizable.strings`);
  const t: Record<string, string> = {};
  for (const m of fs.readFileSync(yol, 'utf8').matchAll(/^"((?:[^"\\]|\\.)+)"\s*=/gm)) t[m[1]] = '';
  const sozluk = cogulYolu(yol);
  return { ...t, ...cogulMetinleri(fs.existsSync(sozluk) ? fs.readFileSync(sozluk) : '') };
};
kosullu(iosVar, 'IOS')('ekranların okuduğu her anahtar iOS tablosunda var (`.strings` ya da `.stringsdict` — taşınan çoğul "yok" sayılmaz)', () => {
  const hepsi = [...kaynakAnahtarlari(), ...sablonAnahtarlari()];
  for (const dil of ['en', 'tr']) {
    const ios = iosTablosu(dil);
    expect([dil, hepsi.filter(k => !(k in ios))]).toEqual([dil, []]);
  }
});
kosullu(iosVar, 'IOS')('üretici --dogrula: tablo iOS Localizable.strings ile birebir', () => {
  const r = spawnSync('node', [path.join(KLASOR, 'dil/uret.mjs'), '--dogrula', '--ios', IOS], { encoding: 'utf8' });
  expect(r.stderr).toBe('');
  expect(r.status).toBe(0);
});
