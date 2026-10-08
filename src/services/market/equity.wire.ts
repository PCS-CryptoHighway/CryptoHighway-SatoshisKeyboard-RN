/**
 * `equityUpdate` WS yükü → RN `EquityData`. Sunucu adları P1X'tir
 * (`activeMission.worker.ts`: `balanceP1x` · `pendingCraftP1x` · `projectedP1x`);
 * 1.3'ün `*Usd` adları okunuyordu ve alan yoktu → ekrana "undefined" gidiyordu.
 * Değerler P1X DEFTERİDİR (100 P1X = $1): gösterim `p1xMetni`/`p1xKisa` ile.
 * Okunamayan yük `null` (okunamadı ≠ 0).
 */
import type { EquityData } from './pnl.registry';

type Ham = Record<string, unknown> | null | undefined;

const dize = (v: unknown): string | undefined =>
  typeof v === 'string' || typeof v === 'number' ? String(v) : undefined;

export const equityFromWire = (ham: Ham): EquityData | null => {
  if (!ham || typeof ham !== 'object') return null;
  const balanceUsd = dize(ham.balanceP1x ?? ham.balanceUsd);
  const projectedUsd = dize(ham.projectedP1x ?? ham.projectedUsd);
  const unrealizedPnlUsd = dize(ham.pendingCraftP1x ?? ham.unrealizedPnlUsd);
  if (balanceUsd === undefined || projectedUsd === undefined || unrealizedPnlUsd === undefined) return null;
  return { balanceUsd, projectedUsd, unrealizedPnlUsd };
};
