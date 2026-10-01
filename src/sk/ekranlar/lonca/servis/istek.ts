/**
 * Lonca REST çağrılarının ortak sarmalı (A-20).
 *
 * `apiClient` HTTP hatasını `{ error }` döner ama taban adresi yokken
 * (`API_URL` tanımsız) `new URL()` FIRLATIR (A-10 `sk.service.ts › guvenliGet`
 * aynı yerden düştü). Fırlayan istek de bir hatadır: `LoncaHatasi` olur,
 * uydurma veri yok.
 *
 * Yollar burada DEĞİL, çağrı yerinde literal yazılır (`apiClient.get('/clashes/cards')`):
 * REST sözleşme nöbeti (`src/services/__contract__`) yolu kaynaktan okur ve
 * sunucunun rota tablosuyla karşılaştırır — yol bir değişkene konsaydı nöbet
 * onu göremezdi.
 */
import type { ApiError } from '../../../../services/apiClient';

export class LoncaHatasi extends Error {
  /** Sunucunun `code` alanı (ör. `SALUTE_NO_QUOTA`, `CLASH_NOT_ENOUGH_ENERGY`). */
  readonly kod?: string;
  readonly durum?: number;
  constructor(mesaj: string, kod?: string, durum?: number) {
    super(mesaj);
    this.name = 'LoncaHatasi';
    this.kod = kod;
    this.durum = durum;
  }
}

type Yanit<T> = { data: T | undefined; error: ApiError | undefined };

/**
 * İsteği koşar; hata → `LoncaHatasi` FIRLATIR (react-query `error` hâli).
 * Mesaj sunucunun `message`ıdır — iOS `APIError.errorDescription` da önce
 * onu basar; istemci hata cümlesi uydurmaz.
 */
export const iste = async <T>(cagri: () => Promise<Yanit<T>>): Promise<T> => {
  let yanit: Yanit<T>;
  try {
    yanit = await cagri();
  } catch (e) {
    throw new LoncaHatasi(e instanceof Error ? e.message : String(e));
  }
  if (yanit.error) {
    const e = yanit.error;
    throw new LoncaHatasi(e.message || `HTTP ${e.status ?? '?'}`, e.code, e.status);
  }
  if (yanit.data === undefined) throw new LoncaHatasi('Empty response');
  return yanit.data;
};
