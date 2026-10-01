import { StoreApi } from 'zustand/vanilla';

declare const KEY_PER_KEYS = 100000000;
declare function fmtUsd(n: number): string;
declare function fmtSignedUsd(n: number): string;
declare function fmtNum(n: number, digits?: number): string;
declare function fmtInt(n: number): string;
declare function fmtPct(n: number, digits?: number): string;
declare function priceDigits(price: number): number;
declare function fmtPrice(price: number): string;
declare function fmtKeys(key: number, digits?: number): string;
declare function fmtClock(ms: number): string;
declare function fmtAmount(n: number, maxDigits?: number): string;
declare function fmtDuration(ms: number): string;
declare function fmtDays(n: number): string;
declare function fmtCompact(n: number): string;
declare function fmtAgo(ms: number): string;
declare function fmtOrdinal(n: number): string;

declare function newYorkClock(ms: number): {
    weekday: number;
    minutes: number;
};
declare function usMarketOpen(ms: number): boolean;
declare function nextUsMarketChange(ms: number): {
    opens: boolean;
    at: number;
};

type SKDunya = 'markets' | 'terminal' | 'arcade' | 'forge' | 'signal';
type SKKabuk = 'classic' | 'sk';
interface ClockState {
    readonly offsetMs: number;
    readonly dunya: SKDunya;
    readonly kabuk: SKKabuk;
    setOffset: (serverMs: number, localMs: number) => void;
    go: (dunya: SKDunya) => void;
}
declare function createClockStore(kabuk?: SKKabuk): StoreApi<ClockState>;

declare const BEATS: readonly ["esik", "strike", "leaderboard", "cuzdan", "arcade"];
type Beat = (typeof BEATS)[number];
type RouteKey = `sk/${Beat}`;
type WsMessage = {
    type: 'market:price_update';
    symbol: string;
    price: number;
    ts: number;
} | {
    type: 'sessionReplaced';
    code: 4000;
} | {
    type: 'sk:wallet';
    balance: number;
};
declare const BEAT_MS: {
    readonly esik: 1200;
    readonly strike: 900;
    readonly leaderboard: 1500;
    readonly cuzdan: 800;
    readonly arcade: 2000;
};
declare function firstOf<const T extends readonly unknown[]>(xs: T): T[0];
declare function pick<T, K extends keyof T>(obj: T, key: K, fallback: NoInfer<T[K]>): T[K];
declare function isPrice(m: WsMessage): m is Extract<WsMessage, {
    type: 'market:price_update';
}>;

declare const SK_CORE_SPIKE = "0.0.0-spike.1";

export { BEATS, BEAT_MS, type Beat, type ClockState, KEY_PER_KEYS, type RouteKey, type SKDunya, type SKKabuk, SK_CORE_SPIKE, type WsMessage, createClockStore, firstOf, fmtAgo, fmtAmount, fmtClock, fmtCompact, fmtDays, fmtDuration, fmtInt, fmtKeys, fmtNum, fmtOrdinal, fmtPct, fmtPrice, fmtSignedUsd, fmtUsd, isPrice, newYorkClock, nextUsMarketChange, pick, priceDigits, usMarketOpen };
