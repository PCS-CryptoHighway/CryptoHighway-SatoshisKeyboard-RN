type LogMethod = (...args: any[]) => void;

interface UILogger {
  info: LogMethod;
  warn: LogMethod;
  error: LogMethod;
  debug: LogMethod;
}

const buildMethod =
  (scopeLabel: string, fn: LogMethod): LogMethod =>
  (...args: any[]) => {
    fn(scopeLabel, ...args);
  };

/**
 * Basit UI loglama helper'ı.
 * Kullanım: const logger = createUILogger('MarketScreen');
 * logger.info('Filter changed', { filter });
 */
export const createUILogger = (scope: string): UILogger => {
  const prefix = `[UI][${scope}]`;
  return {
    info: buildMethod(prefix, console.log),
    warn: buildMethod(prefix, console.warn),
    error: buildMethod(prefix, console.error),
    debug: buildMethod(prefix, console.debug ?? console.log),
  };
};
