export type PnlData = {
  pnl: number;
  positionId: string;
};

type Listener = (data: PnlData) => void;

const registry = new Map<string, Set<Listener>>();

export const emitPnlUpdate = (positionId: string, rawPnl: string | number) => {
  const listeners = registry.get(positionId);
  if (!listeners || listeners.size === 0) return;

  const pnlValue = typeof rawPnl === 'string' ? parseFloat(rawPnl) : rawPnl;

  if (!isNaN(pnlValue)) {
    listeners.forEach(listener => listener({ positionId, pnl: pnlValue }));
  }
};

export const subscribePnl = (positionId: string, listener: Listener) => {
  if (!registry.has(positionId)) {
    registry.set(positionId, new Set());
  }

  registry.get(positionId)!.add(listener);

  return () => {
    const set = registry.get(positionId);
    if (set) {
      set.delete(listener);
      if (set.size === 0) {
        registry.delete(positionId);
      }
    }
  };
};

export type EquityData = {
  balanceUsd: string;
  projectedUsd: string;
  unrealizedPnlUsd: string;
};

export const DEFAULT_EQUITY: EquityData = {
  balanceUsd: '0',
  projectedUsd: '0',
  unrealizedPnlUsd: '0',
};

type EquityListener = (data: EquityData) => void;
const equityListeners = new Set<EquityListener>();

let lastEquityData: EquityData | null = null;

export const emitEquityUpdate = (data: EquityData) => {
  lastEquityData = data;
  equityListeners.forEach(listener => listener(data));
};

export const resetEquity = () => {
  lastEquityData = DEFAULT_EQUITY;
  equityListeners.forEach(listener => listener(DEFAULT_EQUITY));
};

export const subscribeEquity = (listener: EquityListener) => {
  equityListeners.add(listener);
  listener(lastEquityData || DEFAULT_EQUITY);

  return () => {
    equityListeners.delete(listener);
  };
};
