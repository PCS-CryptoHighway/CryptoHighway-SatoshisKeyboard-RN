// Type-level probes: features a TS 6.0-built .d.ts may carry, which the consumer's TS 5.8 must read.

export const BEATS = ['esik', 'strike', 'leaderboard', 'cuzdan', 'arcade'] as const
export type Beat = (typeof BEATS)[number]

export type RouteKey = `sk/${Beat}`

export type WsMessage =
  | { type: 'market:price_update'; symbol: string; price: number; ts: number }
  | { type: 'sessionReplaced'; code: 4000 }
  | { type: 'sk:wallet'; balance: number }

export const BEAT_MS = { esik: 1200, strike: 900, leaderboard: 1500, cuzdan: 800, arcade: 2000 } as const satisfies Record<Beat, number>

export function firstOf<const T extends readonly unknown[]>(xs: T): T[0] {
  return xs[0]
}

export function pick<T, K extends keyof T>(obj: T, key: K, fallback: NoInfer<T[K]>): T[K] {
  return obj[key] ?? fallback
}

export function isPrice(m: WsMessage): m is Extract<WsMessage, { type: 'market:price_update' }> {
  return m.type === 'market:price_update'
}
