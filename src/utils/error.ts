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
  | 'REQUIRES_RECENT_LOGIN'
  | 'UNKNOWN';

export type AppError = {
  code: AppErrorCode;
  /** i18n key (örn: "errors.auth.emailAlreadyInUse") */
  key: string;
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

const FALLBACK = { code: 'UNKNOWN' as const, key: 'errors.auth.unknown' };

export function toAppError(error: any): AppError {
  const fbCode: string | undefined = error?.code;
  const mapping = (fbCode && FIREBASE_TO_APP[fbCode]) || FALLBACK;
  return {
    code: mapping.code,
    key: mapping.key,
    original: __DEV__ ? error : undefined,
  };
}
