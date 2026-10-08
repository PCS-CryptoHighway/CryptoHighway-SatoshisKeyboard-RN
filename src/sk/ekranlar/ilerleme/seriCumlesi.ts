/**
 * SK STREAK — TUTMA CÜMLESİ ve GÜNLÜK GOLD çekirdeği (sk-rn-sk-streak; iOS 9a1a34fe
 * `SK/Cekirdek/SKSeriCumlesi.swift` + `SKSeriGold.swift`). Saf: react yok, ağ yok, metin yok.
 *
 * Hâl yalnız SUNUCUNUN iki alanından türer (`GET /sk/streak`: `currentStreak` ·
 * `todayCounted`); istemci sayaç yazmaz, gün kesmez. İkisinden biri okunmadıysa hâl
 * `okunmadi`dır ve cümle BASILMAZ — okunmayan seri sıfır sözüne de "başla" çağrısına
 * da dönüşmez (okunamaz rolü):
 *   · bugün sayıldı           → "Kept today. Tomorrow's first position pays N gold."
 *   · seri yaşıyor, bugün yok → "Open one position before HH:MM to keep it: … left."
 *   · seri yok                → "Open one position today to start a streak."
 *
 * Gold: Server `streakGold` / iOS `SKSeriGold` ile aynı kaynak (10 + 2·(gün−1), tavan 60;
 * KARAR 35: sayılar tek tablo). Ekranda formül yok; CLAIM tutarı sunucunun `goldToday`u.
 * Nöbet: `tools/nobet/sk_streak.py` K3 · K6.
 */

export const TABAN_GOLD = 10;
export const ADIM_GOLD = 2;
export const TAVAN_GOLD = 60;

/** Serinin `gun`üncü gününde verilen gold. Seri yoksa 0. */
export const seriGold = (gun: number): number => (gun > 0 ? Math.min(TAVAN_GOLD, TABAN_GOLD + ADIM_GOLD * (gun - 1)) : 0);

export type SeriHali =
  | { tur: 'okunmadi' }
  | { tur: 'basla' }
  | { tur: 'koru' }
  | { tur: 'tutuldu'; yarinGold: number };

/** `currentStreak` ve `todayCounted` sunucunun alanlarıdır; biri yoksa okunmadı. */
export const seriHali = (currentStreak: number | undefined, todayCounted: boolean | undefined): SeriHali => {
  if (currentStreak === undefined || todayCounted === undefined) return { tur: 'okunmadi' };
  if (todayCounted) return { tur: 'tutuldu', yarinGold: seriGold(currentStreak + 1) };
  return currentStreak > 0 ? { tur: 'koru' } : { tur: 'basla' };
};

export type GoldKutusu = { gun: number; gold: number; dolu: boolean };

/**
 * Prototip `Streak.tsx:75-77`: yedi kutu; bugün sayılmadıysa pencere bir gün geriden
 * başlar. Dolu = sunucunun saydığı gün (bugün sayıldıysa ilk kutu).
 */
export const goldPenceresi = (currentStreak: number, todayCounted: boolean): GoldKutusu[] => {
  const ilk = Math.max(1, currentStreak) - (todayCounted ? 0 : 1);
  return Array.from({ length: 7 }, (_, i) => {
    const gun = ilk + i;
    return { gun, gold: seriGold(gun), dolu: todayCounted && gun <= currentStreak };
  });
};

/** Prototip `Streak.tsx:32`: alev gün sayısıyla büyür (log10). Okunmadı / sıfır → 1. */
export const alevOlcegi = (gun: number | undefined): number =>
  gun !== undefined && gun > 0 ? 1 + Math.min(1.6, Math.log10(1 + gun) * 0.9) : 1;
