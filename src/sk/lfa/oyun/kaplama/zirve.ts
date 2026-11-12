/**
 * Zirve hafızası ve zirveyi aşma töreni (X114-D4-6; iOS `LFAPlayView` Sensei Memory + `fireSurpassRitual`).
 *
 * · Rekor (`lfaPeakCombo`, cihaz-yerel; iOS `UserDefaults` aynı ad) oturum açılırken bir kez okunur ve
 *   oturum boyu SABİT kalır («geçen sefer» referansı). Oturumun koşan zirvesi bellekte; diske yalnız
 *   çıkışta, rekoru geçtiyse yazılır (dokunuş başına disk yazımı yok).
 * · Tören: rekor ≥ 100 iken kombo onu İLK KEZ geçtiğinde, koç boşsa bir kez; doluysa sonraki
 *   kombo değişiminde. Rekorun üstünde girilen oturumda tören yok (anlatı bütünlüğü).
 * · Metin koçun sesidir, iOS'ta kasıtlı EN ([K] · K4 / KARAR 69); sayılar ondalık gruplu.
 * Saf: RN'siz, test edilir.
 */
export const ZIRVE_ANAHTARI = 'lfaPeakCombo';
/** Törenin anlamlı olduğu en küçük rekor (iOS `senseiRememberedPeak >= 100`). */
export const ZIRVE_TOREN_ESIGI = 100;
/** iOS `showCoachPrompt(line, intensity: .hard, holdSec: 3.6, esikAni: true)`. */
export const ZIRVE_TUTUS_SN = 3.6;

export type ZirveDurumu = { hatirlanan: number; kosan: number; gosterildi: boolean };

/** Oturum açılışı: koşan zirve = max(giriş kombosu, rekor); rekorun ÜSTÜNDE girildiyse tören bastırılır. */
export const zirveAc = (hatirlanan: number, girisKombo: number): ZirveDurumu => ({
  hatirlanan,
  kosan: Math.max(girisKombo, hatirlanan),
  gosterildi: girisKombo > hatirlanan,
});

/** Kombo değişimi: koşan zirveyi taşır; tören zamanıysa `true` döner ve durumu işaretler. */
export const zirveAdim = (d: ZirveDurumu, kombo: number, kocGorunur: boolean): boolean => {
  if (kombo > d.kosan) d.kosan = kombo;
  if (d.gosterildi || kocGorunur || d.hatirlanan < ZIRVE_TOREN_ESIGI || kombo <= d.hatirlanan) return false;
  d.gosterildi = true;
  return true;
};

/** Çıkışta yazılacak değer (rekoru geçmediyse `null`). */
export const zirveYazilacak = (d: ZirveDurumu): number | null => (d.kosan > d.hatirlanan ? d.kosan : null);

/** iOS `fireSurpassRitual` cümlesi — unvanlı ve unvansız iki hâl. */
export const zirveCumlesi = (yeni: string, onceki: string, unvan: string | null): string =>
  unvan ? `${yeni}. You passed ${onceki}, ${unvan}. The master keeps this one.` : `${yeni}. A new mark. Past ${onceki}.`;

// ── Açık oturumun zirve kaydı (Blok 568; iOS `LFAOmegatsuResultHost.globalPeakWatch` → chain-complete flush) ──
let acikZirve: ZirveDurumu | null = null;
/** Koç katmanı oturumu açınca kaydeder; sonuç ekranı zincir anında okur. */
export const zirveKaydet = (d: ZirveDurumu | null) => {
  acikZirve = d;
};
/** Zincir tamamlandı: rekor geçildiyse yazılacak değer (iOS nadir an — disk yazımı güvenli); yoksa null. */
export const zirveMuhru = (): number | null => (acikZirve ? zirveYazilacak(acikZirve) : null);
