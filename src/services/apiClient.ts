import { API_URL } from '@env';
import { useAuthStore } from '../store/authStore';
import { getIdToken } from '@react-native-firebase/auth';
import i18n from 'i18next';
import { skT } from '../sk/kabuk/dil';
import { baglantiHatasiMi } from '../utils/error';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type ApiError = {
  status?: number;
  message: string;
  details?: unknown;
  code?: string;
};

export type ApiClientOptions = {
  baseURL: string;
  getToken?: () => string | undefined | Promise<string | undefined>;
  defaultHeaders?: Record<string, string>;
  timeoutMs?: number; // default: 30000
};

export type UrlParams = {
  cursor?: string;
  limit?: number;
  query?: string | string[]; // <--- önemli
  search?: string;
  sort?: string; // <--- önemli
  page?: number;
  size?: number;
  side?: string;
  /** `GET /sk/boards` kulvar kimliği (SK BOARDS, Blok 110). */
  lane?: string;
  /** `GET /app-disclaimer` istemci platformu (Server `istemciPlatformu`; RN Blok 473). */
  platform?: 'ios' | 'android' | 'web';
  /** `GET /market/klines` · `/market/mark-klines` sembol · aralık · başlangıç ms (RN X41, iOS `SKPiyasaServisi.klines`). */
  symbol?: string;
  interval?: string;
  startTime?: number;
};

export type ListParams = {
  cursor?: string;
  limit?: number;
};

// ---- NEW: ortak options tipi
type RequestOptions = {
  headers?: Record<string, string>;
  params?: UrlParams;
};

type Ok<T> = {
  data: T;
  limit?: number;
  cursor?: string;
  meta?: unknown;
  count?: number; // <-- New field
  error: undefined;
};
type Err = {
  data: undefined;
  limit?: undefined;
  cursor?: undefined;
  count?: undefined;
  error: ApiError;
};

// ... inside request method ...

export class ApiClient {
  private baseURL: string;
  private getToken?: ApiClientOptions['getToken'];
  private defaultHeaders: Record<string, string>;
  private timeoutMs: number;

  constructor(opts: ApiClientOptions) {
    this.baseURL = normalizeBaseURL(opts.baseURL);
    this.getToken = opts.getToken;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...(opts.defaultHeaders ?? {}),
    };
    this.timeoutMs = opts.timeoutMs ?? 30000;
  }

  // ------ OVERLOADS ------
  async request<T>(
    path: string,
    method: HttpMethod,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<Ok<T> | Err>;

  // ------ IMPLEMENTATION ------
  // eslint-disable-next-line no-dupe-class-members
  async request<T>(
    path: string,
    method: HttpMethod,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<Ok<T> | Err> {
    const basePlusPath = path.startsWith('http')
      ? path
      : `${this.baseURL}${path.startsWith('/') ? '' : '/'}${path}`;
    // X113: adres boş ya da geçersizse istek hiç gitmez → OFFLINE (iOS `APIConfig.adres`
    // nil = OFFLINE). Eskiden `new URL` fırlatıyor, ekranda «Invalid URL: …» kalıyordu.
    let urlObj: URL;
    try {
      urlObj = new URL(basePlusPath);
    } catch (e: any) {
      console.warn('[ApiClient] No API address', { method, path, message: e?.message });
      return { data: undefined, error: baglantiYok() };
    }

    if (options?.params) {
      appendParams(urlObj.searchParams, options.params);
    }
    const url = urlObj.toString();

    // X113b: jeton da ağdan gelir (Firebase yenileme). Ağ/jeton bağlantı hatası →
    // OFFLINE; programlama hatası (eksik yöntem vb.) gizlenmez, fırlar.
    let token: string | undefined;
    try {
      token = this.getToken ? await this.getToken() : undefined;
    } catch (e: any) {
      if (!jetonBaglantiHatasiMi(e)) throw e;
      console.warn('[ApiClient] Token unreachable', { method, path, code: e?.code });
      return { data: undefined, error: baglantiYok() };
    }
    const isFormData =
      typeof FormData !== 'undefined' && body instanceof FormData;

    // UYGULAMA dili (cihaz dili değil) — iOS ile aynı; Server
    // `middleware/resolveLocale.ts` bunu `req.locale`'e çevirir (tr → tr,
    // gerisi en). i18n henüz açılmadıysa başlık gönderilmez.
    const appLanguage = i18n.language;
    const headers: Record<string, string> = {
      ...this.defaultHeaders,
      ...(appLanguage ? { 'Accept-Language': appLanguage } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    };
    if (isFormData) delete headers['Content-Type'];

    const init: RequestInit = {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
          ? (body as any)
          : JSON.stringify(body),
    };

    try {
      const res = await this.fetchWithRetry(url, init);
      // 204: veri yok -> data: undefined döndür (Ok yerine pratikte "boş başarı")
      if (res.status === 204) {
        return { data: undefined as unknown as T, error: undefined };
      }
      const text = await res.text();
      const payload = safeJsonParse(text);
      if (!res.ok) {
        const error: ApiError =
          payload && typeof payload === 'object'
            ? { ...(payload as any), status: res.status }
            : {
                message: res.statusText || 'Request failed',
                status: res.status,
              };

        const errorCode = (payload as any)?.code ?? error.code;
        const isUnknown = errorCode === 'UNKNOWN_ERROR';

        // 5xx veya status bilinmiyorsa: kritik hata → console.error (backend’e gider)
        // 4xx: beklenen validasyon/iş kuralı hataları → console.warn
        if (isUnknown || !error.status || error.status >= 500) {
          console.error('[ApiClient] Request failed (server)', {
            method,
            url,
            status: res.status,
            bodyPreview:
              typeof body === 'string' ? body.slice(0, 512) : undefined,
            payload,
          });
        } else if (error.status >= 400 && error.status < 500) {
          console.warn('[ApiClient] Request failed (client)', {
            method,
            url,
            status: res.status,
            payload,
          });
        }
        return { data: undefined, error };
      }

      // Başarı: { data, limit?, cursor? } bekliyoruz
      if (
        payload &&
        typeof payload === 'object' &&
        'data' in (payload as any)
      ) {
        const obj = payload as any;
        const limitVal =
          typeof obj.limit === 'number' && Number.isFinite(obj.limit)
            ? obj.limit
            : undefined;
        const cursorVal =
          typeof obj.cursor === 'string' && obj.cursor.length > 0
            ? obj.cursor
            : undefined;
        const countVal =
          typeof obj.count === 'number' && Number.isFinite(obj.count) // <-- New field
            ? obj.count
            : undefined;

        return {
          data: obj.data as T,
          ...(limitVal !== undefined ? { limit: limitVal } : {}),
          ...(cursorVal !== undefined ? { cursor: cursorVal } : {}),
          ...('meta' in obj ? { meta: obj.meta } : {}),
          ...(countVal !== undefined ? { count: countVal } : {}),
          error: undefined,
        };
      }

      // Backend data sarmalamadıysa: payload'ı direkt data olarak döndür
      return { data: payload as T, error: undefined };
    } catch (e: any) {
      const isAbort = e?.name === 'AbortError';
      // Timeout / network / bilinmeyen: teknik ayrıntı yalnız loga (console.error).
      console.error('[ApiClient] Request exception', {
        method,
        url,
        message: isAbort ? 'Request timed out' : e?.message ?? 'Network error',
      });

      // X113: cevapsız istek oyuncuya OFFLINE der, teknik metin basılmaz.
      return {
        data: undefined,
        error: baglantiYok(),
      };
    }
  }

  private async fetchWithRetry(url: string, init: RequestInit): Promise<Response> {
    try {
      return await this.fetchWithTimeout(url, init);
    } catch (error: any) {
      const isAbort = error?.name === 'AbortError';
      const isNetworkError =
        typeof error?.message === 'string' &&
        error.message.toLowerCase().includes('network request failed');

      if (!isAbort && !isNetworkError) {
        throw error;
      }

      // Mobilde DNS/TLS gecikmelerinde ilk deneme timeout olabilir.
      // Kisa bekleme sonrasi 1 kez daha dene.
      await new Promise<void>(resolve => {
        setTimeout(() => resolve(), 350);
      });
      return this.fetchWithTimeout(url, init);
    }
  }

  private async fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  // ---- helpers artık RequestOptions kullanıyor
  get<T>(path: string, opts?: RequestOptions) {
    return this.request<T>(path, 'GET', undefined, opts);
  }
  post<T>(path: string, body?: unknown, opts?: RequestOptions) {
    return this.request<T>(path, 'POST', body, opts);
  }
  put<T>(path: string, body?: unknown, opts?: RequestOptions) {
    return this.request<T>(path, 'PUT', body, opts);
  }
  patch<T>(path: string, body?: unknown, opts?: RequestOptions) {
    return this.request<T>(path, 'PATCH', body, opts);
  }
  delete<T>(path: string, opts?: RequestOptions) {
    return this.request<T>(path, 'DELETE', undefined, opts);
  }
}

// ---- NEW: params ekleme yardımcıları
function appendParams(sp: URLSearchParams, params: RequestOptions['params']) {
  for (const [k, v] of Object.entries(params ?? {})) {
    if (v == null) continue;
    if (Array.isArray(v)) {
      for (const item of v) {
        if (item == null) continue;
        sp.append(k, serializeParamValue(item));
      }
    } else {
      sp.append(k, serializeParamValue(v)); // overwrite yok
    }
  }
}

function serializeParamValue(v: string | number | boolean | Date) {
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

function safeJsonParse(text: string) {
  try {
    if (!text || !text.trim()) return undefined;
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * X113 — sunucuya ulaşılamadı (adres yok · ağ · zaman aşımı). `code: 'NETWORK'`
 * (`toAppError` eşler); `message` mevcut onaylı OFFLINE cümlesi (`sk.m3.durum.offline`),
 * böylece mesajı basan her okuma yolu teknik metin yerine OFFLINE der.
 */
export const BAGLANTI_YOK_KODU = 'NETWORK';
function baglantiYok(): ApiError {
  return { code: BAGLANTI_YOK_KODU, message: skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED') };
}

/**
 * X113b — Firebase jetonu ağ yüzünden alınamadı: `auth/network-request-failed`
 * (yenileme sunucusuna ulaşılamadı) ya da kodsuz bağlantı cümlesi. Başka Firebase
 * kodu (oturum düştü vb.) ve programlama hatası bağlantı DEĞİL.
 */
export function jetonBaglantiHatasiMi(e: any): boolean {
  return e?.code === 'auth/network-request-failed' || baglantiHatasiMi(e);
}

function normalizeBaseURL(baseURL: string): string {
  return String(baseURL ?? '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/\/+$/, '');
}

export const apiClient = new ApiClient({
  baseURL: API_URL,
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

export type Sort = { field: string; order: 'asc' | 'desc' };
export type Query = { field: string; value: string };

// --- helpers ---
export function toQueryParam(qs?: Query[]): string | string[] | undefined {
  const items =
    (qs ?? [])
      .filter(q => q.field?.trim() && q.value?.toString().trim())
      .map(q => `${q.field}==${q.value}`) || [];

  if (items.length === 0) return undefined;
  if (items.length === 1) return items[0];
  return items;
}

export function toSortParam(ss?: Sort[]): string | undefined {
  const s =
    (ss ?? [])
      .filter(x => x.field?.trim() && (x.order === 'asc' || x.order === 'desc'))
      .map(x => `${x.field}:${x.order}`)
      .join(',') || '';
  return s ? s : undefined;
}

export interface Params {
  cursor?: string;
  limit?: number;
  page?: number;
  size?: number;
  search?: string;
  sort?: Sort[];
  query?: Query[];
}
