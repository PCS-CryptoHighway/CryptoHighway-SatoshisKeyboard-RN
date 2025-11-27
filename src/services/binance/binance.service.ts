import { createUILogger } from '../../utils/logger';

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
  const response = await fetch(url);
  if (!response.ok) {
    logger.error('getKlines fetch failed', {
      symbol,
      interval,
      status: response.status,
    });
    throw new Error('Failed to fetch Binance klines');
  }

  const payload: (number | string)[][] = await response.json();
  logger.info('getKlines success', {
    symbol,
    interval,
    count: payload.length,
  });
  return payload.map(mapKlineArray);
}

export function subscribeToKline({
  symbol,
  interval,
  onMessage,
}: {
  symbol: string;
  interval: BinanceInterval;
  onMessage: (candle: BinanceCandle) => void;
}): () => void {
  const stream = `${symbol.toLowerCase()}@kline_${interval}`;
  const ws = new WebSocket(`${BINANCE_WS_URL}/${stream}`);

  ws.onmessage = event => {
    try {
      const data = JSON.parse(event.data);
      if (!data?.k) {
        return;
      }
      const candle = mapSocketPayload(data.k);
      onMessage(candle);
    } catch (error) {
      logger.warn('subscribeToKline parse error', error);
    }
  };

  ws.onerror = error => {
    logger.warn('Binance ws error', error);
  };

  return () => {
    logger.info('Closing Binance ws stream', { stream });
    ws.close();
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

const mapSocketPayload = (payload: any): BinanceCandle => ({
  openTime: Number(payload.t),
  closeTime: Number(payload.T),
  open: Number(payload.o),
  high: Number(payload.h),
  low: Number(payload.l),
  close: Number(payload.c),
  volume: Number(payload.v),
});
