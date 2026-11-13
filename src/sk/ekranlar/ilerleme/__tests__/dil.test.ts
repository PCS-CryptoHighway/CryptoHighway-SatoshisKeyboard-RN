/**
 * A-18 · dil + varlık — metin ve rozet sanatı iOS'un KENDİSİ.
 *
 *  · kaynakta kullanılan her anahtar (`t('…')` literal + şablonlu aileler)
 *    EN ve TR tablosunda var → sessiz boşluk / anahtar basılması yok
 *  · `bicimle` iOS `String(format:)` biçimleri
 *  · `kaynak/cikar.mjs --dogrula`: dil tablosu + 7 rozet PNG'si iOS
 *    `origin/sk` (ya da filo env'i `SK_IOS_KOK` · `SK_IOS_REF`; Blok 138'den beri
 *    iOS 132 61efb4c0) ile BAYT BAYT aynı. iOS reposu yoksa ⚪ (atlanır, adıyla).
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import fs from 'fs';
import path from 'path';
import { COGUL_KONUM, DIL_TABLOSU, bicimle, cogulT } from '../dil';
import { LFA_MODLARI } from '../LfaModSecici';
import { TallyHatti } from '../tally';
import { KATEGORILER, basarimlariHesapla } from '../basarimlar';
import { SERI_ESIKLERI } from '../kurallar';
import { EGITIM_BOLUMLERI } from '../StreakEgitimSayfasi';
import { kosullu, kardesKaynak } from '../../../../../tools/jest/kardesDepo';

const KLASOR = path.resolve(__dirname, '..');
const kaynaklar = fs
  .readdirSync(KLASOR)
  .filter(f => /\.(ts|tsx)$/.test(f))
  .map(f => fs.readFileSync(path.join(KLASOR, f), 'utf8'));

/** `t('a.b')` · `ham('a.b')` literalleri (`i18next.t(` uygulamanın kendi kataloğudur, hariç). */
const literalAnahtarlar = new Set(
  kaynaklar.flatMap(k => [...k.matchAll(/(?<![.\w])(?:t|ham)\(\s*'([a-zA-Z0-9_.-]+)'/g)].map(m => m[1])),
);
/** Üçlü ifadeyle seçilen anahtarlar: `t(x ? 'a.b' : 'c.d')`. */
for (const k of kaynaklar) {
  for (const m of k.matchAll(/(?<![.\w])t\(\s*[^()']*\?\s*'([a-zA-Z0-9_.-]+)'\s*:\s*'([a-zA-Z0-9_.-]+)'/g)) {
    literalAnahtarlar.add(m[1]);
    literalAnahtarlar.add(m[2]);
  }
}
/** Şablonla kurulan aileler — her üye tek tek. */
const sablonAnahtarlar = [
  ...(Object.keys(LFA_MODLARI) as string[]).map(m => `lfa.mode.sub.${m}`),
  ...KATEGORILER.map(k => `ach.cat.${k}`),
  ...TallyHatti.dugumler.flatMap(d => [`tally.sigil.${d.sigilId}.name`, `tally.sigil.${d.sigilId}.lore`]),
  ...SERI_ESIKLERI.map(g => `streak.tut.frames.day.${g}`),
  ...EGITIM_BOLUMLERI.flatMap(b => [b.baslik, ...b.maddeler.map(([, a]) => a)]),
  ...basarimlariHesapla({ kalemler: [] }).flatMap(b => {
    const k = b.id.replace(/-/g, '_');
    return [`ach.${k}.title`, `ach.${k}.desc`];
  }),
  // durum.ts'te koşullu kurulan tören metinleri
  'daily.claim.title', 'daily.claim.title.first', 'daily.claim.body', 'daily.claim.body.first',
  'streak.phase.dayOne', 'streak.phase.activeToday', 'streak.phase.playToday', 'streak.phase.broken',
  'streak.reward.tomorrow', 'streak.reward.restart', 'streak.reward.pending',
  'tally.title', 'tally.record.reading', 'tally.record.silent',
];

describe('A-18 dil tablosu', () => {
  const hepsi = [...new Set([...literalAnahtarlar, ...sablonAnahtarlar])].sort();
  it('tarama boş değil', () => {
    expect(literalAnahtarlar.size).toBeGreaterThan(60);
  });
  it.each(['en', 'tr'] as const)('kullanılan her anahtar %s tablosunda', dil => {
    expect(hepsi.filter(a => !(a in DIL_TABLOSU[dil]))).toEqual([]);
  });
  it('TR gerçekten çevrili (EN kopyası değil): açıklama anahtarlarının çoğu farklı', () => {
    const farkli = hepsi.filter(a => DIL_TABLOSU.tr[a] !== DIL_TABLOSU.en[a]).length;
    expect(farkli / hepsi.length).toBeGreaterThan(0.5);
  });
  it('bicimle: %d · %@ · konumlu · %%', () => {
    expect(bicimle('best %d', [12])).toBe('best 12');
    expect(bicimle('%@ / %@ unlocked', ['NOT YET', '22'])).toBe('NOT YET / 22 unlocked');
    expect(bicimle('%1$@ record %2$d', ['longest streak', 9])).toBe('longest streak record 9');
    expect(bicimle('%2$d of %1$d', [5, 3])).toBe('3 of 5');
    expect(bicimle('100%%', [])).toBe('100%');
    expect(bicimle('%d', [7.9])).toBe('7');
  });
});

const CIKAR = path.resolve(KLASOR, 'kaynak/cikar.mjs');
const dogrula = spawnSync(process.execPath, [CIKAR, '--dogrula'], { encoding: 'utf8' });
const iosVar = dogrula.status !== 2;

describe('A-18 iOS aynası (dil + 7 rozet)', () => {
  kosullu(iosVar, 'IOS')(`cikar.mjs --dogrula 🟢 (iOS ${kardesKaynak('IOS').ref} ile bayt bayt)`, () => {
    expect({ kod: dogrula.status, hata: dogrula.stderr.trim() }).toEqual({ kod: 0, hata: '' });
  });
  it('kaynak.json: 7 rozet, her biri 160×160 PNG', () => {
    const k = JSON.parse(fs.readFileSync(path.join(KLASOR, 'kaynak/kaynak.json'), 'utf8'));
    expect(Object.keys(k.rozetler)).toEqual(['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']);
    for (let n = 1; n <= 7; n++) {
      const b = fs.readFileSync(path.join(KLASOR, `varlik/seri-t${n}.png`));
      expect(b.subarray(1, 4).toString('ascii')).toBe('PNG');
      expect([b.readUInt32BE(16), b.readUInt32BE(20)]).toEqual([160, 160]);
    }
  });
});

describe('çoğul kategori konumu (Blok 164b ← iOS 156)', () => {
  const ios = kardesKaynak('IOS');
  const sozluk = spawnSync('git', ['-C', ios.kok, 'show', `${ios.ref}:CryptoHighway/Localization/en.lproj/Localizable.stringsdict`], {
    encoding: 'utf8',
  });
  // Üretecin `COGULLAR` listesi (ESM; jest dinamik import'u açmaz → kaynaktan okunur).
  const COGULLAR = [...(fs.readFileSync(CIKAR, 'utf8').match(/export const COGULLAR = \[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map(m => m[1]);
  kosullu(sozluk.status === 0, 'IOS')('COGUL_KONUM = iOS jetonunun argümanı (`%N$#@…@`), her COGULLAR anahtarı', () => {
    expect(COGULLAR).toContain('a11y.relics.owned');
    for (const k of COGULLAR) {
      const giris = sozluk.stdout.slice(sozluk.stdout.indexOf(`<key>${k}</key>`));
      const m = giris.match(/<string>[^<]*?%(?:(\d+)\$)?#@\w+@/);
      expect([k, m ? Number(m[1] ?? 1) : null]).toEqual([k, COGUL_KONUM[k] ?? 1]);
    }
  });
  it('cogulT kategoriyi jetonun argümanından seçer: (1, 5) → "relics"; (sahip 5, toplam 1) → "relic"', () => {
    expect(cogulT('a11y.relics.owned', 1, 5)).toBe('1 of 5 relics owned');
    expect(cogulT('a11y.relics.owned', 5, 1)).toBe('5 of 1 relic owned');
  });
});
