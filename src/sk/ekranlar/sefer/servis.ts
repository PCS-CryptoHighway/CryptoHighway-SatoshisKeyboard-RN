/**
 * SEFER + HUNT uçları (A-22) — iOS `SeferService` / `HuntService`in RN kapısı.
 *
 *   GET  /sefer/durum            açık seferler + slot tavanı + katalog
 *   POST /sefer/gonder           { userItemId, saat } — kırılım GÖNDERİM anında donar
 *   POST /sefer/topla            { seferId } — ödeme idempotent, erken toplama YOK
 *   POST /sefer/kalibrasyon      gövdesiz — sıradaki basamağın penceresini açar (KARAR 128)
 *   GET  /hunt/durum             slotlar + tavan + hak durumu
 *   POST /hunt/bildir            { slot, hedefTuru, hedefKodu, categoryId?, ilkMesafe }
 *   DELETE /hunt/:slot           hedefi bırak — HAK İSTEMEZ
 *
 * Server `sk`: `features/sefer/sefer.route.ts` · `features/hunt/hunt.route.ts`
 * (bayraksız, `authenticator` arkasında). Jeton `apiClient`ten (Firebase).
 * Sözleşme: `src/services/__contract__/rest-sozlesme.test.js` her çağrıyı
 * Server rota tablosuna karşı ölçer; gövde/cevap alanları `__tests__/sozlesme`.
 *
 * Satış ucu YOK ve bu dosyada da yok: ne slot, ne hız, ne hak satılır.
 */
import { apiClient, type ApiError } from '../../../services/apiClient';
import {
  huntBildirimSonucuCoz,
  huntBirakmaSonucuCoz,
  huntDurumuCoz,
  seferDurumuCoz,
  seferGonderSonucuCoz,
  seferKalibrasyonSonucuCoz,
  seferToplamaSonucuCoz,
  type HuntBildirimi,
  type HuntBildirimSonucu,
  type HuntDurumu,
  type SeferDurumu,
  type SeferGonderSonucu,
  type SeferKalibrasyonSonucu,
  type SeferToplamaSonucu,
} from './tipler';

/**
 * Bir isteğin dürüst sonucu. `ag`: cevap gelmedi (ağ, zaman aşımı, taban
 * adresi yok) · `sunucu`: HTTP hatası, sunucunun `code`/`message`ıyla ·
 * `cozum`: cevap geldi ama sözleşmeye uymuyor.
 */
export type SeferHatasi =
  | { tur: 'ag'; message?: string }
  | { tur: 'sunucu'; status?: number; code?: string; message?: string }
  | { tur: 'cozum' };

export type Sonuc<T> = { veri: T; hata?: undefined } | { veri?: undefined; hata: SeferHatasi };

type HamCevap = { data?: unknown; error?: ApiError };

/**
 * `apiClient` HTTP hatasını `{ error }` döner ama taban adresi yokken
 * (`new URL`) FIRLATIR (`sk.service.ts › guvenliGet` ile aynı ders). Fırlayan
 * istek de cevapsızdır: `ag`.
 */
const istek = async <T>(cagri: () => Promise<HamCevap>, coz: (v: unknown) => T | null): Promise<Sonuc<T>> => {
  let ham: HamCevap;
  try {
    ham = await cagri();
  } catch (e) {
    return { hata: { tur: 'ag', message: String(e) } };
  }
  if (ham.error) {
    const { status, code, message } = ham.error;
    return status === undefined
      ? { hata: { tur: 'ag', message } }
      : { hata: { tur: 'sunucu', status, code, message } };
  }
  const veri = coz(ham.data);
  return veri === null ? { hata: { tur: 'cozum' } } : { veri };
};

// ── Sefer ────────────────────────────────────────────────────────────────

export const seferDurumuOku = (): Promise<Sonuc<SeferDurumu>> =>
  istek(() => apiClient.get('/sefer/durum'), seferDurumuCoz);

/** Tel adı `saat` (iOS `SeferGonderGovdesi` aynı ayrımı korur). */
export const seferGonder = (userItemId: string, saat: number): Promise<Sonuc<SeferGonderSonucu>> =>
  istek(() => apiClient.post('/sefer/gonder', { userItemId, saat }), seferGonderSonucuCoz);

export const seferTopla = (seferId: string): Promise<Sonuc<SeferToplamaSonucu>> =>
  istek(() => apiClient.post('/sefer/topla', { seferId }), seferToplamaSonucuCoz);

/**
 * Gövde YOK (iOS `EmptyRequestBody` none): hedef her zaman sunucunun
 * `basamak + 1`'i, bedel katalogdan — ikisi de sunucunun. Ret kodları adıyla
 * `durum.ts › kalibrasyonHatasi`nda.
 */
export const seferKalibrasyonYatir = (): Promise<Sonuc<SeferKalibrasyonSonucu>> =>
  istek(() => apiClient.post('/sefer/kalibrasyon'), seferKalibrasyonSonucuCoz);

// ── Hunt ─────────────────────────────────────────────────────────────────

export const huntDurumuOku = (): Promise<Sonuc<HuntDurumu>> =>
  istek(() => apiClient.get('/hunt/durum'), huntDurumuCoz);

export const huntBildir = (b: HuntBildirimi): Promise<Sonuc<HuntBildirimSonucu>> =>
  istek(
    () =>
      apiClient.post('/hunt/bildir', {
        slot: b.slot,
        hedefTuru: b.hedefTuru,
        hedefKodu: b.hedefKodu,
        categoryId: b.categoryId,
        ilkMesafe: b.ilkMesafe,
      }),
    huntBildirimSonucuCoz,
  );

export const huntBirak = (slot: number): Promise<Sonuc<number>> =>
  istek(() => apiClient.delete(`/hunt/${slot}`), huntBirakmaSonucuCoz);
