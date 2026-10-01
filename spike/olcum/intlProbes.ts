// A-5 spike — Intl probes. The same file runs in Node (V8 + full ICU, writes golden.json) and in Hermes on
// Android (compares against golden.json). Erasable TypeScript only, so Node can strip the types.
import i18next from 'i18next'
import {
  fmtUsd,
  fmtSignedUsd,
  fmtNum,
  fmtInt,
  fmtPct,
  fmtPrice,
  fmtKeys,
  fmtAmount,
  fmtCompact,
  fmtDuration,
  fmtDays,
  fmtAgo,
  fmtOrdinal,
  newYorkClock,
  usMarketOpen,
  nextUsMarketChange,
} from '@ch/sk-core'

export type Grup = 'sk-core' | 'web-ekran' | 'intl' | 'i18next'
export type Probe = { id: string; grup: Grup; run: () => string }

const J = (v: unknown): string => JSON.stringify(v)
const has = (name: string): string => String(typeof (Intl as unknown as Record<string, unknown>)[name] === 'function')

// Fixed instants (UTC). 2026-10-01 is a Thursday; US DST ends 2026-11-01 06:00Z and starts 2026-03-08 07:00Z.
const OPEN_BELL = Date.UTC(2026, 9, 1, 13, 30)
const BEFORE_BELL = Date.UTC(2026, 9, 1, 13, 29)
const SATURDAY = Date.UTC(2026, 9, 3, 15, 0)
const DST_END_BEFORE = Date.UTC(2026, 10, 1, 5, 59)
const DST_END_AFTER = Date.UTC(2026, 10, 1, 6, 0)
const DST_START_BEFORE = Date.UTC(2026, 2, 8, 6, 59)
const DST_START_AFTER = Date.UTC(2026, 2, 8, 7, 0)
const FIXED = Date.UTC(2026, 9, 1, 18, 5, 9)

function i18nProbe(lng: 'en' | 'tr', count: number, ordinal = false): string {
  const inst = i18next.createInstance()
  inst.init({
    lng,
    initAsync: false,
    showSupportNotice: false,
    resources: {
      en: { translation: { gun_one: '{{count}} day', gun_other: '{{count}} days', yer_ordinal_one: '{{count}}st', yer_ordinal_two: '{{count}}nd', yer_ordinal_few: '{{count}}rd', yer_ordinal_other: '{{count}}th' } },
      tr: { translation: { gun_one: '{{count}} gün', gun_other: '{{count}} gün', yer_ordinal_other: '{{count}}.' } },
    },
  } as Parameters<typeof inst.init>[0])
  return ordinal ? inst.t('yer', { count, ordinal: true }) : inst.t('gun', { count })
}

export const PROBES: Probe[] = [
  // sk-core core/format.ts (web, verbatim) — en-US by design; must match V8 byte for byte.
  { id: 'fmtUsd(1234.5)', grup: 'sk-core', run: () => fmtUsd(1234.5) },
  { id: 'fmtUsd(-0.07)', grup: 'sk-core', run: () => fmtUsd(-0.07) },
  { id: 'fmtSignedUsd(98765.432)', grup: 'sk-core', run: () => fmtSignedUsd(98765.432) },
  { id: 'fmtNum(1234567.891,3)', grup: 'sk-core', run: () => fmtNum(1234567.891, 3) },
  { id: 'fmtInt(-1234567.6)', grup: 'sk-core', run: () => fmtInt(-1234567.6) },
  { id: 'fmtPct(-3.14159)', grup: 'sk-core', run: () => fmtPct(-3.14159) },
  { id: 'fmtPrice(64123.456)', grup: 'sk-core', run: () => fmtPrice(64123.456) },
  { id: 'fmtPrice(1.23456)', grup: 'sk-core', run: () => fmtPrice(1.23456) },
  { id: 'fmtPrice(0.000123456)', grup: 'sk-core', run: () => fmtPrice(0.000123456) },
  { id: 'fmtKeys(123456789012)', grup: 'sk-core', run: () => fmtKeys(123456789012) },
  { id: 'fmtAmount(1234.5)', grup: 'sk-core', run: () => fmtAmount(1234.5) },
  { id: 'fmtCompact(1234567)', grup: 'sk-core', run: () => fmtCompact(1234567) },
  { id: 'fmtCompact(-950)', grup: 'sk-core', run: () => fmtCompact(-950) },
  { id: 'fmtCompact(12345)', grup: 'sk-core', run: () => fmtCompact(12345) },
  { id: 'fmtCompact(4.56e9)', grup: 'sk-core', run: () => fmtCompact(4.56e9) },
  { id: 'fmtDuration(3723000)', grup: 'sk-core', run: () => fmtDuration(3723000) },
  { id: 'fmtDays(1)', grup: 'sk-core', run: () => fmtDays(1) },
  { id: 'fmtAgo(11000000)', grup: 'sk-core', run: () => fmtAgo(11000000) },
  { id: 'fmtOrdinal(112)', grup: 'sk-core', run: () => fmtOrdinal(112) },
  { id: 'fmtOrdinal(1021)', grup: 'sk-core', run: () => fmtOrdinal(1021) },
  // sim/usMarket.ts — Intl.DateTimeFormat timeZone America/New_York + formatToParts + hourCycle h23.
  { id: 'newYorkClock(OPEN_BELL)', grup: 'sk-core', run: () => J(newYorkClock(OPEN_BELL)) },
  { id: 'usMarketOpen(OPEN_BELL)', grup: 'sk-core', run: () => String(usMarketOpen(OPEN_BELL)) },
  { id: 'usMarketOpen(BEFORE_BELL)', grup: 'sk-core', run: () => String(usMarketOpen(BEFORE_BELL)) },
  { id: 'usMarketOpen(SATURDAY)', grup: 'sk-core', run: () => String(usMarketOpen(SATURDAY)) },
  { id: 'newYorkClock(DST_END_BEFORE)', grup: 'sk-core', run: () => J(newYorkClock(DST_END_BEFORE)) },
  { id: 'newYorkClock(DST_END_AFTER)', grup: 'sk-core', run: () => J(newYorkClock(DST_END_AFTER)) },
  { id: 'newYorkClock(DST_START_BEFORE)', grup: 'sk-core', run: () => J(newYorkClock(DST_START_BEFORE)) },
  { id: 'newYorkClock(DST_START_AFTER)', grup: 'sk-core', run: () => J(newYorkClock(DST_START_AFTER)) },
  { id: 'nextUsMarketChange(SATURDAY)', grup: 'sk-core', run: () => J(nextUsMarketChange(SATURDAY)) },
  { id: 'nextUsMarketChange(OPEN_BELL)', grup: 'sk-core', run: () => J(nextUsMarketChange(OPEN_BELL)) },
  // Web screens (Council, Hall, Legend, Transparency) — toLocaleDateString(i18n.language, …, timeZone UTC).
  { id: 'date en short+year', grup: 'web-ekran', run: () => new Date(FIXED).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) },
  { id: 'date tr short+year', grup: 'web-ekran', run: () => new Date(FIXED).toLocaleDateString('tr', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) },
  { id: 'date en short', grup: 'web-ekran', run: () => new Date(FIXED).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }) },
  { id: 'date tr short', grup: 'web-ekran', run: () => new Date(FIXED).toLocaleDateString('tr', { month: 'short', day: 'numeric', timeZone: 'UTC' }) },
  // Wider Intl surface (what a future sk-core or i18next may reach for).
  { id: 'NumberFormat tr-TR TRY', grup: 'intl', run: () => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(1234.5) },
  { id: 'NumberFormat en compact', grup: 'intl', run: () => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(1234567) },
  { id: 'NumberFormat signDisplay', grup: 'intl', run: () => new Intl.NumberFormat('en-US', { signDisplay: 'exceptZero' }).format(5) },
  { id: 'NumberFormat percent', grup: 'intl', run: () => new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(0.1234) },
  { id: 'NumberFormat sigDigits', grup: 'intl', run: () => new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 }).format(123456) },
  { id: 'NumberFormat formatToParts', grup: 'intl', run: () => J(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).formatToParts(-1.5).map((p) => p.type)) },
  { id: 'DateTimeFormat tr full', grup: 'intl', run: () => new Intl.DateTimeFormat('tr-TR', { dateStyle: 'full', timeZone: 'UTC' }).format(FIXED) },
  { id: 'DateTimeFormat Istanbul h23', grup: 'intl', run: () => new Date(FIXED).toLocaleTimeString('en-US', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) },
  { id: 'DateTimeFormat NY tzName', grup: 'intl', run: () => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'short', hour: 'numeric' }).format(FIXED) },
  { id: 'DateTimeFormat NY tzName codepoints', grup: 'intl', run: () => [...new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'short', hour: 'numeric' }).format(FIXED)].map((c) => c.codePointAt(0)!.toString(16)).join(' ') },
  { id: 'fmtNum memo == fmtNum', grup: 'sk-core', run: () => String(memoMatchesFmtNum()) },
  { id: 'PluralRules exists', grup: 'intl', run: () => has('PluralRules') },
  { id: 'PluralRules en 1/2', grup: 'intl', run: () => { const p = new Intl.PluralRules('en'); return p.select(1) + '/' + p.select(2) } },
  { id: 'PluralRules en ordinal 22', grup: 'intl', run: () => new Intl.PluralRules('en', { type: 'ordinal' }).select(22) },
  { id: 'PluralRules tr 1/2', grup: 'intl', run: () => { const p = new Intl.PluralRules('tr'); return p.select(1) + '/' + p.select(2) } },
  { id: 'RelativeTimeFormat exists', grup: 'intl', run: () => has('RelativeTimeFormat') },
  { id: 'RelativeTimeFormat tr -1 day', grup: 'intl', run: () => new Intl.RelativeTimeFormat('tr', { numeric: 'auto' }).format(-1, 'day') },
  { id: 'ListFormat exists', grup: 'intl', run: () => has('ListFormat') },
  { id: 'DisplayNames exists', grup: 'intl', run: () => has('DisplayNames') },
  { id: 'Locale exists', grup: 'intl', run: () => has('Locale') },
  { id: 'Segmenter exists', grup: 'intl', run: () => has('Segmenter') },
  { id: 'supportedValuesOf exists', grup: 'intl', run: () => has('supportedValuesOf') },
  { id: 'getCanonicalLocales', grup: 'intl', run: () => J(Intl.getCanonicalLocales('TR-tr')) },
  { id: 'Collator tr sort', grup: 'intl', run: () => ['z', 'ı', 'i', 'İ', 'I', 'ç', 'c', 'ş', 's'].sort(new Intl.Collator('tr').compare).join('') },
  { id: 'toLocaleUpperCase tr', grup: 'intl', run: () => 'istanbul ılık'.toLocaleUpperCase('tr-TR') },
  { id: 'toLocaleLowerCase tr', grup: 'intl', run: () => 'İSTANBUL ILIK'.toLocaleLowerCase('tr-TR') },
  // i18next 25 plural resolution goes through Intl.PluralRules (compatibilityJSON v4).
  { id: 'i18next en count 1', grup: 'i18next', run: () => i18nProbe('en', 1) },
  { id: 'i18next en count 2', grup: 'i18next', run: () => i18nProbe('en', 2) },
  { id: 'i18next tr count 2', grup: 'i18next', run: () => i18nProbe('tr', 2) },
  { id: 'i18next en ordinal 22', grup: 'i18next', run: () => i18nProbe('en', 22, true) },
  { id: 'i18next en ordinal 13', grup: 'i18next', run: () => i18nProbe('en', 13, true) },
]

export function runProbes(): Record<string, string> {
  const out: Record<string, string> = {}
  for (const p of PROBES) {
    try {
      out[p.id] = p.run()
    } catch (e) {
      out[p.id] = 'THROW: ' + (e instanceof Error ? e.message : String(e))
    }
  }
  return out
}

// The fix this spike proposes for sk-core: one Intl.NumberFormat per option set, reused (same output as fmtNum).
const nfCache = new Map<number, Intl.NumberFormat>()
function fmtNumMemo(n: number, digits = 2): string {
  let nf = nfCache.get(digits)
  if (!nf) {
    nf = new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
    nfCache.set(digits, nf)
  }
  const s = nf.format(Math.abs(n))
  return n < 0 ? '\u2212' + s : s
}

export function memoMatchesFmtNum(): boolean {
  for (const x of [0, 1.005, -1234567.891, 0.000123, 98765.4321]) for (const d of [0, 2, 3, 5, 8]) if (fmtNumMemo(x, d) !== fmtNum(x, d)) return false
  return true
}

// Throughput: what a 60 Hz ticker would pay per call.
export function perfProbes(now: () => number): Record<string, { calls: number; ms: number; usPerCall: number }> {
  const runs: Array<[string, number, (i: number) => unknown]> = [
    ['fmtUsd (cached NumberFormat)', 10000, (i) => fmtUsd(i * 1.37)],
    ['fmtNum (toLocaleString per call)', 10000, (i) => fmtNum(i * 1.37, 2)],
    ['fmtCompact', 10000, (i) => fmtCompact(i * 1234.5)],
    ['fmtPrice', 10000, (i) => fmtPrice(i * 0.0137)],
    ['newYorkClock (formatToParts)', 2000, (i) => newYorkClock(OPEN_BELL + i * 60000)],
    ['nextUsMarketChange', 50, (i) => nextUsMarketChange(SATURDAY + i * 3600000)],
    ['new Intl.NumberFormat', 2000, () => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })],
    ['fmtNum memoized NumberFormat (öneri)', 10000, (i) => fmtNumMemo(i * 1.37, 2)],
  ]
  const out: Record<string, { calls: number; ms: number; usPerCall: number }> = {}
  for (const [id, calls, fn] of runs) {
    const t0 = now()
    for (let i = 0; i < calls; i++) fn(i)
    const ms = now() - t0
    out[id] = { calls, ms: Math.round(ms * 100) / 100, usPerCall: Math.round((ms * 1000) / calls * 10) / 10 }
  }
  return out
}
