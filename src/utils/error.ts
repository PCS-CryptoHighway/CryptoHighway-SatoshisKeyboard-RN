// authErrors.ts
export type AppErrorCode =
  | 'EMAIL_IN_USE'
  | 'INVALID_EMAIL'
  | 'WEAK_PASSWORD'
  | 'USER_DISABLED'
  | 'USER_NOT_FOUND'
  | 'WRONG_PASSWORD'
  | 'TOO_MANY_REQUESTS'
  | 'NETWORK'
  | 'OPERATION_NOT_ALLOWED'
  | 'EXPIRED_ACTION_CODE'
  | 'INVALID_CREDENTIAL'
  | 'EXPIRED_TOKEN'
  | 'REQUIRES_RECENT_LOGIN'
  // backend spesifik
  | 'UNKNOWN_ERROR'
  | 'ENTITY_NOT_FOUND'
  | 'ENTITY_ALREADY_EXISTS'
  | 'FOREIGN_KEY_CONSTRAINT_FAILED'
  | 'VALIDATION_ERROR'
  | 'INTERNAL_ERROR'
  | 'LIMIT_REACHED'
  | 'INSUFFICIENT_GOLD'
  | 'INSUFFICIENT_USD'
  | 'PASSIVE_NOT_OWNED'
  | 'UNKNOWN';

export type AppError = {
  code: AppErrorCode;
  /** i18n key (örn: "errors.auth.emailAlreadyInUse") */
  key: string;
  /** Original error message for display */
  message?: string;
  status?: number;
  /**
   * Sunucunun HAM `code`u (ör. TRANSACTION_ALREADY_CLAIMED). `code` alanı
   * `AppErrorCode`a eşlenirken ezilir; para yolu hükmünü (`hook/iap/teslimKarari`)
   * bu ham koddan verir ve release'de de gerekir — `original` yalnız __DEV__.
   */
  backendCode?: string;
  /**
   * Sunucu gövdesinin `details`ı (yalnız nesne). Server Blok 125 / KARAR 85: yalnız
   * "istemciye açık" işaretli hatada gelir; oyuncu cümlesi taşıyanda `{…bağlam, en, tr}`
   * düz. Tüketici önce `details.<seçili dil>`, yoksa kendi kataloğu (KARAR 85 d).
   */
  details?: Record<string, unknown>;
  /** Orijinal Firebase error (debug için) */
  original?: unknown;
};

const FIREBASE_TO_APP: Record<string, { code: AppErrorCode; key: string }> = {
  'auth/email-already-in-use': {
    code: 'EMAIL_IN_USE',
    key: 'errors.auth.emailAlreadyInUse',
  },
  'auth/invalid-email': {
    code: 'INVALID_EMAIL',
    key: 'errors.auth.invalidEmail',
  },
  'auth/weak-password': {
    code: 'WEAK_PASSWORD',
    key: 'errors.auth.weakPassword',
  },
  'auth/user-disabled': {
    code: 'USER_DISABLED',
    key: 'errors.auth.userDisabled',
  },
  'auth/user-not-found': {
    code: 'USER_NOT_FOUND',
    key: 'errors.auth.userNotFound',
  },
  'auth/wrong-password': {
    code: 'WRONG_PASSWORD',
    key: 'errors.auth.wrongPassword',
  },
  'auth/too-many-requests': {
    code: 'TOO_MANY_REQUESTS',
    key: 'errors.auth.tooManyRequests',
  },
  'auth/network-request-failed': {
    code: 'NETWORK',
    key: 'errors.auth.network',
  },
  'auth/operation-not-allowed': {
    code: 'OPERATION_NOT_ALLOWED',
    key: 'errors.auth.operationNotAllowed',
  },
  'auth/expired-action-code': {
    code: 'EXPIRED_ACTION_CODE',
    key: 'errors.auth.expiredActionCode',
  },
  'auth/invalid-credential': {
    code: 'INVALID_CREDENTIAL',
    key: 'errors.auth.invalidCredential',
  },
  'auth/requires-recent-login': {
    code: 'REQUIRES_RECENT_LOGIN',
    key: 'errors.auth.requiresRecentLogin',
  },
};

const BACKEND_TO_APP: Record<string, { code: AppErrorCode; key: string }> = {
  // X113: `apiClient` cevapsız istek kodu (adres yok · ağ · zaman aşımı).
  NETWORK: { code: 'NETWORK', key: 'errors.auth.network' },
  UNKNOWN_ERROR: { code: 'UNKNOWN_ERROR', key: 'errors.backend.unknown' },
  ENTITY_NOT_FOUND: {
    code: 'ENTITY_NOT_FOUND',
    key: 'errors.backend.entityNotFound',
  },
  ENTITY_ALREADY_EXISTS: {
    code: 'ENTITY_ALREADY_EXISTS',
    key: 'errors.backend.entityAlreadyExists',
  },
  FOREIGN_KEY_CONSTRAINT_FAILED: {
    code: 'FOREIGN_KEY_CONSTRAINT_FAILED',
    key: 'errors.backend.foreignKeyConstraintFailed',
  },
  VALIDATION_ERROR: {
    code: 'VALIDATION_ERROR',
    key: 'errors.backend.validation',
  },
  INTERNAL_ERROR: { code: 'INTERNAL_ERROR', key: 'errors.backend.internal' },
  EXPIRED_TOKEN: { code: 'EXPIRED_TOKEN', key: 'errors.backend.expiredToken' },
  LIMIT_REACHED: { code: 'LIMIT_REACHED', key: 'errors.backend.limitReached' },
  INSUFFICIENT_GOLD: {
    code: 'INSUFFICIENT_GOLD',
    key: 'errors.backend.insufficientFundsGold',
  },
  INSUFFICIENT_USD: {
    code: 'INSUFFICIENT_USD',
    key: 'errors.backend.insufficientFundsUsd',
  },
  // KARAR 67: rozet pasifi yalnız sahip olunan eşyadan (Server v3-badge).
  PASSIVE_NOT_OWNED: {
    code: 'PASSIVE_NOT_OWNED',
    key: 'errors.backend.passiveNotOwned',
  },
  // Marketplace specific errors
  INSUFFICIENT_ITEMS: {
    code: 'INSUFFICIENT_GOLD', // Map to gold for display purposes
    key: 'errors.backend.insufficientItems',
  },
  INSUFFICIENT_QUOTE_ITEMS: {
    code: 'INSUFFICIENT_GOLD',
    key: 'errors.backend.insufficientFundsGold',
  },
  INSUFFICIENT_AVAILABLE_QUOTE_ITEMS: {
    code: 'INSUFFICIENT_GOLD',
    key: 'errors.backend.insufficientFundsGold',
  },
  NOT_ENOUGH_SELL_ORDERS: {
    code: 'UNKNOWN',
    key: 'errors.backend.notEnoughOrders',
  },
};

const FALLBACK = { code: 'UNKNOWN' as const, key: 'errors.auth.unknown' };

/**
 * X113 — kodsuz, statüsüz bağlantı istisnası (fetch/URL'in kendi cümleleri). Her
 * TypeError DEĞİL: programlama hatası OFFLINE diye gizlenmez, yalnız bu cümleler.
 */
const BAGLANTI_CUMLELERI = /network request failed|network error|failed to fetch|request timed out|invalid url|aborted/i;
export function baglantiHatasiMi(error: any): boolean {
  if (!error || error.status !== undefined || error.code !== undefined) return false;
  return typeof error.message === 'string' && BAGLANTI_CUMLELERI.test(error.message);
}

export function toAppError(error: any): AppError {
  const fbCode: string | undefined = error?.code;
  const beCode: string | undefined = error?.code;
  const status =
    typeof error?.status === 'number' && Number.isFinite(error.status)
      ? error.status
      : undefined;
  const mapping =
    (fbCode && FIREBASE_TO_APP[fbCode]) ||
    (beCode && BACKEND_TO_APP[beCode]) ||
    (baglantiHatasiMi(error) ? BACKEND_TO_APP.NETWORK : undefined) ||
    FALLBACK;

  // Extract message from various possible locations
  const message =
    error?.message ||
    error?.response?.data?.message ||
    error?.data?.message ||
    undefined;

  const detaylar =
    error?.details && typeof error.details === 'object' && !Array.isArray(error.details)
      ? (error.details as Record<string, unknown>)
      : undefined;

  return {
    code: mapping.code,
    key: mapping.key,
    message,
    status,
    backendCode: typeof beCode === 'string' ? beCode : undefined,
    details: detaylar,
    original: __DEV__ ? error : undefined,
  };
}
