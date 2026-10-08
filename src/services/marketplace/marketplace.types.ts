/**
 * Marketplace Types - Backend API response types mirrored
 */

// Enums
/** Server 2026-04 göçünden beri 'P1X' gönderir; 'USD' eski uçlar için. Karşılaştırma yalnız `yumusakParaMi`. */
export type TradeQuoteAsset = 'P1X' | 'USD' | 'ITEM';
export type MarketOrderSide = 'BUY' | 'SELL';
export type MarketOrderType = 'LIMIT' | 'MARKET';
export type MarketOrderStatus =
  | 'OPEN'
  | 'PARTIAL'
  | 'PARTIALLY_FILLED'
  | 'FILLED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface IMarketTrade {
  id: string;
  price: string;
  quantity: number;
  totalAmount: string;
  executedAt: string;
  baseItemName: string;
  baseItemImageUrl: string | null;
  quoteItemName: string | null;
  quoteItemImageUrl: string | null;
  role: 'buyer' | 'seller';
}

/**
 * TradePair - İşlem yapılabilir parite
 * Örnek: GOLD/USD, DIAMOND/GOLD
 */
export interface ITradePair {
  id: string;
  baseItemId: string;
  baseItemName: string;
  baseItemImageUrl: string | null;
  quoteAsset: TradeQuoteAsset;
  quoteItemId: string | null;
  quoteItemName: string | null;
  quoteItemImageUrl: string | null;
  status: string;
  minQuantity: number;
  lastPrice: string | null;
  volume24h: string;
  priceChange24h: string;
  high24h: string | null;
  low24h: string | null;
}

/**
 * OrderBook Entry - Emir defterindeki tek satır
 */
export interface IOrderBookEntry {
  price: string;
  quantity: number;
  orderCount: number;
}

/**
 * Market Snapshot - Bir paritenin anlık durumu
 */
export interface IMarketSnapshot {
  tradePairId: string;
  baseItemName: string;
  quoteAsset: TradeQuoteAsset;
  lastPrice: string | null;
  volume24h: string;
  priceChange24h: string;
  high24h: string | null;
  low24h: string | null;
  bestBid: string | null;
  bestAsk: string | null;
  bids: IOrderBookEntry[];
  asks: IOrderBookEntry[];
  availableForSale: number;
  availableForBuy: number;
}

/**
 * Market Order - Kullanıcının emri
 */
export interface IMarketOrder {
  id: string;
  userId: string;
  tradePairId: string;
  side: MarketOrderSide;
  type: MarketOrderType;
  status: MarketOrderStatus;
  price: string | null;
  quantity: number;
  filledQuantity: number;
  remainingQty: number;
  expiresAt: string | null;
  createdAt: string;
  filledAt: string | null;
  cancelledAt: string | null;
}

/**
 * Market Quote - İşlem öncesi fiyat tahmini
 */
export interface IMarketQuote {
  tradePairId: string;
  side: MarketOrderSide;
  quantity: number;
  estimatedPrice: string;
  estimatedTotal: string;
  availableQuantity: number;
  fills: Array<{
    price: string;
    quantity: number;
    total: string;
  }>;
}

// ===================== Request Payloads =====================

export interface CreateLimitOrderPayload {
  tradePairId: string;
  side: MarketOrderSide;
  type: 'LIMIT';
  price: string;
  quantity: number;
  expiresAt: string | 'never';
}

export interface MarketBuyPayload {
  tradePairId: string;
  quantity: number;
  maxPrice?: string;
}

export interface MarketSellPayload {
  tradePairId: string;
  quantity: number;
  minPrice?: string;
}

export interface GetMarketQuoteParams {
  tradePairId: string;
  side: MarketOrderSide;
  quantity: number;
}
