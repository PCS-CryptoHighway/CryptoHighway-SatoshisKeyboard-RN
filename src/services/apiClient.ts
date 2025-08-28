// src/core/apiClient.ts

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type ApiError = {
  status?: number;
  message: string;
  details?: unknown;
  url?: string;
};

export type ApiClientOptions = {
  baseURL: string;
  getToken?: () => string | undefined | Promise<string | undefined>;
  defaultHeaders?: Record<string, string>;
  timeoutMs?: number; // default: 15000
};

export class ApiClient {
  private baseURL: string;
  private getToken?: ApiClientOptions['getToken'];
  private defaultHeaders: Record<string, string>;
  private timeoutMs: number;

  constructor(opts: ApiClientOptions) {
    this.baseURL = opts.baseURL.replace(/\/+$/, '');
    this.getToken = opts.getToken;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...(opts.defaultHeaders ?? {}),
    };
    this.timeoutMs = opts.timeoutMs ?? 15000;
  }

  async request<T>(
    path: string,
    method: HttpMethod,
    body?: unknown,
    options?: { headers?: Record<string, string> },
  ): Promise<T> {
    const url = path.startsWith('http') ? path : `${this.baseURL}${path}`;
    const token = this.getToken ? await this.getToken() : undefined;

    const isFormData =
      typeof FormData !== 'undefined' && body instanceof FormData;

    const headers: Record<string, string> = {
      ...this.defaultHeaders,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    };

    // FormData gönderirken Content-Type'ı fetch belirlesin
    if (isFormData) {
      delete headers['Content-Type'];
    }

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

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    let res: Response;
    try {
      res = await fetch(url, { ...init, signal: controller.signal });
    } catch (e: any) {
      const err: ApiError = { message: e?.message ?? 'Network error', url };
      throw err;
    } finally {
      clearTimeout(timer);
    }

    // Text'i önce al, mümkünse JSON'a çevir
    const text = await res.text();
    const data = text ? safeJsonParse(text) : null;

    if (!res.ok) {
      const err: ApiError = {
        status: res.status,
        message: (data && (data.message || data.error)) || `HTTP ${res.status}`,
        details: data,
        url,
      };
      throw err;
    }

    return data as T;
  }

  get<T>(path: string, opts?: { headers?: Record<string, string> }) {
    return this.request<T>(path, 'GET', undefined, opts);
  }
  post<T>(
    path: string,
    body?: unknown,
    opts?: { headers?: Record<string, string> },
  ) {
    return this.request<T>(path, 'POST', body, opts);
  }
  put<T>(
    path: string,
    body?: unknown,
    opts?: { headers?: Record<string, string> },
  ) {
    return this.request<T>(path, 'PUT', body, opts);
  }
  patch<T>(
    path: string,
    body?: unknown,
    opts?: { headers?: Record<string, string> },
  ) {
    return this.request<T>(path, 'PATCH', body, opts);
  }
  delete<T>(path: string, opts?: { headers?: Record<string, string> }) {
    return this.request<T>(path, 'DELETE', undefined, opts);
  }
}

function safeJsonParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
