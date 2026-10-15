/**
 * Deneme sinemasının TÖREN BAYRAĞI (Blok 279 · T6) — iOS `CelebrationExclusion.trialCeremonyActive` eşi.
 *
 * RN'de iOS `CelebrationExclusion` gibi tek bir bayrak tablosu yok; karşılığı Daily Return'ün anlık
 * kapısı `ekranlar/gunlukDonus/kapilar.ts` `otomatikSessiz()` (iOS `quietForAutoPresent`). Bu bayrak
 * oraya eklenir: deneme sineması açıkken öteki otomatik açılan kartlar bekler. Bayrağı yalnız
 * `toren.ts` `denemeTorenKapisi` yakar/indirir. Bağımsız modül: `kapilar.ts` ile döngüsel içe aktarım yok.
 */
let aktif = false;

export const denemeToreniBayragi = {
  aktif: (): boolean => aktif,
  yak: (): void => {
    aktif = true;
  },
  sondur: (): void => {
    aktif = false;
  },
};
