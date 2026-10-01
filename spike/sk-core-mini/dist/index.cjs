"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  BEATS: () => BEATS,
  BEAT_MS: () => BEAT_MS,
  KEY_PER_KEYS: () => KEY_PER_KEYS,
  SK_CORE_SPIKE: () => SK_CORE_SPIKE,
  createClockStore: () => createClockStore,
  firstOf: () => firstOf,
  fmtAgo: () => fmtAgo,
  fmtAmount: () => fmtAmount,
  fmtClock: () => fmtClock,
  fmtCompact: () => fmtCompact,
  fmtDays: () => fmtDays,
  fmtDuration: () => fmtDuration,
  fmtInt: () => fmtInt,
  fmtKeys: () => fmtKeys,
  fmtNum: () => fmtNum,
  fmtOrdinal: () => fmtOrdinal,
  fmtPct: () => fmtPct,
  fmtPrice: () => fmtPrice,
  fmtSignedUsd: () => fmtSignedUsd,
  fmtUsd: () => fmtUsd,
  isPrice: () => isPrice,
  newYorkClock: () => newYorkClock,
  nextUsMarketChange: () => nextUsMarketChange,
  pick: () => pick,
  priceDigits: () => priceDigits,
  usMarketOpen: () => usMarketOpen
});
module.exports = __toCommonJS(index_exports);

// src/format.ts
var KEY_PER_KEYS = 1e8;
var MINUS = "\u2212";
var usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
function fmtUsd(n) {
  const s = usd.format(Math.abs(n));
  return n < 0 ? MINUS + s : s;
}
function fmtSignedUsd(n) {
  const s = usd.format(Math.abs(n));
  if (n > 0) return "+" + s;
  if (n < 0) return MINUS + s;
  return s;
}
function fmtNum(n, digits = 2) {
  const s = Math.abs(n).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
  return n < 0 ? MINUS + s : s;
}
function fmtInt(n) {
  const s = Math.round(Math.abs(n)).toLocaleString("en-US");
  return n < 0 ? MINUS + s : s;
}
function fmtPct(n, digits = 2) {
  const s = Math.abs(n).toFixed(digits) + "%";
  if (n > 0) return "+" + s;
  if (n < 0) return MINUS + s;
  return s;
}
function priceDigits(price) {
  const p = Math.abs(price);
  if (p >= 1e3) return 2;
  if (p >= 1) return 3;
  if (p >= 0.01) return 5;
  return 8;
}
function fmtPrice(price) {
  return fmtNum(price, priceDigits(price));
}
function fmtKeys(key, digits = 2) {
  return `${fmtNum(key / KEY_PER_KEYS, digits)} KEYS`;
}
function fmtClock(ms) {
  const total = Math.max(0, Math.ceil(ms / 1e3));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
function fmtAmount(n, maxDigits = 2) {
  const s = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: maxDigits });
  return n < 0 ? MINUS + s : s;
}
function fmtDuration(ms) {
  const total = Math.max(0, Math.ceil(ms / 1e3));
  const h = Math.floor(total / 3600);
  const m = Math.floor(total % 3600 / 60);
  const s = total % 60;
  const mmss = `${m.toString().padStart(h > 0 ? 2 : 1, "0")}:${s.toString().padStart(2, "0")}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}
function fmtDays(n) {
  return `${fmtInt(n)} ${n === 1 ? "day" : "days"}`;
}
function fmtCompact(n) {
  const a = Math.abs(n);
  const [div, suffix] = a >= 1e9 ? [1e9, "B"] : a >= 1e6 ? [1e6, "M"] : a >= 1e3 ? [1e3, "K"] : [1, ""];
  const v = a / div;
  const s = v.toLocaleString("en-US", { maximumFractionDigits: div === 1 ? 0 : v >= 100 ? 0 : v >= 10 ? 1 : 2 });
  return (n < 0 ? MINUS : "") + s + suffix;
}
function fmtAgo(ms) {
  const s = Math.max(0, Math.floor(ms / 1e3));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${(m % 60).toString().padStart(2, "0")}m`;
}
function fmtOrdinal(n) {
  const mod100 = n % 100;
  const suffix = mod100 >= 11 && mod100 <= 13 ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
  return `${fmtInt(n)}${suffix}`;
}

// src/usMarket.ts
var OPEN_MIN = 9 * 60 + 30;
var CLOSE_MIN = 16 * 60;
var HALF_HOUR = 30 * 6e4;
var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var newYork = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
function newYorkClock(ms) {
  const parts = newYork.formatToParts(new Date(ms));
  const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
  return { weekday: DAYS.indexOf(get("weekday")), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}
function usMarketOpen(ms) {
  const { weekday, minutes } = newYorkClock(ms);
  return weekday >= 1 && weekday <= 5 && minutes >= OPEN_MIN && minutes < CLOSE_MIN;
}
function nextUsMarketChange(ms) {
  const open = usMarketOpen(ms);
  let t = Math.floor(ms / HALF_HOUR) * HALF_HOUR + HALF_HOUR;
  for (let i = 0; i < 48 * 5; i++, t += HALF_HOUR) {
    if (usMarketOpen(t) !== open) return { opens: !open, at: t };
  }
  return { opens: !open, at: ms };
}

// src/store.ts
var import_vanilla = require("zustand/vanilla");
function createClockStore(kabuk = "classic") {
  return (0, import_vanilla.createStore)()((set) => ({
    offsetMs: 0,
    dunya: "markets",
    kabuk,
    setOffset: (serverMs, localMs) => set({ offsetMs: serverMs - localMs }),
    go: (dunya) => set({ dunya })
  }));
}

// src/types.ts
var BEATS = ["esik", "strike", "leaderboard", "cuzdan", "arcade"];
var BEAT_MS = { esik: 1200, strike: 900, leaderboard: 1500, cuzdan: 800, arcade: 2e3 };
function firstOf(xs) {
  return xs[0];
}
function pick(obj, key, fallback) {
  return obj[key] ?? fallback;
}
function isPrice(m) {
  return m.type === "market:price_update";
}

// src/index.ts
var SK_CORE_SPIKE = "0.0.0-spike.1";
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BEATS,
  BEAT_MS,
  KEY_PER_KEYS,
  SK_CORE_SPIKE,
  createClockStore,
  firstOf,
  fmtAgo,
  fmtAmount,
  fmtClock,
  fmtCompact,
  fmtDays,
  fmtDuration,
  fmtInt,
  fmtKeys,
  fmtNum,
  fmtOrdinal,
  fmtPct,
  fmtPrice,
  fmtSignedUsd,
  fmtUsd,
  isPrice,
  newYorkClock,
  nextUsMarketChange,
  pick,
  priceDigits,
  usMarketOpen
});
//# sourceMappingURL=index.cjs.map