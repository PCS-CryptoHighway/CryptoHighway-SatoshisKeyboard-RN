import { createUILogger } from '../../utils/logger';
import { formatSmartPrice } from '../../utils/formatter';

const BINANCE_API_URL = 'https://api.binance.com';
const BINANCE_WS_URL = 'wss://stream.binance.com:9443/ws';
const logger = createUILogger('Service:Binance');

export type BinanceInterval =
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

  try {
    const url = `${BINANCE_API_URL}/api/v3/klines?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Status: ${response.status}`);
    }

    const payload: (number | string)[][] = await response.json();
    return payload.map(mapKlineArray);
  } catch (error) {
    logger.error('getKlines error', { symbol, error });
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
