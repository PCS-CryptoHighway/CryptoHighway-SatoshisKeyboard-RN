// A-5 spike: write the V8 (Node, full ICU) answers that Hermes on Android is compared against.
import { writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { runProbes, perfProbes } from './olcum/intlProbes.ts'

const golden = runProbes()
writeFileSync(new URL('./olcum/golden.json', import.meta.url), JSON.stringify(golden, null, 2) + '\n')
console.log(JSON.stringify({ node: process.version, icu: process.versions.icu, unicode: process.versions.unicode, cldr: process.versions.cldr, tz: process.versions.tz, probes: Object.keys(golden).length }))
console.log(JSON.stringify(perfProbes(() => performance.now()), null, 1))
