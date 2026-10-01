/**
 * Kardeş depo kapısının ortak çekirdeği (RN CI, 2026-10-01).
 *
 * Bazı testler bu deponun kardeşini okur (`../Server`, `../IOS`; ya da
 * `SK_SERVER_DIR` · `SK_IOS_DIR`). CI'da kardeş yoktur: o testler kırmızı
 * değil ⚪ ÖLÇÜLEMEDİ olur — `it.skip` ile atlanır, adı `ONEK` ile başlar.
 * Atlandı = ölçülemedi; YEŞİL SAYILMAZ: jest nöbeti bu adları sayar ve ⚪ döner.
 * Kardeş klasör VARSA test aynen koşar; aradığı dosya yoksa kırmızıdır
 * (klasör var ama dosya yok = gerçek kayma, ölçülemedi değil).
 *
 * Tek kaynak: test tarafı `kardesDepo.ts`, raporcu `olculemediRaporcusu.js`,
 * nöbet `tools/nobet/jest_nobet.sh` hepsi buradan okur.
 */
const fs = require('fs');
const path = require('path');

const ONEK = '⚪ ÖLÇÜLEMEDİ';
const ORTAM = { Server: 'SK_SERVER_DIR', IOS: 'SK_IOS_DIR' };
const KARDESLER = Object.keys(ORTAM);
const DEPO_KOKU = path.resolve(__dirname, '../..');

/**
 * Var olan kardeş klasörler, öncelik sırasıyla: ortam değişkeni, sonra `../<ad>`.
 * @param {'Server' | 'IOS'} ad
 * @param {string} [ust]
 * @param {Record<string, string | undefined>} [ortam]
 * @returns {string[]}
 */
function kardesKlasorleri(ad, ust = path.dirname(DEPO_KOKU), ortam = process.env) {
  return [ortam[ORTAM[ad]], path.join(ust, ad)]
    .filter(Boolean)
    .filter(d => fs.existsSync(d) && fs.statSync(d).isDirectory());
}

/** Atlanan testin adı: `⚪ ÖLÇÜLEMEDİ (../Server, ../IOS yok) · <ad>`. */
const atlamaAdi = (eksikler, ad) =>
  `${ONEK} (${eksikler.map(e => `../${e}`).join(', ')} yok) · ${ad}`;

/**
 * Jest sonucu (`--json` raporu ya da raporcunun AggregatedResult'ı) içinden
 * ⚪ sayımı: toplam, kardeş başına, dosyalar. Ad hem testin hem üst
 * `describe`ın başlığında olabilir.
 */
function say(sonuc) {
  const kardes = Object.fromEntries(KARDESLER.map(k => [k, 0]));
  const dosyalar = new Set();
  let toplam = 0;
  for (const dosya of sonuc.testResults || []) {
    for (const t of dosya.assertionResults || dosya.testResults || []) {
      const tam = [...(t.ancestorTitles || []), t.title].join(' › ');
      const i = tam.indexOf(ONEK);
      if (t.status !== 'pending' || i < 0) continue;
      toplam += 1;
      dosyalar.add(path.relative(DEPO_KOKU, dosya.name || dosya.testFilePath || ''));
      const eksik = /\(([^)]*) yok\)/.exec(tam.slice(i));
      for (const k of KARDESLER) {
        if (eksik && eksik[1].split(', ').includes(`../${k}`)) kardes[k] += 1;
      }
    }
  }
  return { toplam, kardes, dosyalar: [...dosyalar].sort() };
}

/** Kardeşi VAR olduğu hâlde ⚪ atlanmış test sayısı (yanlış ölçülemedi). */
const yanlisAtlamalar = (sayim, bul = kardesKlasorleri) =>
  KARDESLER.filter(k => sayim.kardes[k] > 0 && bul(k).length > 0).map(k => ({
    kardes: k,
    sayi: sayim.kardes[k],
  }));

/** Özet satırı: `⚪ ölçülemedi 14 (../Server yok 13 · ../IOS yok 2)`. */
const satir = sayim =>
  `⚪ ölçülemedi ${sayim.toplam} (${KARDESLER.map(k => `../${k} yok ${sayim.kardes[k]}`).join(' · ')})`;

module.exports = { ONEK, KARDESLER, kardesKlasorleri, atlamaAdi, say, yanlisAtlamalar, satir };
