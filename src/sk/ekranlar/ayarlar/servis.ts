/**
 * A-15 · Ayarlar + istatistik REST katmanı (iOS `NotificationsPreferencesService`
 * · `ConsentService` · `StatisticsService` ikizi).
 *
 * Yollar Server `sk` @ 07838f36'dan ölçüldü (sözleşme testi
 * `__tests__/sozlesme.test.ts` hem `server-rotalar.json` anlık görüntüsüne hem
 * canlı Server kaynağına karşı koşar):
 *   GET|POST       /notifications/preferences        → `{ data: Tercih }`
 *   GET|POST|DELETE /notifications/consent/marketing → `{ data: RizaDurumu }`
 *   GET            /statistics/:userId/:title        → ÇIPLAK gövde (`res.json(result)`,
 *                  `data` sarmalı YOK — iOS `StatisticsResponse { data }` bekliyor;
 *                  bulgu DURUM'da). `apiClient` iki biçimi de açar.
 *
 * Yeni bir RN servisi değil, bu dilimin kendi dosyası: mevcut
 * `services/notification` (A-4/1.3) SIGNAL konusunu ve rıza ucunu taşımıyor ve
 * o dosya bu dilimin sahipliğinde değil.
 */
import i18next from 'i18next';
import { apiClient } from '../../../services/apiClient';
import { toAppError, type AppError } from '../../../utils/error';

/** Server `prisma` `enum NotificationTopic` (6). Ekranda beşi var; SIGNAL korunur. */
export const KONULAR = ['SYSTEM', 'MARKETPLACE', 'TRADE', 'MARKETING', 'SOCIAL', 'SIGNAL'] as const;
export type Konu = (typeof KONULAR)[number];

export type Tercih = {
  userId: string;
  pushEnabled: boolean;
  locale: string;
  timezone: string;
  allowedTopics: string[];
};

/** `timezone` okunamazsa gönderilmez (uydurma yok; Server zorunlu sayar → 400, ekran hatayı söyler). */
export type TercihYazimi = Omit<Tercih, 'userId' | 'timezone'> & { timezone?: string };

/** Server `marketing-consent.service.ts › ConsentState`. Metin sürümü SUNUCUDAN. */
export type RizaDurumu = {
  granted: boolean;
  grantedAt: string | null;
  revokedAt: string | null;
  textVersion: string | null;
  currentTextVersion: string;
  needsRenewal: boolean;
};

/** Server `CONSENT_SOURCES` içinden — iOS ayar ekranı `SETTINGS` yollar. */
export const RIZA_KAYNAGI = 'SETTINGS';

export type DonemSirasi = { periodStart: string; rank: number; score: string };
export type DonemEnIyi = { periodType: string; bestRanks: DonemSirasi[] };
export type TumZaman = { periodType: string; rank: number | null; score: string | null };
export type Muhur = { periodType: string; periodStart: string; rank: number; score: string; sealedAt: string | null };
export type Istatistik = {
  daily: DonemEnIyi;
  weekly: DonemEnIyi;
  monthly: DonemEnIyi;
  allTime: TumZaman;
  /** Yalnız LFA (F25.9); öteki başlıklarda alan yok. */
  sealed?: Muhur[];
};

const at = (error: unknown): never => {
  throw toAppError(error);
};

export const tercihleriOku = async (): Promise<Tercih> => {
  const { data, error } = await apiClient.get<Tercih>('/notifications/preferences');
  if (error || !data) return at(error ?? new Error('empty preferences'));
  return data;
};

export const tercihleriYaz = async (govde: TercihYazimi): Promise<Tercih> => {
  const { data, error } = await apiClient.post<Tercih>('/notifications/preferences', govde);
  if (error) return at(error);
  return data;
};

export const rizaOku = async (): Promise<RizaDurumu> => {
  const { data, error } = await apiClient.get<RizaDurumu>('/notifications/consent/marketing');
  if (error || !data) return at(error ?? new Error('empty consent'));
  return data;
};

export const rizaVer = async (): Promise<RizaDurumu> => {
  const { data, error } = await apiClient.post<RizaDurumu>('/notifications/consent/marketing', {
    source: RIZA_KAYNAGI,
  });
  if (error || !data) return at(error ?? new Error('empty consent'));
  return data;
};

export const rizaGeriAl = async (): Promise<RizaDurumu> => {
  const { data, error } = await apiClient.delete<RizaDurumu>('/notifications/consent/marketing');
  if (error || !data) return at(error ?? new Error('empty consent'));
  return data;
};

/** iOS `StatisticsViewModel.availableTitles` (LFA-only lansman: yalnız `lfa`). */
export const ISTATISTIK_BASLIKLARI = ['lfa'] as const;
/** iOS `displayName(for:)` — beşi de; liste açılınca ad hazır. */
export const BASLIK_ADLARI: Record<string, string> = {
  lfa: 'Laser Focus Again',
  mergefall: 'MergeFall',
  minerift: 'MineRift',
  fightarena: 'Fight Arena',
  market: 'Market',
};

export const istatistikOku = async (userId: string, baslik: string): Promise<Istatistik> => {
  const { data, error } = await apiClient.get<Istatistik>(`/statistics/${userId}/${baslik}`);
  if (error || !data) return at(error ?? new Error('empty statistics'));
  return data;
};

/** iOS `appError.localizedDescription` — RN kataloğundaki hata anahtarı, yoksa ham ileti. */
export const hataMetni = (e: unknown): string => {
  const h = e as Partial<AppError> | undefined;
  if (h?.key) return i18next.t(h.key, { defaultValue: h.message ?? h.key });
  return h?.message ?? String(e);
};
