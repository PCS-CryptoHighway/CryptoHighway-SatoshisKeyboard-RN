/**
 * Klavye yuvası uçları (Blok 279 · T6; iOS ikizi Blok 269 `SKKlavyeKusanmaAgi`).
 * Server `features/sk-klavye/kusanma.route.ts` (S2-b'), `SK_TERMINAL_KLAVYE_ENABLED` arkasında:
 *
 *   POST /sk/keyboard/equip     body { keyboardId }  → 200 yeni hâl
 *                               404 kodsuz (bayrak kapalı) · 404 KEYBOARD_NOT_FOUND · 400 MASTER_NOT_EQUIPPABLE
 *                               409 LEGEND_LOST · TRIAL_ENDED · EQUIP_BUSY
 *   GET  /sk/keyboard/equipped  → { equipped, keyboards[], openPositionId }; 404 = bayrak kapalı
 *                               (terminal varsayılan yuvada: Standard +0)
 *
 * Kuşanma sunucunundur: burada yalnız istek ve cevabın çevirisi var (saf kural `sk/deneme/kusanma.ts`).
 * Yollar `apiClient.<m>('/sabit')` biçiminde: REST sözleşme nöbeti (`src/services/__contract__`) okur.
 */
import { apiClient } from '../apiClient';
import { cevapCoz, type KusanmaCevabi, type KusanmaGovdesi } from '../../sk/deneme/kusanma';

/** Tek istek. Fırlayan istek (taban adresi yok, ağ) = ulaşılamadı. */
export const klavyeKusanGonder = async (govde: KusanmaGovdesi, dil: string): Promise<KusanmaCevabi> => {
  try {
    return cevapCoz(await apiClient.post('/sk/keyboard/equip', govde), dil);
  } catch {
    return { tur: 'ulasilamadi' };
  }
};

/** Bitiş sinemasının SK·AI satırı için Standard'ın sunucudaki artısı; okunamadıysa null (satır çizilmez). */
export type StandardArtisi = { tur: 'arti'; arti: number } | { tur: 'okunamadi' };

const nesne = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * `keyboards[]` içinde kalıcı (deneme olmayan) Standard'ların en yüksek artısı; Standard yoksa +0
 * (varsayılan yuva). 404 → +0 (bayrak kapalı, Server başlığı). Bozuk gövde ya da ağ → okunamadı.
 */
export const standardArtisiOku = async (): Promise<StandardArtisi> => {
  let y: { data?: unknown; error?: { status?: number } };
  try {
    y = await apiClient.get('/sk/keyboard/equipped');
  } catch {
    return { tur: 'okunamadi' };
  }
  if (y.error) return y.error.status === 404 ? { tur: 'arti', arti: 0 } : { tur: 'okunamadi' };
  if (!nesne(y.data) || !Array.isArray(y.data.keyboards)) return { tur: 'okunamadi' };
  let arti = 0;
  for (const k of y.data.keyboards) {
    if (!nesne(k) || typeof k.tier !== 'string' || typeof k.plus !== 'number') return { tur: 'okunamadi' };
    if (k.tier === 'standard' && k.trialEndsAt == null) arti = Math.max(arti, k.plus);
  }
  return { tur: 'arti', arti };
};
