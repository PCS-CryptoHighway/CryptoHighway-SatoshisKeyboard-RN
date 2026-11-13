export type PnlData = {
  pnl: number;
  positionId: string;
  /** X165 · KARAR 153: fiyatın anı (ms, Server `asOf`); yoksa yaş bilinmez (K3: sayı aynen). */
  asOf?: number;
};

type Listener = (data: PnlData) => void;

const registry = new Map<string, Set<Listener>>();
/**
 * Pozisyon başına son canlı değer (X165 · K4/X159). Kart yayından SONRA kurulsa da (liste kaydırma, sekme)
 * canlıyı kaybetmez; REST yanıtı ondan yeniyse `canliSecim` REST'i seçer. Anahtar pozisyon kimliğidir (tekil):
 * başka hesabın satırına geçemez.
 */
const sonDeger = new Map<string, PnlData>();

export const emitPnlUpdate = (
  positionId: string,
  rawPnl: string | number,
  asOf?: number,
) => {
  const pnlValue = typeof rawPnl === 'string' ? parseFloat(rawPnl) : rawPnl;
  if (isNaN(pnlValue)) return;

  const data: PnlData =
    asOf === undefined ? { positionId, pnl: pnlValue } : { positionId, pnl: pnlValue, asOf };
  sonDeger.set(positionId, data);

  const listeners = registry.get(positionId);
  if (!listeners || listeners.size === 0) return;
  listeners.forEach(listener => listener(data));
};

/** Bu pozisyonun son canlı değeri (yoksa `undefined`). */
export const sonCanliPnl = (positionId: string): PnlData | undefined => sonDeger.get(positionId);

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
  /** X165 · KARAR 153: SK_1 gözcüsünün yayınında fiyatın anı (ms); CH_13 worker yayınında yok. */
  asOf?: number;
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
