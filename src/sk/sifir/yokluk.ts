/**
 * OKUNAMAZSA 0 DEĞİL (RN-okunamaz 2026-10-08; iOS `gold_bakiye_bicimi_guard` ·
 * ZeroLaw para yüzeyi sınırı). "Her şey gerçek": okunamayan değer 0 diye basılmaz.
 *
 *   · `useUserItem` → `undefined` = okunmadı (ilk okuma öncesi / hata) → bilinmiyor
 *   · `useUserItem` → `null` = sunucu cevap verdi, satır yok (Server `/users/:id/items`
 *     `quantity > 0` süzer) → GERÇEK 0
 *   · sayfalı envanter → liste okunmadıysa ya da satır yok ama sonraki sayfa varsa
 *     bilinmiyor; liste TAM okunduysa ve satır yoksa gerçek 0
 *
 * Bilinmeyen `undefined` döner; gösterim `SifirYasasi.unknownTight` ("—") basar.
 * Kapılar (satış üst sınırı gibi) bu yardımcıyı kullanmaz — bilinmeyende 0 orada güvenli taraftır.
 */
import { SifirYasasi } from './sifir';
import { getActiveDisplayBalance } from '../../utils/balance';
import type { IWallet, WalletPool } from '../../services/profile/profile.types';

type Kalem = { quantity?: number; availableQuantity?: number };

/** `useUserItem` verisi → miktar; `null` (satır yok) 0, `undefined` (okunmadı) bilinmiyor. */
export const kalemMiktari = (kalem: Kalem | null | undefined, alan: keyof Kalem = 'quantity'): number | undefined =>
  kalem === null ? 0 : kalem?.[alan];

/** Sayfalı envanterde bir kalemin `availableQuantity`si; eksik okumada bilinmiyor. */
export const listeMiktari = <T extends { availableQuantity?: number }>(
  sayfalar: ReadonlyArray<{ data?: readonly T[] | null }> | undefined,
  sonrakiVar: boolean | undefined,
  bul: (k: T) => boolean,
): number | undefined => {
  if (!sayfalar) return undefined;
  const satir = sayfalar.flatMap(p => p.data ?? []).find(bul);
  if (satir) return satir.availableQuantity;
  return sonrakiVar ? undefined : 0;
};

/**
 * Gösterilecek cüzdan bakiyesi (ham dize). Cüzdan okunmadıysa `undefined` —
 * `getActiveDisplayBalance(undefined)` `'0'` döner; o yalnız KAPILAR içindir.
 */
export const cuzdanBakiyesi = (wallet: IWallet | null | undefined, havuz?: WalletPool): string | undefined =>
  wallet ? getActiveDisplayBalance(wallet, havuz) : undefined;

/** Bilinmiyorsa "—", biliniyorsa biçimlenmiş değer. */
export const bilinenMetin = <T>(deger: T | undefined, bicim: (d: T) => string): string =>
  deger === undefined ? SifirYasasi.unknownTight : bicim(deger);
