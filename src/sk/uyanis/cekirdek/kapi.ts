/**
 * UYANIŞ KAPISI — saf kural (A-8). iOS `SK/Cekirdek/SKUyanisKapiKurali.swift`
 * + `SKUyanisKapisi.yayinda` birebir.
 *
 * h.52 (Reader 2026-09-24): kapı HESAP başına — sunucunun `SkOnboarding` kaydı
 * (`GET /sk/onboarding`) karar verir; sunucu cevap vermezse cihaz işareti.
 * h.46a: uyanış oyuncunun KABUK seçimini EZMEZ; yalnız hiç cevaplamamış oyuncu
 * SK'ye geçer. Varış "Open the terminal"ın dediği yer: SK'de Fun › Terminal,
 * Classic'te Classic'in Terminal'i.
 *
 * ⚠ `YAYINDA = false` — iOS ile AYNI (plan §0.1 m.5 "kararsız kalan şey
 *   bayrakla kapalı doğar"). iOS'ta bugün uyanışı ve eşiği yalnız probe açar;
 *   Android'de de doğal kapı kapalıdır, giriş çekmecenin ONBOARDING satırı ve
 *   (dev) probe'dur. iOS `true` yaptığı gün burada da tek satır.
 */

export const YAYINDA = false;

/** Cihaz işaretinin anahtarı (iOS `SKUyanisKapisi.anahtar`). */
export const CIHAZ_ANAHTARI = 'sk_uyanis';

export type HesapDurumu = 'bilinmiyor' | 'yok' | 'basladi' | 'bitti';
export type UyanisCikis = 'skTerminal' | 'secimiKoru';
export type UyanisVaris = 'skFunTerminal' | 'classicTerminal';

/** Kapı. Sıra: probe → yayın → hesap kaydı → (yalnız sunucu bilinmiyorsa) cihaz. */
export const kapiAcik = (g: {
  probe: boolean;
  yayinda: boolean;
  hesap: HesapDurumu;
  cihazBitti: boolean;
}): boolean => {
  if (g.probe) return true;
  if (!g.yayinda) return false;
  switch (g.hesap) {
    case 'bitti':
      return false;
    case 'yok':
    case 'basladi':
      return true;
    case 'bilinmiyor':
      return !g.cihazBitti;
  }
};

/** `GET /sk/onboarding` eşlemesi; `undefined` gövde = istek düştü ⇒ bilinmiyor. */
export const hesapDurumu = (cevap: { completed: boolean; lastBeat: string | null } | undefined): HesapDurumu => {
  if (!cevap || typeof cevap.completed !== 'boolean') return 'bilinmiyor';
  if (cevap.completed) return 'bitti';
  return cevap.lastBeat != null ? 'basladi' : 'yok';
};

/** Çıkış (h.46a): girdi uyanış BAŞLARKEN okunur. */
export const cikis = (basladigindaYanitliydi: boolean): UyanisCikis =>
  basladigindaYanitliydi ? 'secimiKoru' : 'skTerminal';

/** Varış: yalnız KORUNAN bir Classic seçimi Classic'e iner. */
export const varis = (c: UyanisCikis, classic: boolean): UyanisVaris =>
  c === 'skTerminal' ? 'skFunTerminal' : classic ? 'classicTerminal' : 'skFunTerminal';
