/**
 * X107 — koç satırının oyun alanı tepesinden uzaklığı (iOS `LFAPlayView.coachUstPay` L1984–1993).
 *
 * Ustanın ışık konisinin bittiği yerin 4 pt altı, en çok sayı bloğunun tepesine kadar (kutu boyu
 * düşülür), en az 0. Usta ölçülmediyse (oda boyu henüz yok) eski sabit 20 — iOS'un ölçüsüz dalı.
 * D4-4: `KocKatmani` `koniSonuY`'yi `usta/olcu` (iOS `ReaderFigure.koniSonuY` + `ReaderPresence.olcek`)
 * ile bağlar; formül değişmedi.
 */
export const KOC_TABAN_PAY = 20;
/** Koç kutusunun sabit boyu (iOS `coachKutuBoyu`): metin girip çıkarken düzen titremez. */
export const KOC_KUTU_BOYU = 28;
/** Koninin altından boşluk. */
export const KONI_ALT_BOSLUK = 4;

export type KocPayiGirdisi = {
  /** Ustanın ışık konisinin bittiği y (ekran koordinatı); usta yoksa verilmez. */
  koniSonuY?: number;
  /** Oyun alanının tepesi (ekran koordinatı). */
  oyunUstY?: number;
  /** Sayı bloğunun tepesi (ekran koordinatı). */
  komboUstY?: number;
};

export const kocUstPay = ({ koniSonuY, oyunUstY, komboUstY }: KocPayiGirdisi): number => {
  if (koniSonuY === undefined || oyunUstY === undefined) return KOC_TABAN_PAY;
  let pay = koniSonuY + KONI_ALT_BOSLUK - oyunUstY;
  if (komboUstY !== undefined) pay = Math.min(pay, komboUstY - KOC_KUTU_BOYU - oyunUstY);
  return Math.max(0, pay);
};
