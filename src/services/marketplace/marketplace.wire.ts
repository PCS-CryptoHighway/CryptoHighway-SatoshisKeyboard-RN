/**
 * Server marketplace tel sözleşmesi — saf fonksiyonlar.
 *
 * Sunucuda ad değişti (Prisma `TechNetwork` = parite, `MarketDeployment` =
 * emir, `MarketExchange` = işlem): gövde ve sorguda `tradePairId` yerine
 * `techNetworkId`, emir yolu `/marketplace/orders` yerine
 * `/marketplace/deployments` (`market.deployment.route.ts`). Şemalar
 * `techNetworkId`'yi ZORUNLU ister; eski ad gövdede kalsa 400 döner.
 * RN ekranları `tradePairId` konuşmaya devam eder; çeviri burada.
 */

type WithPair = { tradePairId: string };

/** İstek gövdesi / sorgusu: `tradePairId` → `techNetworkId`. */
export const toWirePair = <T extends WithPair>(
  payload: T,
): Omit<T, 'tradePairId'> & { techNetworkId: string } => {
  const { tradePairId, ...rest } = payload;
  return { ...rest, techNetworkId: tradePairId };
};

/** Yanıt satırı: `techNetworkId` → `tradePairId` (ikisi de kalır). */
export const fromWirePair = <T>(row: T): T => {
  const r = row as unknown as Record<string, unknown>;
  if (!r || typeof r !== 'object' || r.tradePairId !== undefined) {
    return row;
  }
  return (r.techNetworkId !== undefined
    ? { ...r, tradePairId: r.techNetworkId }
    : r) as unknown as T;
};

export const fromWirePairList = <T>(rows: T[] | undefined): T[] =>
  Array.isArray(rows) ? rows.map(fromWirePair) : [];

/**
 * Liste sayfalaması: sunucu `{ data, cursor, limit }` döner
 * (`utils/cursor-helper.ts`); `meta` yoktur. Eski `meta` biçimi gelirse o da
 * okunur.
 */
export const toPageMeta = (response: { cursor?: string; meta?: unknown }) => {
  const meta = (response.meta ?? {}) as {
    nextCursor?: string | null;
    hasNextPage?: boolean;
  };
  const nextCursor = meta.nextCursor ?? response.cursor ?? null;
  return {
    nextCursor,
    hasNextPage: meta.hasNextPage ?? Boolean(nextCursor),
  };
};
