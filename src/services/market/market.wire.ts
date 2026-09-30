/**
 * Server `/processing-queue` · `/active-intel` tel sözleşmesi — saf fonksiyonlar.
 *
 * Tek kaynak Server'dır (`src/features/leverage/**`), iOS aynı sözleşmeyi
 * konuşur (`OrderService.swift`, `PositionsService.swift`). Bu dosya RN'ye
 * bağımlı değildir; jest onu doğrudan sınar.
 *
 * YÖN SÖZLÜĞÜ (Server `sanitize-side.ts`):
 *   • Gövdede ham enum tercih edilir: REINFORCE = fiyat yükselirse kazanır
 *     (LONG), ATTACK = fiyat düşerse kazanır (SHORT).
 *   • Yanıttaki `side` alanı tarihsel nedenle TERS kelimeyi taşır ve donuktur
 *     (ATTACK → "LONG"). Doğru yön `direction` alanındadır. RN içinde
 *     `side` her zaman doğru yönü taşısın diye yanıt burada çevrilir.
 */

export type TradeDirection = 'LONG' | 'SHORT';

/** Kullanıcının niyeti → gövdedeki ham enum. */
export const DIRECTION_TO_WIRE = {
  LONG: 'REINFORCE',
  SHORT: 'ATTACK',
} as const;

/** Yanıttaki donuk `side` kelimesi → doğru yön (yalnız `direction` yoksa). */
const LEGACY_SIDE_TO_DIRECTION: Record<string, TradeDirection> = {
  LONG: 'SHORT',
  SHORT: 'LONG',
};

/**
 * Emri açan istemcinin `side` dağarcığı. `2` = "Long" REINFORCE demektir;
 * sunucu LIMIT emrinin hangi tarafta bekleyeceğine buna bakar. Yalnız emir
 * oluşturmada gönderilir.
 */
export const SIDE_SEMANTICS_HEADERS = { 'X-Side-Semantics': '2' } as const;

/**
 * TP/SL gövdesinin sürüm işareti. Sunucu bu başlık olmadan TP/SL yazmaz
 * (`TP_SL_CLIENT_OUTDATED`). Gövde TAM DEĞİŞTİRMEDİR: gönderilmeyen alan
 * sunucuda silinir.
 */
export const TP_SL_SEMANTICS_HEADERS = { 'X-TpSl-Semantics': '2' } as const;

export const appendUsdtPair = (symbol: string) => {
  if (!symbol) {
    return symbol;
  }
  const normalized = symbol.trim().toUpperCase();
  return normalized.endsWith('USDT') ? normalized : `${normalized}USDT`;
};

export type CreateOrderInput = {
  symbol: string;
  side: TradeDirection;
  type: 'MARKET' | 'LIMIT';
  mode: 'MARKET';
  marginUsd: string;
  price?: string;
};

export type CreateOrderBody = {
  symbol: string;
  side: 'REINFORCE' | 'ATTACK';
  type: 'MARKET' | 'LIMIT';
  mode: 'MARKET';
  baseEnergy: string;
  price?: string;
};

/**
 * `POST /processing-queue` gövdesi. Sunucu şeması `.strict()`: bilinmeyen
 * alan 400 üretir. Kaldıraç GÖNDERİLMEZ — sunucu onu takılı klavyeden türetir
 * (`deployment.service.ts` `resolveKeyboardMultiplier`). MARKET emrinde fiyat da
 * gönderilmez (sunucu reddeder).
 */
export const toCreateOrderBody = (order: CreateOrderInput): CreateOrderBody => {
  const body: CreateOrderBody = {
    symbol: appendUsdtPair(order.symbol),
    side: DIRECTION_TO_WIRE[order.side],
    type: order.type,
    mode: order.mode,
    baseEnergy: order.marginUsd,
  };
  if (order.type === 'LIMIT' && order.price) {
    body.price = order.price;
  }
  return body;
};

const cleanLevel = (v: string | null | undefined): string | null => {
  if (v == null) {
    return null;
  }
  const t = String(v).trim();
  return t === '' ? null : t;
};

/** `PUT /active-intel/:id` gövdesi — iki alan da her zaman yazılır. */
export const toTpSlBody = (order: {
  takeProfitPrice?: string | null;
  stopLossPrice?: string | null;
}) => ({
  takeProfitPrice: cleanLevel(order.takeProfitPrice),
  stopLossPrice: cleanLevel(order.stopLossPrice),
});

/** Yanıt satırı: `side` doğru yönü taşısın. */
export const fromWire = <T extends { side?: unknown; direction?: unknown }>(
  row: T,
): T => {
  if (!row || typeof row !== 'object') {
    return row;
  }
  const direction =
    row.direction === 'LONG' || row.direction === 'SHORT'
      ? row.direction
      : typeof row.side === 'string'
      ? LEGACY_SIDE_TO_DIRECTION[row.side]
      : undefined;
  return direction ? { ...row, side: direction } : row;
};

export const fromWireList = <T extends { side?: unknown; direction?: unknown }>(
  rows: T[] | undefined,
): T[] => (Array.isArray(rows) ? rows.map(fromWire) : []);

/** close-all `side` sorgusu — ham enum, sunucu sürümünden bağımsız. */
export const toCloseAllSide = (side?: TradeDirection) =>
  side ? DIRECTION_TO_WIRE[side] : undefined;
