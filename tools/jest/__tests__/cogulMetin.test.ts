/**
 * Çoğul açılımı tek kural (RN Blok 164a ← iOS Blok 156): JS `cogulMetinleri` = Python
 * `ortak.cogul_metinleri` = iOS `tools/ortak/cogul_metin.py`. Gerçek veri: iOS 156'nın bütün
 * `.stringsdict` tabloları (EN + TR; taşınan 57 anahtar dahil) — iOS kökü filo env'inden
 * (`kardesKaynak`), ref dilim pin'i `SK_COGUL_IOS_REF` (iOS 156 = 2aa4c8a9); ayrıca env'in kendi
 * ref'i (iOS yardımcısı orada varsa üçlü, yoksa JS = Python).
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../altSurec';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { kardesKaynak, kosullu } from '../kardesDepo';
const { cogulMetinleri, cogulYolu } = require('../cogulMetin');

const KOK = path.resolve(__dirname, '../../..');
const IOS = kardesKaynak('IOS');
const PIN = process.env.SK_COGUL_IOS_REF || '2aa4c8a9';
const IOS_YARDIMCI = 'tools/ortak/cogul_metin.py';
const LOC = 'CryptoHighway/Localization';

const git = (...a: string[]) => execFileSync('git', ['-C', IOS.kok, ...a], { maxBuffer: 64 * 1024 * 1024 });
const varMi = (ref: string, yol = '') => {
  try {
    git('cat-file', '-e', `${ref}^{commit}`);
    if (yol) git('cat-file', '-e', `${ref}:${yol}`);
    return true;
  } catch {
    return false;
  }
};
const sozlukler = (ref: string) =>
  git('ls-tree', '-r', '--name-only', ref, LOC)
    .toString('utf8')
    .split('\n')
    .filter(y => y.endsWith('.stringsdict'));

/** Python tarafı tek süreçte: her yol için `ortak.cogul_metinleri` (+ varsa iOS `cogul_metinleri(strings_yolu)`). */
const python = (yollar: string[], iosModulu?: string) =>
  JSON.parse(
    execFileSync(
      'python3',
      [
        '-c',
        [
          'import json, sys, importlib.util',
          "sys.path.insert(0, 'tools/nobet')",
          'from ortak import cogul_metinleri',
          'yollar, ios = json.loads(sys.argv[1]), sys.argv[2]',
          'iosf = None',
          'if ios:',
          "    s = importlib.util.spec_from_file_location('ios_cogul', ios); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); iosf = m.cogul_metinleri",
          "sonuc = {y: {'ortak': cogul_metinleri(open(y, 'rb').read()), 'ios': iosf(y[:-4]) if iosf else None} for y in yollar}",
          'print(json.dumps(sonuc, ensure_ascii=False))',
        ].join('\n'),
        JSON.stringify(yollar),
        iosModulu ?? '',
      ],
      { cwd: KOK, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    ),
  );

/** Bir ref'in bütün `.stringsdict`leri geçici klasöre; JS · Python · (varsa) iOS açılımı yan yana. */
const olc = (ref: string) => {
  const gecici = fs.mkdtempSync(path.join(os.tmpdir(), 'sk-cogul-'));
  try {
    const dosyalar = sozlukler(ref);
    const yerel = dosyalar.map(y => {
      const hedef = path.join(gecici, y);
      fs.mkdirSync(path.dirname(hedef), { recursive: true });
      fs.writeFileSync(hedef, git('show', `${ref}:${y}`));
      return hedef;
    });
    let iosModulu: string | undefined;
    if (varMi(ref, IOS_YARDIMCI)) {
      iosModulu = path.join(gecici, 'ios_cogul_metin.py');
      fs.writeFileSync(iosModulu, git('show', `${ref}:${IOS_YARDIMCI}`));
    }
    const py = python(yerel, iosModulu);
    return dosyalar.map((y, i) => ({
      y,
      js: cogulMetinleri(fs.readFileSync(yerel[i])),
      ortak: py[yerel[i]].ortak,
      ios: py[yerel[i]].ios,
    }));
  } finally {
    fs.rmSync(gecici, { recursive: true, force: true });
  }
};

const PLIST = (govde: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>${govde}</dict>\n</plist>\n`;
const GIRIS = (anahtar: string, bicim: string, ad: string, one: string, other: string) =>
  `<key>${anahtar}</key><dict><key>NSStringLocalizedFormatKey</key><string>${bicim}</string>` +
  `<key>${ad}</key><dict><key>NSStringFormatSpecTypeKey</key><string>NSStringPluralRuleType</string>` +
  `<key>NSStringFormatValueTypeKey</key><string>d</string><key>one</key><string>${one}</string>` +
  `<key>other</key><string>${other}</string></dict></dict>`;
const ORNEK = PLIST(
  GIRIS('a.of', '%1$d of %2$#@c@', 'c', '%d chain', '%d chains') +
    GIRIS('a.plain', '%#@n@ held', 'n', '%d relic', '%d relics') +
    GIRIS('a.pct', '%1$#@p@ &amp; 100%% &lt;ok&gt;', 'p', '%d%% one', '%d%% many') +
    GIRIS('a.obj', '%2$#@x@ by %1$@', 'x', '%@ item', '%@ items') +
    '<key>a.eksik</key><dict><key>NSStringLocalizedFormatKey</key><string>%1$#@yok@ left</string></dict>' +
    '<key>a.duz</key><string>not a dict</string>',
);
const BEKLENEN = {
  'a.of': '%1$d of %2$d chains',
  'a.plain': '%d relics held',
  'a.pct': '%1$d%% many & 100%% <ok>',
  'a.obj': '%2$@ items by %1$@',
  'a.eksik': '%1$#@yok@ left',
};

it('JS: `other` açılımı · indissiz belirteç jetonun indisini alır · %% korunur · eksik değişken jetonu bırakır', () => {
  expect(cogulMetinleri(ORNEK)).toEqual(BEKLENEN);
  expect(cogulMetinleri(ORNEK, { haric: ['a.of', 'a.plain'] })).toEqual({ 'a.pct': BEKLENEN['a.pct'], 'a.obj': BEKLENEN['a.obj'], 'a.eksik': BEKLENEN['a.eksik'] });
  expect([cogulMetinleri(''), cogulMetinleri(undefined), cogulMetinleri(null), cogulMetinleri(PLIST(''))]).toEqual([{}, {}, {}, {}]);
  expect(cogulYolu('CryptoHighway/Localization/tr.lproj/Tally.strings')).toBe('CryptoHighway/Localization/tr.lproj/Tally.stringsdict');
});

it('Python `ortak.cogul_metinleri` aynı örnekte JS ile aynı (haric · boş metin · `cogul_yolu`)', () => {
  const py = JSON.parse(
    execFileSync(
      'python3',
      [
        '-c',
        "import json,sys; sys.path.insert(0,'tools/nobet'); from ortak import cogul_metinleri, cogul_yolu; m=sys.argv[1]; " +
          "print(json.dumps([cogul_metinleri(m), cogul_metinleri(m, haric=('a.of','a.plain')), cogul_metinleri(''), cogul_metinleri(None), cogul_yolu('x/tr.lproj/Tally.strings')], ensure_ascii=False))",
        ORNEK,
      ],
      { cwd: KOK, encoding: 'utf8' },
    ),
  );
  expect(py).toEqual([cogulMetinleri(ORNEK), cogulMetinleri(ORNEK, { haric: ['a.of', 'a.plain'] }), {}, {}, 'x/tr.lproj/Tally.stringsdict']);
});

kosullu(varMi(PIN, IOS_YARDIMCI), 'IOS')(`iOS ${PIN}: bütün .stringsdict tablolarında JS = Python = iOS cogul_metin.py (EN + TR)`, () => {
  const satirlar = olc(PIN);
  const anahtar = { en: 0, tr: 0 } as Record<string, number>;
  for (const s of satirlar) {
    expect([s.y, s.js]).toEqual([s.y, s.ios]);
    expect([s.y, s.ortak]).toEqual([s.y, s.ios]);
    anahtar[s.y.includes('/tr.lproj/') ? 'tr' : 'en'] += Object.keys(s.ios).length;
  }
  // Vakum: iOS 156'da 72 çoğul giriş / dil (15'i 150'den, 57'si taşınan).
  expect(anahtar.en).toBeGreaterThanOrEqual(72);
  expect(anahtar.tr).toBe(anahtar.en);
});

kosullu(varMi(IOS.ref), 'IOS')(`iOS env ref ${IOS.ref}: JS = Python (iOS yardımcısı varsa o da)`, () => {
  const satirlar = olc(IOS.ref);
  expect(satirlar.length).toBeGreaterThan(0);
  for (const s of satirlar) {
    expect([s.y, s.js]).toEqual([s.y, s.ortak]);
    if (s.ios) expect([s.y, s.js]).toEqual([s.y, s.ios]);
  }
});

// RN Blok 179: `kategori: 'one'` — üreteçlerin `anahtar#one` satırı (iOS 178/185 Sefer + Localizable çoğulları).
it("`kategori: 'one'` aynı kuralla `one` varyantını açar; varyant yoksa `other` · JS = Python", () => {
  const one = {
    'a.of': '%1$d of %2$d chain',
    'a.plain': '%d relic held',
    'a.pct': '%1$d%% one & 100%% <ok>',
    'a.obj': '%2$@ item by %1$@',
    'a.eksik': '%1$#@yok@ left',
  };
  expect(cogulMetinleri(ORNEK, { kategori: 'one' })).toEqual(one);
  const yalnizOther = PLIST(
    '<key>b.x</key><dict><key>NSStringLocalizedFormatKey</key><string>%#@n@</string><key>n</key><dict>' +
      '<key>NSStringFormatSpecTypeKey</key><string>NSStringPluralRuleType</string><key>other</key><string>%d sayı</string></dict></dict>',
  );
  expect(cogulMetinleri(yalnizOther, { kategori: 'one' })).toEqual({ 'b.x': '%d sayı' });
  const py = JSON.parse(
    execFileSync(
      'python3',
      ['-c', "import json,sys; sys.path.insert(0,'tools/nobet'); from ortak import cogul_metinleri; print(json.dumps([cogul_metinleri(sys.argv[1], kategori='one'), cogul_metinleri(sys.argv[2], kategori='one')], ensure_ascii=False))", ORNEK, yalnizOther],
      { cwd: KOK, encoding: 'utf8' },
    ),
  );
  expect(py).toEqual([one, { 'b.x': '%d sayı' }]);
});
