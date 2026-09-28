/**
 * SK sözleşmesi — açılış (A-3 · plan B4).
 *
 *   GET /sk/bootstrap  → açık uç (girişten önce de): { time, globalFlags, ios, android? }
 *   GET /config/flags  → kimlikli: { data: { [key]: { enabled, payload? } } }
 *
 * Sunucu kaynağı: `Server/src/features/sk/sk.service.ts › bootstrap()` ve
 * `Server/src/features/configuration/feature-flag.route.ts`. İkisi de bugün
 * `sk` dalında; buradaki tipler onların birebir karşılığıdır.
 *
 * ⚠ OKUNAMADI ≠ KAPALI DEĞİL: iki uç da düşerse dönen şey `undefined`dır ve
 *   bayrak deposu onu "bilinmiyor" diye tutar. Bilinmeyen bayrak KAPALIDIR
 *   (iOS `RemoteConfigManager.isEnabled` ile aynı güvenli taraf).
 */
import { apiClient } from '../apiClient';

export type SkSurum = { minVersion: string; currentVersion: string };

export type SkBootstrap = {
  time: { iso: string; epochMs: number };
  /** `SK_` önekli bayrakların DÜNYA durumu (kullanıcı-bazlı değil). */
  globalFlags: Record<string, boolean>;
  ios: SkSurum | null;
  /**
   * Bugün sunucu bu alanı GÖNDERMİYOR (ANDROID-MIMARI-NOTU §4, S-A1 add-only
   * isteği). Gelene kadar `undefined`; sürüm kapısı onu "bilinmiyor" sayar.
   */
  android?: SkSurum | null;
};

/**
 * `apiClient.get` yalnız HTTP hatasını `{ error }` olarak döner; taban adresi
 * yokken (`API_URL` tanımsız — jest, ya da eksik `.env`) `new URL()` FIRLATIR.
 * A-0 + A-3 birleşince `App.test.tsx` tam bu yerden düştü (A-10, 2026-09-28).
 * Fırlayan istek de "okunamadı"dır: `undefined`, uydurma yok.
 */
const guvenliGet = async <T>(yol: string) => {
  try {
    return await apiClient.get<T>(yol);
  } catch (e) {
    return { data: undefined, error: { status: undefined, message: String(e) } } as {
      data: T | undefined;
      error: { status?: number; message: string };
    };
  }
};

export const getBootstrap = async (): Promise<SkBootstrap | undefined> => {
  // Açık uç: girişten ÖNCE jetonsuz gider (kullanıcı yok); sonra jeton
  // eklenirse sunucu yok sayar.
  const { data, error } = await guvenliGet<SkBootstrap>('/sk/bootstrap');
  if (error || !data || typeof data !== 'object') {
    // 404 = `SK_BOOTSTRAP_ENABLED` şemsiyesi kapalı; o da "bilinmiyor"dur.
    console.warn('[sk] bootstrap okunamadı', { status: error?.status });
    return undefined;
  }
  return data;
};

type FlagsYaniti = Record<string, { enabled: boolean; payload?: unknown }>;

/** Kullanıcı için değerlendirilmiş bayrak seti (rollout + allowUserIds). */
export const getUserFlags = async (): Promise<
  Record<string, boolean> | undefined
> => {
  const { data, error } = await guvenliGet<FlagsYaniti>('/config/flags');
  if (error || !data || typeof data !== 'object') {
    console.warn('[sk] /config/flags okunamadı', { status: error?.status });
    return undefined;
  }
  return Object.fromEntries(
    Object.entries(data).map(([k, v]) => [k, v?.enabled === true]),
  );
};

/** "1.2.10" < "1.10.0" gibi sayısal karşılaştırma (AppNavigator ile aynı kural). */
export const surumKarsilastir = (a: string, b: string): number => {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
};

/**
 * Bootstrap'ın Android sürüm kapısı. `true` = güncelleme şart, `false` =
 * geçer, `null` = bilinmiyor (alan yok ya da okunamadı).
 *
 * ⚠ BUGÜN BAĞLI DEĞİL: aynı satırı (`AppInfo`, `Platform.ANDROID`)
 *   `AppNavigator` `/app-info/ANDROID` üzerinden zaten okuyor ve
 *   `requiresUpdate`e yazıyor. Sunucu `android` alanını gönderdiğinde (S-A1)
 *   iki kapı tek kaynağa iner; o gün bu fonksiyon oraya bağlanır.
 */
export const androidGuncellemeGerekli = (
  b: SkBootstrap | undefined,
  mevcutSurum: string,
): boolean | null => {
  const min = b?.android?.minVersion;
  if (!min) return null;
  return surumKarsilastir(mevcutSurum, min) < 0;
};
