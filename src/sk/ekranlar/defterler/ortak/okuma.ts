/**
 * Defterlerin OKUMA zarfı (A-17) — iOS `ErrorMapper.toAppError(e).localizedMessage`
 * yolunun RN karşılığı.
 *
 * ⚠ ÇAĞRI BURADA YAPILMAZ: her servis `apiClient.get('/yol', …)`u KENDİ
 *   satırında çağırır ve sonucu `oku(...)`ya verir. Sebep sözleşme nöbeti:
 *   `src/services/__contract__/istemci-yollari.js` sarmalayıcıyı yalnız AYNI
 *   dosyada tanır; yolu başka dosyadan geçiren bir sarmalayıcı, çağrıyı
 *   nöbetin gözünden SAKLARDI (ölçülmeyen yol yeşil görünürdü).
 *
 * "Defter boş" ile "okuyamadım" AYNI ŞEKLE sahip olamaz: hata `hata` alanında
 * cümle olarak döner, veri `undefined` kalır; çağıran `?? 0` yapmaz.
 */
import i18next from 'i18next';
import { toAppError } from '../../../../utils/error';
import { skT } from '../../../kabuk/dil';

export type Okuma<T> = { veri: T; hata?: undefined } | { veri?: undefined; hata: string };

type IstemciSonucu<T> = { data: T | undefined; error?: unknown };

/** Oyuncuya basılan hata cümlesi (uygulamanın mevcut EN/TR hata anahtarları). */
export const hataCumlesi = (e: unknown): string => {
  const genel = () =>
    i18next.t('errors.auth.unknown', { defaultValue: 'An unexpected error occurred. Please try again.' });
  try {
    const app = toAppError(e);
    // X113: sunucuya ulaşılamadı → mevcut OFFLINE cümlesi; teknik metin («Invalid URL: …») basılmaz.
    if (app.code === 'NETWORK') return skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED');
    // Eşlenen kod (ağ · yetki · sunucu kodu) uygulamanın kendi cümlesiyle;
    // eşlenmeyende sunucunun mesajı, o da yoksa genel cümle.
    if (app.code !== 'UNKNOWN') {
      const cevrilen = i18next.t(app.key, { defaultValue: '' });
      if (cevrilen && cevrilen !== app.key) return cevrilen;
    }
    return app.message || genel();
  } catch {
    return genel();
  }
};

/**
 * `apiClient.get(...)` sözünü defter okumasına çevirir. Fırlayan istek
 * (`API_URL` yok · ağ) de "okunamadı"dır; uydurma veri dönmez.
 * `dogrula` sunucu yanıtının beklenen biçimde olup olmadığını söyler —
 * biçimsiz yanıt da bir HATADIR, boş defter değil.
 */
export const oku = async <T>(
  soz: Promise<IstemciSonucu<T>>,
  dogrula: (v: unknown) => v is T,
): Promise<Okuma<T>> => {
  try {
    const { data, error } = await soz;
    if (error) return { hata: hataCumlesi(error) };
    if (!dogrula(data)) return { hata: hataCumlesi({ message: 'unexpected response shape' }) };
    return { veri: data };
  } catch (e) {
    return { hata: hataCumlesi(e) };
  }
};

/** Basit biçim denetçileri — servis tipleri bunlarla kurulur. */
export const nesneMi = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
export const diziMi = (v: unknown): v is unknown[] => Array.isArray(v);
