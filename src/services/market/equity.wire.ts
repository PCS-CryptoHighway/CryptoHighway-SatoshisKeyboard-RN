/**
 * `equityUpdate` WS yükü → RN `EquityData`. Sunucu adları P1X'tir
 * (`equity.projected.ts` `EquityPayload`: `balanceP1x` · `pendingCraftP1x` · `projectedP1x`);
 * 1.3'ün `*Usd` adları okunuyordu ve alan yoktu → ekrana "undefined" gidiyordu.
 * Değerler P1X DEFTERİDİR (100 P1X = $1): gösterim `p1xMetni`/`p1xKisa` ile.
 * Okunamayan yük `null` (okunamadı ≠ 0).
 *
 * X165 · KARAR 153: SK_1 gözcüsü add-only `asOf` (fiyatın anı) ekler → K3 yaşı; yoksa sayı aynen.
 * `equityUpdate` kullanıcının TOPLAMIDIR: `rulesVersion`'a göre seçilmez, parça toplanmaz (KARAR 61 + 153 Ek).
 */
import type { EquityData } from './pnl.registry';
import { asOfMs } from './pnl.wire';

const dize = (v: unknown): string | undefined =>
  typeof v === 'string' || typeof v === 'number' ? String(v) : undefined;

export const equityFromWire = (yuk: unknown): EquityData | null => {
  if (!yuk || typeof yuk !== 'object') return null;
  const ham = yuk as Record<string, unknown>;
  const balanceUsd = dize(ham.balanceP1x ?? ham.balanceUsd);
  const projectedUsd = dize(ham.projectedP1x ?? ham.projectedUsd);
  const unrealizedPnlUsd = dize(ham.pendingCraftP1x ?? ham.unrealizedPnlUsd);
  if (balanceUsd === undefined || projectedUsd === undefined || unrealizedPnlUsd === undefined) return null;
  const asOf = asOfMs(ham.asOf);
  return asOf === undefined
    ? { balanceUsd, projectedUsd, unrealizedPnlUsd }
    : { balanceUsd, projectedUsd, unrealizedPnlUsd, asOf };
};
