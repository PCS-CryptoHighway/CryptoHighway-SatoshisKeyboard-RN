import { createUILogger } from '../../utils/logger';
import { formatSmartPrice } from '../../utils/formatter';
import { BinanceTickerMetadata, mapTickerToMetadata } from './binance.types';

const BINANCE_API_URL = 'https://api.binance.com';
const BINANCE_WS_URL = 'wss://stream.binance.com:9443/ws';
const logger = createUILogger('Service:Binance');

export type BinanceInterval =
  | '1s'
  | '1m'
  | '3m'
  | '5m'
  | '15m'
  | '30m'
  | '1h'
  | '2h'
  | '4h'
  | '6h'
  | '8h'
  | '12h'
  | '1d'
  | '3d'
  | '1w';

export type BinanceCandle = {
  openTime: number;
  closeTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type BinanceMiniTicker = {
  eventTime: number;
  symbol: string;
  open: number;
  high: number;
  low: number;
  close: number;
  closeString: string;
  formattedPrice: string;
  volume: number;
  quoteVolume: number;
  changePercent: number;
};

type GetKlinesParams = {
  symbol: string;
  interval: BinanceInterval;
  limit?: number;
  endTime?: number;
};

export async function getKlines({
  symbol,
  interval,
  limit = 120,
  endTime,
}: GetKlinesParams): Promise<BinanceCandle[]> {
  const params = new URLSearchParams({
    symbol: symbol.toUpperCase(),
    interval,
    limit: String(limit),
  });
  if (endTime) {
    params.append('endTime', String(endTime));
  }

  const url = `${BINANCE_API_URL}/api/v3/klines?${params.toString()}`;

  try {
    logger.info('getKlines request', { url, symbol, interval, limit, endTime });

    const response = await fetch(url);

    if (!response.ok) {
      // Try to get error message from Binance
      let errorMsg = `Status: ${response.status}`;
      try {
        const errorBody = await response.json();
        errorMsg = `${response.status}: ${
          errorBody.msg || JSON.stringify(errorBody)
        }`;
      } catch {
        // Ignore parse error
      }
      throw new Error(errorMsg);
    }

    const payload: (number | string)[][] = await response.json();
    logger.info('getKlines success', { symbol, count: payload.length });
    return payload.map(mapKlineArray);
  } catch (error) {
    logger.error('getKlines error', {
      url,
      symbol,
      interval,
      limit,
      endTime,
      error,
    });
    throw error;
  }
}

type MiniTickerParams = {
  symbol: string;
  onMessage: (ticker: BinanceMiniTicker) => void;
  onError?: (error: Error) => void;
};

export function subscribeToMiniTicker({
  symbol,
  onMessage,
  onError,
}: MiniTickerParams): () => void {
  const streamName = `${symbol.toLowerCase()}@miniTicker`;
  let ws: WebSocket | null = null;
  let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  let isClosed = false;

  const connect = () => {
    if (isClosed) return;

    try {
      ws = new WebSocket(`${BINANCE_WS_URL}/${streamName}`);

      ws.onmessage = event => {
        try {
          const data = JSON.parse(event.data);
          if (!data || data.e !== '24hrMiniTicker') return;

          const priceNumber = Number(data.c);

          const ticker: BinanceMiniTicker = {
            eventTime: Number(data.E),
            symbol: data.s,
            open: Number(data.o),
            high: Number(data.h),
            low: Number(data.l),
            close: priceNumber,
            closeString: data.c,
            formattedPrice: formatSmartPrice(data.c),
            volume: Number(data.v),
            quoteVolume: Number(data.q),
            changePercent:
              data.P !== undefined
                ? Number(data.P)
                : ((Number(data.c) - Number(data.o)) / Number(data.o || 1)) *
                  100,
          };

          onMessage(ticker);
        } catch (error) {}
      };

      ws.onerror = (e: any) => {
        const msg = e?.message || 'WebSocket Error';
        onError?.(new Error(msg));
      };

      ws.onclose = () => {
        if (!isClosed) {
          reconnectTimeout = setTimeout(connect, 3000);
        }
      };
    } catch (err) {
      onError?.(err instanceof Error ? err : new Error('Connection failed'));
      reconnectTimeout = setTimeout(connect, 3000);
    }
  };

  connect();

  return () => {
    isClosed = true;
    if (reconnectTimeout) clearTimeout(reconnectTimeout);
    if (ws) {
      ws.close();
      ws = null;
    }
  };
}

const mapKlineArray = (row: (number | string)[]): BinanceCandle => ({
  openTime: Number(row[0]),
  open: Number(row[1]),
  high: Number(row[2]),
  low: Number(row[3]),
  close: Number(row[4]),
  volume: Number(row[5]),
  closeTime: Number(row[6]),
});

// Kline/Candlestick WebSocket stream for real-time chart updates
type KlineStreamParams = {
  symbol: string;
  interval: BinanceInterval;
  onMessage: (candle: BinanceCandle) => void;
  onError?: (error: Error) => void;
};

export function subscribeToKline({
  symbol,
  interval,
  onMessage,
  onError,
}: KlineStreamParams): () => void {
  const streamName = `${symbol.toLowerCase()}@kline_${interval}`;
  let ws: WebSocket | null = null;
  let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  let isClosed = false;

  const connect = () => {
    if (isClosed) return;

    try {
      ws = new WebSocket(`${BINANCE_WS_URL}/${streamName}`);

      ws.onmessage = event => {
        try {
          const data = JSON.parse(event.data);
          if (!data || data.e !== 'kline') return;

          const k = data.k;
          const candle: BinanceCandle = {
            openTime: Number(k.t),
            closeTime: Number(k.T),
            open: Number(k.o),
            high: Number(k.h),
            low: Number(k.l),
            close: Number(k.c),
            volume: Number(k.v),
          };

          onMessage(candle);
        } catch (error) {
          // Parse error, ignore
        }
      };

      ws.onerror = (e: any) => {
        const msg = e?.message || 'Kline WebSocket Error';
        onError?.(new Error(msg));
      };

      ws.onclose = () => {
        if (!isClosed) {
          reconnectTimeout = setTimeout(connect, 3000);
        }
      };
    } catch (err) {
      onError?.(
        err instanceof Error ? err : new Error('Kline connection failed'),
      );
      reconnectTimeout = setTimeout(connect, 3000);
    }
  };

  connect();

  return () => {
    isClosed = true;
    if (reconnectTimeout) clearTimeout(reconnectTimeout);
    if (ws) {
      ws.close();
      ws = null;
    }
  };
}

export async function getAllCoinsWithMetadata(
  page: number = 0,
  limit: number = 20,
): Promise<BinanceTickerMetadata[]> {
  try {
    const response = await fetch(`${BINANCE_API_URL}/api/v3/ticker/24hr`);
    if (!response.ok) throw new Error('Ticker fetch failed');

    const data = await response.json();

    const filtered = data
      .filter((item: any) => item.symbol.endsWith('USDT'))
      .sort(
        (a: any, b: any) =>
          parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume),
      );

    const start = page * limit;
    const paginatedData = filtered.slice(start, start + limit);

    return paginatedData.map(mapTickerToMetadata);
  } catch (error) {
    logger.error('getAllCoinsWithMetadata error', error);
    throw error;
  }
}

export async function searchCoinsWithMetadata(
  query: string,
): Promise<BinanceTickerMetadata[]> {
  try {
    if (!query) return [];

    const response = await fetch(`${BINANCE_API_URL}/api/v3/ticker/24hr`);
    if (!response.ok) throw new Error('Ticker search fetch failed');

    const data = await response.json();
    const searchTerm = query.toUpperCase();

    return data
      .filter(
        (item: any) =>
          item.symbol.endsWith('USDT') && item.symbol.includes(searchTerm),
      )
      .sort(
        (a: any, b: any) =>
          parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume),
      )
      .map(mapTickerToMetadata);
  } catch (error) {
    logger.error('searchCoinsWithMetadata error', { query, error });
    throw error;
  }
}

export async function checkConnection(): Promise<boolean> {
  try {
    const response = await fetch(`${BINANCE_API_URL}/api/v3/ping`);
    return response.ok;
  } catch (error) {
    return false;
  }
}
