import { ExecuteSignalAction } from '../services/signal.types';
import type { RenkFn } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

type ToastConfig = {
  titleKey: string;
  color: string;
  confetti: boolean;
};

const toastMap = (r: RenkFn): Record<ExecuteSignalAction, ToastConfig> => ({
  APPLIED_FIRST_TIME: {
    titleKey: 'signal.execute.appliedFirstTime',
    color: r('kazanc', K.h2DD4A8),
    confetti: true,
  },
  SCALED_WITH_NEW_BALANCE: {
    titleKey: 'signal.execute.scaledWithNewBalance',
    color: r('kazanc', K.h2DD4A8),
    confetti: false,
  },
  ROTATED_TO_NEW_SIGNAL: {
    titleKey: 'signal.execute.rotatedToNewSignal',
    color: r('vurgu', K.h00D9F5),
    confetti: false,
  },
  REOPENED_AFTER_MANUAL_CLOSE: {
    titleKey: 'signal.execute.reopenedAfterManualClose',
    color: r('kazanc', K.h2DD4A8),
    confetti: false,
  },
  SOLD_ALL: {
    titleKey: 'signal.execute.soldAll',
    color: r('amber', K.lfaAmber),
    confetti: false,
  },
  NOOP_ALREADY_APPLIED: {
    titleKey: 'signal.execute.noopAlreadyApplied',
    color: r('soluk', K.hFFFFFF80),
    confetti: false,
  },
  NOOP_FOLLOWING: {
    titleKey: 'signal.execute.noopFollowing',
    color: r('soluk', K.hFFFFFF80),
    confetti: false,
  },
});

export const getExecuteToastConfig = (
  action: ExecuteSignalAction,
  r: RenkFn,
): ToastConfig => {
  return (
    toastMap(r)[action] ?? {
      titleKey: 'signal.execute.default',
      color: r('soluk', K.hFFFFFF80),
      confetti: false,
    }
  );
};
