/**
 * Oyun salonu (A-21) — REST katmanı. iOS `FightArenaService` · `ShowcaseService` ·
 * `CosmeticService` · `TrueMindService` · `UserService.getUserItems` karşılığı.
 *
 *   GET  /fight-arena/home                     → ArenaEvi      (FIGHTARENA_ENABLED kapalıysa available:false)
 *   POST /fight-arena/run/start   { kataId }   → KosuBasladi
 *   POST /fight-arena/run/finish  { runId, tape } → KosuBitti   (skor sunucunun yeniden oynatması)
 *   GET  /showcase                             → Vitrin        (sarmalayıcısız)
 *   POST /showcase                { itemIds }  → Vitrin        (Server şeması `.strict()`: `items` 400 alır)
 *   GET  /users/me/cosmetics                   → KozmetikKatalog
 *   POST /users/me/cosmetics/showcase-slot     → KozmetikMakbuz (Gold harcar — yalnız onaydan sonra)
 *   GET  /tme/home                             → TmeEvi
 *   GET  /users/:id/items?limit&cursor         → SalonEsyasi[] (sayfalı; hepsi okunur)
 *
 * Her çağrı ATMAZ: HTTP hatası, ağ kopması ve taban adresin yokluğu (`API_URL`
 * tanımsızken `new URL()` fırlatır) aynı `{ hata }` olur. "Okunamadı" bir
 * değerdir; ekran onu OFFLINE diye basar, sıfır diye değil.
 * Yollar `apiClient.<m>('/yol')` biçiminde yazılır: REST sözleşme nöbeti
 * (`src/services/__contract__`) onları kaynaktan okur ve Server rotasına eşler.
 */
import { apiClient } from '../../../services/apiClient';
import type {
  ArenaEvi,
  BantGirdisi,
  KosuBasladi,
  KosuBitti,
  KozmetikKatalog,
  KozmetikMakbuz,
  SalonEsyasi,
  TmeEvi,
  Vitrin,
} from './tipler';

export type SalonHatasi = { status?: number; message: string; code?: string };
export type SalonSonucu<T> = { veri: T; hata?: undefined } | { veri?: undefined; hata: SalonHatasi };

type Ham<T> = { data: T | undefined; error?: { status?: number; message: string; code?: string } };

const sar = async <T>(istek: () => Promise<Ham<T>>): Promise<SalonSonucu<T>> => {
  try {
    const { data, error } = await istek();
    if (error) return { hata: { status: error.status, message: error.message, code: error.code } };
    if (data === undefined || data === null) return { hata: { message: 'empty response' } };
    return { veri: data };
  } catch (e) {
    return { hata: { message: String(e) } };
  }
};

export const arenaEviGetir = () => sar(() => apiClient.get<ArenaEvi>('/fight-arena/home'));

export const kosuBaslat = (kataId: string) =>
  sar(() => apiClient.post<KosuBasladi>('/fight-arena/run/start', { kataId }));

export const kosuBitir = (runId: string, tape: BantGirdisi[]) =>
  sar(() => apiClient.post<KosuBitti>('/fight-arena/run/finish', { runId, tape }));

export const vitrinGetir = () => sar(() => apiClient.get<Vitrin>('/showcase'));

export const vitrinKaydet = (itemIds: string[]) =>
  sar(() => apiClient.post<Vitrin>('/showcase', { itemIds }));

export const kozmetikKatalogGetir = () => sar(() => apiClient.get<KozmetikKatalog>('/users/me/cosmetics'));

export const vitrinSlotuSatinAl = () =>
  sar(() => apiClient.post<KozmetikMakbuz>('/users/me/cosmetics/showcase-slot'));

export const tmeEviGetir = () => sar(() => apiClient.get<TmeEvi>('/tme/home'));

/** Sayfa başı (iOS `UserViewModel.getUserItems` limit 100) ve güvenlik tavanı. */
export const ESYA_SAYFASI = 100;
const ESYA_SAYFA_TAVANI = 20;

/**
 * Kullanıcının BÜTÜN eşyaları. iOS tek sayfa (100) okur; kimlik sayımı (kaç
 * parça / 5) eksik sayfayla YANLIŞ olurdu, o yüzden imleç bitene dek okunur.
 * Bir sayfa düşerse sonuç hatadır — yarım liste "sahip değilsin" diye okunamaz.
 */
export const tumEsyalariGetir = async (uid: string): Promise<SalonSonucu<SalonEsyasi[]>> => {
  const hepsi: SalonEsyasi[] = [];
  let imlec: string | undefined;
  for (let i = 0; i < ESYA_SAYFA_TAVANI; i++) {
    let sayfa: Awaited<ReturnType<typeof apiClient.get<SalonEsyasi[]>>>;
    try {
      sayfa = await apiClient.get<SalonEsyasi[]>(`/users/${uid}/items`, {
        params: { limit: ESYA_SAYFASI, ...(imlec ? { cursor: imlec } : {}) },
      });
    } catch (e) {
      return { hata: { message: String(e) } };
    }
    if (sayfa.error) return { hata: { status: sayfa.error.status, message: sayfa.error.message } };
    const satirlar = Array.isArray(sayfa.data) ? sayfa.data : [];
    hepsi.push(...satirlar);
    if (!sayfa.cursor || satirlar.length === 0 || sayfa.cursor === imlec) return { veri: hepsi };
    imlec = sayfa.cursor;
  }
  return { veri: hepsi };
};
