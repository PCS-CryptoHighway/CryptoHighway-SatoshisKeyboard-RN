/**
 * iOS ÇALIŞMA AĞACINDAN üreten araçların kökü — TEK KURAL (RN Blok 357).
 *
 *   `--ios <yol>` → `SK_IOS_KOK` → `SK_AYNA_IOS` (eski ad, yalnız takma ad) → yoksa açık hata
 *   (⚪ çıkış 2, hiçbir şey yazılmaz). Python eşi `tools/nobet/ortak.py` › `ios_koku`.
 *
 * Sessiz kardeş klasör varsayılanı YOK: RN 350'de `--ios` verilmeyen üreteç eski kardeş klasörü
 * açıp tabloya eski sözleri geri yazdı. `--ios`'tan sonra bayrak gelirse (`--ios --dogrula`) o da
 * kök sayılmaz. Göreli yol çalışma klasöründen çözülür (araçlar depo kökünden koşar).
 * `git show` ile ref okuyan araçlar bunun yerine `tools/jest/kardesRef.js` › `kardesKaynak` kullanır.
 * Nöbet: `tools/nobet/uretec_ios_kok.py` (K1–K9).
 */
import { resolve } from 'node:path';

export const IOS_YOK = 'iOS kökü verilmedi';

/**
 * @param {string[]} [args] komut satırı (varsayılan `process.argv.slice(2)`)
 * @param {Record<string, string | undefined>} [ortam]
 * @returns {string} mutlak iOS kökü
 */
export function iosKoku(args = process.argv.slice(2), ortam = process.env) {
  const ix = args.indexOf('--ios');
  const kaynak = ix >= 0 ? args[ix + 1] : ortam.SK_IOS_KOK || ortam.SK_AYNA_IOS;
  if (!kaynak || kaynak.startsWith('--')) {
    console.error(`⚪ ölçülemedi: ${IOS_YOK} — \`--ios <yol>\` ya da \`SK_IOS_KOK\` ver (sessiz kardeş klasör varsayılanı yok)`);
    process.exit(2);
  }
  return resolve(kaynak);
}
