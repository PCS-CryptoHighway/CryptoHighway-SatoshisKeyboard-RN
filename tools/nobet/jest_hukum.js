/**
 * Jest nöbetinin hükmü (`tools/nobet/jest_nobet.sh`; RN CI, 2026-10-01).
 * Girdi: jest `--json` raporu + jest çıkış kodu. Çıkış kodu ortak sözleşme
 * (tools/nobet/ortak.py): 0 🟢 · 1 🔴 · 2 ⚪.
 *   🔴 kırık > 0 · jest çıkışı ≠ 0 · 0 test · kardeşi VAR iken ⚪ atlanan test
 *   ⚪ kardeş depo yok → N test ölçülemedi (yeşil sayılmaz)
 *   🟢 her test koştu ya da yalnız başka sebeple atlandı (sayısı yazılır)
 * Kullanım: node tools/nobet/jest_hukum.js <rapor.json> <jest çıkış kodu>
 */
const fs = require('fs');
const { say, satir, yanlisAtlamalar } = require('../jest/olculemedi');

function hukum(rapor, kod, bul) {
  const sayim = say(rapor);
  const yanlis = yanlisAtlamalar(sayim, bul);
  const toplam = rapor.numTotalTests;
  const kirik = rapor.numFailedTests + rapor.numRuntimeErrorTestSuites;
  const baska = rapor.numPendingTests - sayim.toplam;
  const ozet = `${rapor.numPassedTests}/${toplam} geçti · kırık ${kirik} · ${satir(sayim)} · atlandı (başka sebep) ${baska}`;
  const satirlar = [];
  for (const dosya of rapor.testResults || []) {
    for (const t of dosya.assertionResults || []) {
      if (t.status === 'failed' && satirlar.length < 20) satirlar.push(`   ✗ ${t.fullName}`);
    }
    if (dosya.status === 'failed' && !(dosya.assertionResults || []).length && satirlar.length < 20) {
      satirlar.push(`   ✗ süit koşmadı: ${dosya.name}`);
    }
  }
  for (const y of yanlis) {
    satirlar.push(`   ⚪ yanlış: ../${y.kardes} VAR ama ${y.sayi} test "ölçülemedi" diye atlandı`);
  }
  if (kod !== 0 || toplam === 0 || kirik > 0 || yanlis.length > 0) {
    return { kod: 1, satirlar: [...satirlar, `🔴 jest: ${ozet} (çıkış ${kod})`] };
  }
  if (sayim.toplam > 0) {
    const dosyalar = sayim.dosyalar.map(d => `   ⚪ ${d}`);
    return { kod: 2, satirlar: [...dosyalar, `⚪ jest: ${ozet} — yeşil değil`] };
  }
  return { kod: 0, satirlar: [`🟢 jest: ${ozet}`] };
}

if (require.main === module) {
  let rapor;
  try {
    rapor = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  } catch {
    console.log(`⚪ jest: rapor okunamadı (çıkış ${process.argv[3]})`);
    process.exit(2);
  }
  const h = hukum(rapor, Number(process.argv[3]));
  console.log(h.satirlar.join('\n'));
  process.exit(h.kod);
}

module.exports = { hukum };
