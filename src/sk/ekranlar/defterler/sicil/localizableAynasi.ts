/**
 * iOS `AppLocale.t` ile ANA tablodan (`Localizable.strings`) okunan sekiz
 * anahtar — SICIL ve PROOF SKINS'in kendi tablosu dışında (A-17):
 *   · `koken.gate.hint.*`  — `Components/Inventory/KokenKapisi.swift` (`KokenKanali.sesliIpucu`)
 *   · `stats.period.*`     — `KanitRafiView.swift` (`donemAdi`)
 *   · `stats.sealed.*`     — `KanitRafiView.swift`
 *
 * Değerler artık defterlerin ÜRETİLMİŞ tablosunda (`dil-cikar.mjs` ›
 * `LOCALIZABLE_ANAHTARLARI`, nöbet `--dogrula` ile iOS'a karşı ölçer). Elle
 * kopyalanmış ikinci bir ayna tutulmaz: iki kaynak bir gün ayrışırdı.
 */
import { dt, dtf } from '../ortak/metin';

/** iOS `AppLocale.t(_:)`. */
export const lt = dt;

/** iOS `AppLocale.t(_:_:)` — biçimli (`%@`). */
export const ltf = dtf;
