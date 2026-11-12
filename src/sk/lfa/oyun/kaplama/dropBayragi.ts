/**
 * Eşya düşüşü kartının TÖREN BAYRAĞI (Blok 569) — iOS `CelebrationExclusion.dropPopupActive` eşi.
 *
 * iOS: Omegatsu kartı kapanınca bayrak ANINDA yanar (0,18 sn boşlukta bile sahne sızmasın), kart `onDismiss`te
 * söner; bu pencerede otomatik açılan sahneler kartın altına açılmaz. RN karşılığı Daily Return'ün anlık kapısı
 * `ekranlar/gunlukDonus/kapilar.ts` `otomatikSessiz()` (deneme bayrağı emsali). Yalnız `OmegatsuSonucu` host'u yakar
 * ve söndürür. Bağımsız modül: `kapilar.ts` ile döngüsel içe aktarım yok.
 */
let aktif = false;

export const dropPopupBayragi = {
  aktif: (): boolean => aktif,
  yak: (): void => {
    aktif = true;
  },
  sondur: (): void => {
    aktif = false;
  },
};
