/**
 * Sosyal REST uçları (A-14) — iOS `ChatModerationService` + `DmThreadsService`.
 *
 *   GET  /chat/threads   DM gelen kutusu (`DmOzeti[]`)
 *   POST /chat/read      { peerId } — okundu imi (anahtarı SUNUCU kurar)
 *   POST /chat/blocks    { userId } — engelle (Play UGC / App Store 1.2)
 *   POST /chat/reports   { messageId, reason } — raporla (sebep ZORUNLU)
 *
 * ⚠ NEDEN HTTP, mesaj WS'ten giderken (Server `chat.controller.ts`): rapor ve
 * engelleme tam olarak bağlantının KÖTÜ olduğu anda kullanılır; soket
 * düşükken engelleyemeyen oyuncu korumasızdır.
 *
 * Yollar LİTERAL yazılır: repo REST sözleşme nöbeti
 * (`src/services/__contract__`) ve `__tests__/sk-sosyal/sozlesme.test.ts`
 * çağrıları kaynaktan okuyup Server rota tablosuyla eşler.
 * Kimlik jetondan gelir (`apiClient`); gövdeye kimlik yazılmaz.
 */
import { apiClient } from '../../../services/apiClient';
import { sohbetleriCoz, type DmSohbeti } from './cekirdek';

export type Sonuc<T> = { ok: true; veri: T } | { ok: false; kod?: string; durum?: number };

/**
 * `apiClient` HTTP hatasını `{ error }` döner; taban adresi yokken (`API_URL`
 * tanımsız) `new URL()` FIRLATIR — o da "olmadı"dır (A-10 `guvenliGet` emsali).
 */
const sar = async <T>(istek: () => Promise<{ data?: T; error?: { status?: number; code?: string } }>): Promise<Sonuc<T | undefined>> => {
  try {
    const { data, error } = await istek();
    if (error) return { ok: false, kod: error.code, durum: error.status };
    return { ok: true, veri: data };
  } catch {
    return { ok: false };
  }
};

export const dmSohbetleriniGetir = async (): Promise<Sonuc<DmSohbeti[]>> => {
  const s = await sar(() => apiClient.get<unknown>('/chat/threads'));
  if (!s.ok) return s;
  const liste = sohbetleriCoz(s.veri);
  return liste ? { ok: true, veri: liste } : { ok: false };
};

export const okunduImle = async (peerId: string): Promise<Sonuc<unknown>> =>
  sar(() => apiClient.post<unknown>('/chat/read', { peerId }));

export const kullaniciyiEngelle = async (userId: string): Promise<Sonuc<unknown>> =>
  sar(() => apiClient.post<unknown>('/chat/blocks', { userId }));

export const mesajiRaporla = async (messageId: string, reason: string): Promise<Sonuc<unknown>> =>
  sar(() => apiClient.post<unknown>('/chat/reports', { messageId, reason }));
