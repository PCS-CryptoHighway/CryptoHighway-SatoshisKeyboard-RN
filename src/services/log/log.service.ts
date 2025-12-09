import { apiClient } from '../apiClient';
import { useAuthStore } from '../../store/authStore';
import { Platform } from 'react-native';
import * as RNLocalize from 'react-native-localize';
import pkg from '../../../package.json';

type ConsoleErrorPayload = {
  message: string;
  stack?: string;
  url?: string;
  userAgent?: string;
  appVersion?: string;
  locale?: string;
  meta?: Record<string, unknown>;
  userId?: string;
};

const serializeArg = (arg: unknown) => {
  try {
    if (arg instanceof Error) {
      return { message: arg.message, stack: arg.stack };
    }
    if (typeof arg === 'string') return arg;
    return JSON.parse(JSON.stringify(arg));
  } catch {
    return String(arg);
  }
};

export const sendConsoleErrorLog = async (...args: unknown[]) => {
  const userId = useAuthStore.getState().user?.uid;

  const first = args[0];
  const { message, stack } =
    first instanceof Error
      ? { message: first.message, stack: first.stack }
      : {
          message:
            typeof first === 'string'
              ? first
              : typeof first === 'object'
              ? JSON.stringify(first)
              : String(first ?? 'Console error'),
          stack: undefined,
        };

  const userAgent = `${Platform.OS} ${Platform.Version}`;
  const locale = RNLocalize.getLocales?.()?.[0]?.languageTag;
  const appVersion = pkg.version;

  const payload: ConsoleErrorPayload = {
    message: message || 'Console error',
    stack,
    userAgent,
    appVersion,
    locale,
    meta: {
      args: args.map(serializeArg),
      platform: {
        os: Platform.OS,
        version: Platform.Version,
      },
    },
    userId,
  };

  apiClient.post('/logs/error', payload).catch(() => {
    // swallow logging errors
  });
};
