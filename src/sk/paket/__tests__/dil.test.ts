/**
 * A-24 · dil: koddaki her `paketT('sk.paket.*' | 'paket.*', varsayılan)` anahtarı EN ve
 * TR tablosunda var; varsayılan metin EN tablosuyla aynı (iOS `value:` =
 * `en.lproj`); EN ve TR aynı anahtar kümesi; tablo iOS'tan kaymadı
 * (`araclar/ayna.mjs --dogrula`, iOS deposu yoksa ÖLÇÜLEMEDİ). `paket.*` anahtarları
 * iOS `SKPaket.strings`ten (KARAR 55, iOS d57474b2); `sk.paket.*` iOS `Localizable`dan.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../tools/jest/altSurec';
import en from '../dil/en.json';
import tr from '../dil/tr.json';
import { kardesKaynak, kosullu } from '../../../../tools/jest/kardesDepo';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../tools/jest/altSurec';
const { cogulYolu } = require('../../../../tools/jest/cogulMetin');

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
    olculdu ? `tablo iOS ${process.env.SK_AYNA_IOS ?? kardesKaynak('IOS').ref} Localizable.strings + SKPaket.strings ile birebir (ayna --dogrula)` : 'ayna — ÖLÇÜLEMEDİ: iOS deposu yok',
    () => {
      expect(`${ayna.stdout}${ayna.stderr}`).not.toMatch(/🔴/);
      expect(ayna.status).toBe(0);
    },
  );

  // RN Blok 120: ad/oran anahtarlarının üçüncü kaynağı Server b59befa4 (KARAR 82). iOS'ta aynı anahtar
  // VARSA Server'la bayt bayt eş olmalı; Server okunamazsa hüküm yok (⚪), tablo sessizce küçülmez.
  // Kaynak: `SK_AYNA_IOS` klasörü; yoksa filo env'i (`kardesKaynak` kök + ref, `git show`) — ayna
  // `--dogrula` ile AYNI kaynak (Blok 162). Kapı ölçüme bağlı, env'in varlığına değil (`kardes_ref` K5).
  const iosDosyasi = (dil: string, d: string): string => {
    const goreli = `CryptoHighway/Localization/${dil}.lproj/${d}`;
    const klasor = process.env.SK_AYNA_IOS;
    if (klasor) return fs.readFileSync(path.resolve(klasor, goreli), 'utf8');
    const { kok, ref } = kardesKaynak('IOS');
    return execFileSync('git', ['-C', kok, 'show', `${ref}:${goreli}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  };
  kosullu(olculdu, 'IOS')('ad/oran: iOS Server\'dan ayrışırsa 🔴 · Server okunamazsa ⚪', () => {
    const gecici = fs.mkdtempSync(path.join(os.tmpdir(), 'paket-ayna-'));
    try {
      for (const dil of ['en', 'tr']) {
        const hedef = path.join(gecici, 'CryptoHighway/Localization', `${dil}.lproj`);
        fs.mkdirSync(hedef, { recursive: true });
        for (const d of ['Localizable.strings', 'SKPaket.strings']) {
          fs.writeFileSync(path.join(hedef, d), iosDosyasi(dil, d));
          // Çoğul tablosu da (iOS 156): ayna `.stringsdict`i açar; kopyada yoksa taşınan anahtar "yok" sayılırdı.
          let sozluk: string | undefined;
          try {
            sozluk = iosDosyasi(dil, cogulYolu(d));
          } catch {
            sozluk = undefined;
          }
          if (sozluk !== undefined) fs.writeFileSync(path.join(hedef, cogulYolu(d)), sozluk);
        }
      }
      fs.appendFileSync(path.join(gecici, 'CryptoHighway/Localization/en.lproj/Localizable.strings'), '\n"sk.paket.ad.scroll" = "Scroll Crate";\n');
      const kos = (ortam: Record<string, string>) =>
        spawnSync('node', [path.join(PAKET, 'araclar/ayna.mjs'), '--dogrula'], { encoding: 'utf8', env: { ...process.env, ...ortam } });
      const ayrisan = kos({ SK_AYNA_IOS: gecici });
      expect(ayrisan.status).toBe(1);
      expect(ayrisan.stderr).toMatch(/en: iOS ile Server \w+ ayrışıyor: sk\.paket\.ad\.scroll/);
      const serversiz = kos({ SK_PAKET_SERVER_KOK: path.join(gecici, 'yok') });
      expect(serversiz.status).toBe(2);
    } finally {
      fs.rmSync(gecici, { recursive: true, force: true });
    }
  });
});
