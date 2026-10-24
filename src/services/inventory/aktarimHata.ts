/**
 * Aktarım 409 `SK_ITEM_NOT_TRANSFERABLE` oyuncu cümlesi — Server Blok 125 (DERSLER KARAR 85).
 *
 * Server `user.item.service.ts › skAktarimKapisi` hatayı `oyuncuHatasi` ile atar: gövde
 * `details: { itemCode, en, tr }` düz, `message = en`. KARAR 85 d: istemci ÖNCE sunucunun
 * seçili dildeki sözünü basar; yoksa (eski sunucu, dil eksik, boş dize) kendi kataloğu
 * (`errors.sk.notTransferable`) — yedek silinmez (KARAR 83 d). iOS `SKPaketServisi.sinifla`
 * ve paket `hataSinifla` ile aynı okuma sırası.
 */
import type { AppError } from '../../utils/error';
import { SEVIYELI_ILAN_KODU } from './inventory.types';

export type AktarimDili = 'en' | 'tr';

const dolu = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

/** `i18n.language` ('tr', 'tr-TR', 'en-US'…) → sunucu `details` anahtarı. */
export const aktarimDili = (dil: string | undefined): AktarimDili => (dil?.toLowerCase().startsWith('tr') ? 'tr' : 'en');

/** Sunucunun `details.<dil>` sözü; yoksa `yedek` (katalog cümlesi). */
export const aktarimHataMetni = (hata: Pick<AppError, 'details'> | undefined, dil: AktarimDili, yedek: string): string => {
  const d = hata?.details;
  if (d && typeof d === 'object') {
    const soz = (d as Record<string, unknown>)[dil];
    if (dolu(soz)) return soz;
  }
  return yedek;
};

/**
 * Server 425a `LEVELED_ITEM_NOT_TRADABLE` (ilan aç · Merchant SELL): aynı okuma sırası —
 * `details.<dil>`, yoksa `market.leveled.reject` yedeği. Başka kod → null (çağıran kendi dalına geçer).
 */
export const seviyeliIlanHataMetni = (
  hata: Pick<AppError, 'details' | 'backendCode'> | undefined,
  dil: AktarimDili,
  yedek: string,
): string | null => (hata?.backendCode === SEVIYELI_ILAN_KODU ? aktarimHataMetni(hata, dil, yedek) : null);
