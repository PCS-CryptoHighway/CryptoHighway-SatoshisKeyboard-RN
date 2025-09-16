import { AppError } from '../utils/error';

// src/core/apiClient.ts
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
  timeoutMs?: number; // default: 15000
};

export type ApiResponse<T> = SuccessApiResponse<T> | ErrorApiResponse;

type SuccessApiResponse<T> = {
  data: T;
  error: undefined;
};

type ErrorApiResponse = {
  data: undefined;
  error: AppError;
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
  ): Promise<{ data?: T; error?: ApiError }> {
    const url = path.startsWith('http') ? path : `${this.baseURL}${path}`;
    const token = this.getToken ? await this.getToken() : undefined;

    const isFormData =
      typeof FormData !== 'undefined' && body instanceof FormData;

    const headers: Record<string, string> = {
      ...this.defaultHeaders,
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

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(url, { ...init, signal: controller.signal });
      clearTimeout(timer);

      const text = await res.text();
      const data = safeJsonParse(text);
      console.log('data -> ', data);

      if (!res.ok) {
        return {
          error: {
            ...data,
            status: res.status,
          },
        };
      }

      return { data: data as T };
    } catch (e: any) {
      clearTimeout(timer);
      return {
        error: { message: e?.message ?? 'Network error' },
      };
    }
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
