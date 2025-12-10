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
  | 'UNKNOWN';

export type AppError = {
  code: AppErrorCode;
  /** i18n key (örn: "errors.auth.emailAlreadyInUse") */
  key: string;
  status?: number;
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
};

const FALLBACK = { code: 'UNKNOWN' as const, key: 'errors.auth.unknown' };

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
    FALLBACK;

  return {
    code: mapping.code,
    key: mapping.key,
    status,
    original: __DEV__ ? error : undefined,
  };
}
