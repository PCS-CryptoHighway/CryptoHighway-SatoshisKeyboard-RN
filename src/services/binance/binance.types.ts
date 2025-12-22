export type BinanceTickerMetadata = {
  symbol: string;
  lastPrice: string;
  priceChangePercent: string;
  quoteVolume: string;
  highPrice: string;
  lowPrice: string;
};

export const mapTickerToMetadata = (item: any): BinanceTickerMetadata => ({
  symbol: item.symbol,
  lastPrice: item.lastPrice,
  priceChangePercent: item.priceChangePercent,
  quoteVolume: item.quoteVolume,
  highPrice: item.highPrice,
  lowPrice: item.lowPrice,
});
