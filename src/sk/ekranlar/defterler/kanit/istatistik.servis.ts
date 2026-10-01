/**
 * MÜHÜR OKUMASI — PERIOD SEAL rafının kaynağı (A-17; iOS `StatisticsViewModel`
 * + `StatisticsService.getStatistics`).
 *
 *   GET /statistics/:userId/lfa   (Server `statistics.route.ts:32`)
 *
 * Cevap `{ daily, weekly, monthly, allTime, sealed }` — `sealed` kapanan
 * dönemlerin MÜHÜRLERİ (yalnız LFA, yeniden eskiye, en çok 12). Sıra ve mühür
 * anı SUNUCUDAN: `sealedAt` dağıtım defterinin `processedAt`ı; `null` ⇒ dönem
 * kapandı ama mühürlenmedi. İstemci tarih basamaz.
 *
 * ⚠ ÖLÇÜM (2026-10-01): Server `statistics.controller.ts` `res.json(result)`
 *   ile ZARFSIZ döner; iOS `StatisticsResponse { data }` bekler. RN
 *   `apiClient` iki biçimi de açar (`data` varsa onu, yoksa gövdeyi) —
 *   burada okunan şey sunucunun bugünkü gövdesidir.
 *
 * iOS her `onAppear`da yeniden okur (60 sn kapısı YOK) — burada da öyle.
 */
import { apiClient } from '../../../../services/apiClient';
import { useAuthStore } from '../../../../store/authStore';
import { defterDeposu } from '../ortak/depo';
import { diziMi, hataCumlesi, nesneMi, oku, type Okuma } from '../ortak/okuma';
import type { MuhurSatiri } from './kanitKozmetikleri';

export type IstatistikTel = {
  daily: Record<string, unknown>;
  weekly: Record<string, unknown>;
  monthly: Record<string, unknown>;
  allTime: Record<string, unknown>;
  sealed?: MuhurSatiri[] | null;
};

/** iOS `SealedRankEntry: Codable` — `periodType` · `periodStart` · `rank` · `score` zorunlu, `sealedAt` isteğe bağlı. */
export const muhurSatiriMi = (v: unknown): v is MuhurSatiri =>
  nesneMi(v) &&
  typeof v.periodType === 'string' &&
  typeof v.periodStart === 'string' &&
  typeof v.rank === 'number' &&
  typeof v.score === 'string' &&
  (v.sealedAt === undefined || v.sealedAt === null || typeof v.sealedAt === 'string');

/** iOS `UserLeaderboardStatistics: Codable` — dört dönem zorunlu, `sealed` isteğe bağlı. */
export const istatistikTelMi = (v: unknown): v is IstatistikTel =>
  nesneMi(v) &&
  nesneMi(v.daily) &&
  nesneMi(v.weekly) &&
  nesneMi(v.monthly) &&
  nesneMi(v.allTime) &&
  (v.sealed === undefined || v.sealed === null || (diziMi(v.sealed) && v.sealed.every(muhurSatiriMi)));

/** `sealed` yoksa (eski sunucu gövdesi) `null` — "mühür yok" DEĞİL, "bilinmiyor". */
export type IstatistikOkumasi = { uid: string; sealed: MuhurSatiri[] | null };

/**
 * iOS `StatisticsViewModel.availableTitles` lansmanda yalnız `lfa`. Yolda LİTERAL
 * yazılır (sözleşme nöbeti `/statistics/{}/lfa`yı görsün); bu ad yalnız belge.
 */
export const ISTATISTIK_BASLIGI = 'lfa';

export const istatistikOku = async (): Promise<Okuma<IstatistikOkumasi>> => {
  const uid = useAuthStore.getState().user?.uid;
  if (!uid) return { hata: hataCumlesi({ message: 'User not logged in' }) };
  const o = await oku(apiClient.get<IstatistikTel>(`/statistics/${uid}/lfa`), istatistikTelMi);
  if (o.hata !== undefined) return o;
  const sealed = o.veri.sealed
    ? o.veri.sealed.map(s => ({ ...s, sealedAt: typeof s.sealedAt === 'string' ? s.sealedAt : null }))
    : null;
  return { veri: { uid, sealed } };
};

export const useIstatistikDeposu = defterDeposu(istatistikOku);

/** Ekranın okuduğu: yalnız ŞİMDİKİ hesabın mühürleri; bilinmiyorsa `undefined`. */
export const useIstatistik = (): IstatistikOkumasi | undefined => {
  const uid = useAuthStore(s => s.user?.uid);
  const veri = useIstatistikDeposu(s => s.veri);
  return veri && veri.uid === uid ? veri : undefined;
};
