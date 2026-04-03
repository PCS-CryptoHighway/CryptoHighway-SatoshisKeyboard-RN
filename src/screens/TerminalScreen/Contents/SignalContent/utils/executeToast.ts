import { ExecuteSignalAction } from '../services/signal.types';

type ToastConfig = {
  titleKey: string;
  color: string;
  confetti: boolean;
};

const TOAST_MAP: Record<ExecuteSignalAction, ToastConfig> = {
  APPLIED_FIRST_TIME: {
    titleKey: 'signal.execute.appliedFirstTime',
    color: '#2DD4A8',
    confetti: true,
  },
  SCALED_WITH_NEW_BALANCE: {
    titleKey: 'signal.execute.scaledWithNewBalance',
    color: '#2DD4A8',
    confetti: false,
  },
  ROTATED_TO_NEW_SIGNAL: {
    titleKey: 'signal.execute.rotatedToNewSignal',
    color: '#00D9F5',
    confetti: false,
  },
  REOPENED_AFTER_MANUAL_CLOSE: {
    titleKey: 'signal.execute.reopenedAfterManualClose',
    color: '#2DD4A8',
    confetti: false,
  },
  SOLD_ALL: {
    titleKey: 'signal.execute.soldAll',
    color: '#F59E0B',
    confetti: false,
  },
  NOOP_ALREADY_APPLIED: {
    titleKey: 'signal.execute.noopAlreadyApplied',
    color: '#FFFFFF80',
    confetti: false,
  },
  NOOP_FOLLOWING: {
    titleKey: 'signal.execute.noopFollowing',
    color: '#FFFFFF80',
    confetti: false,
  },
};

export const getExecuteToastConfig = (
  action: ExecuteSignalAction,
): ToastConfig => {
  return (
    TOAST_MAP[action] ?? {
      titleKey: 'signal.execute.default',
      color: '#FFFFFF80',
      confetti: false,
    }
  );
};
