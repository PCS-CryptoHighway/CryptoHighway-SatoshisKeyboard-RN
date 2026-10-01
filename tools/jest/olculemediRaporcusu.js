/**
 * Jest raporcusu (RN CI, 2026-10-01): ⚪ ÖLÇÜLEMEDİ adıyla atlanan testleri
 * sayar, jest özetinin altına tek satır yazar. Jest'in kendi özeti bunları
 * "skipped" diye öbür atlananlarla karıştırır; atlandı = ölçülemedi, yeşil değil.
 * Hüküm (🟢/🔴/⚪) burada değil, jest nöbetindedir (`tools/nobet/jest_hukum.js`).
 */
const { say, satir, yanlisAtlamalar } = require('./olculemedi');

class OlculemediRaporcusu {
  onRunComplete(_baglam, sonuc) {
    const sayim = say(sonuc);
    if (sayim.toplam === 0) return;
    process.stderr.write(`${satir(sayim)} — atlandı, yeşil sayılmaz\n`);
    for (const y of yanlisAtlamalar(sayim)) {
      process.stderr.write(`🔴 yanlış ölçülemedi: ../${y.kardes} VAR ama ${y.sayi} test atlandı\n`);
    }
  }
}

module.exports = OlculemediRaporcusu;
