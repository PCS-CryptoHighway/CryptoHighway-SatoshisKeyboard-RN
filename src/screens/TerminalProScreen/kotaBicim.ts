/**
 * Emir defteri / derinlik kota biçimi (RN-merchant-p1x 2026-10-08). Defter
 * fiyatı ve fiyat×adet toplamı kota birimindedir: yumuşak para çiftinde P1X
 * defteri (100 P1X = $1) → sanal $; eşya kotasında yalın sayı (birim çiftin
 * başlığında yazılı, dar sütunda tekrar edilmez). Eskiden her ikisi de `$` ile
 * ham basılıyordu: P1X çiftinde 100 kat büyük, Gold çiftinde yanlış birim.
 */
import { yumusakParaMi } from '../../sk/para/yumusakPara';
import { p1xKisa, p1xMetni, seciliParaDili } from '../../sk/para/sanalDolar';

/** Tek fiyat: `$12.40` / `$12,40` (yumuşak) · `1,240.00` (eşya). */
export const kotaFiyati = (fiyat: number | string, kod: string | null | undefined): string =>
  yumusakParaMi(kod)
    ? p1xMetni(fiyat, seciliParaDili())
    : Number(fiyat).toLocaleString('en-US', { minimumFractionDigits: 2 });

/** Kısa toplam: `$1.2K` / `$1,2 B` (yumuşak) · `1.2K` (eşya). */
export const kotaKisa = (tutar: number, kod: string | null | undefined): string => {
  if (yumusakParaMi(kod)) return p1xKisa(tutar, seciliParaDili());
  if (tutar >= 1_000_000) return `${(tutar / 1_000_000).toFixed(1)}M`;
  if (tutar >= 1_000) return `${(tutar / 1_000).toFixed(1)}K`;
  return tutar.toFixed(0);
};
