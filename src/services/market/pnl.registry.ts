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
