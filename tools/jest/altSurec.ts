/// <reference types="node" />
/**
 * Süre sınırlı alt süreç (X218 · emsal R-11 578fe195 `p11.test`). Testlerin `git` / `python3` / `node` çağrıları
 * buradan geçer: takılan alt süreç **120 sn**de `SIGKILL` ile öldürülür ve çağrı hata fırlatır → test (ya da
 * dosya üstünde çağrıldıysa bütün dosya) KIRMIZI biter; jest kilidi rehin kalmaz (11-13: satır içi python 56 dk
 * asılı kaldı, RN kilidi bir saat tutuldu). Girdisiz çağrıda stdin `ignore` (alt süreç girdi beklerse EOF görür,
 * takılmaz); `input` verilirse stdin borudur. Çağıranın `stdio`su korunur; süre ve sinyal ezilir.
 *
 * Kullanım — `child_process` yerine:  `import { sinirliSpawnSync as spawnSync } from '…/tools/jest/altSurec';`
 * X222: `execFileSync` / `execSync` karşılıkları da burada (`sinirliExecFileSync` · `sinirliExecSync`); aynı sınır,
 * aynı stdin kuralı, sınır aşımında aynı hata metni. Testte `child_process`ten doğrudan çağrı yok
 * (nöbet `tools/nobet/alt_surec.py`).
 */
import {
  execFileSync,
  execSync,
  spawnSync,
  type ExecFileSyncOptions,
  type ExecFileSyncOptionsWithStringEncoding,
  type ExecSyncOptions,
  type ExecSyncOptionsWithStringEncoding,
  type SpawnSyncOptions,
  type SpawnSyncOptionsWithStringEncoding,
  type SpawnSyncReturns,
} from 'child_process';

export const ALT_SUREC_SINIRI_MS = 120_000;

/** Sınır aşıldıysa fırlatılan hatanın metni (test kırmızısında ne takıldığını söyler). */
export const asimMetni = (komut: string, argumanlar: readonly string[], ms: number) =>
  `alt süreç ${ms} ms'de bitmedi (SIGKILL): ${komut} ${argumanlar.slice(0, 3).join(' ')}`;

/** Yalnız sınırın kendisini sınamak için `ms` verilebilir; testler varsayılanı kullanır. */
export function sinirliSpawnSync(
  komut: string,
  argumanlar: readonly string[],
  secenek: SpawnSyncOptionsWithStringEncoding,
  ms?: number,
): SpawnSyncReturns<string>;
export function sinirliSpawnSync(
  komut: string,
  argumanlar?: readonly string[],
  secenek?: SpawnSyncOptions,
  ms?: number,
): SpawnSyncReturns<Buffer>;
export function sinirliSpawnSync(
  komut: string,
  argumanlar: readonly string[] = [],
  secenek: SpawnSyncOptions = {},
  ms: number = ALT_SUREC_SINIRI_MS,
): SpawnSyncReturns<string | Buffer> {
  const r = spawnSync(komut, argumanlar, {
    stdio: secenek.input === undefined ? ['ignore', 'pipe', 'pipe'] : 'pipe',
    ...secenek,
    timeout: ms,
    killSignal: 'SIGKILL',
  });
  if (r.error && (r.error as NodeJS.ErrnoException).code === 'ETIMEDOUT') {
    throw new Error(asimMetni(komut, argumanlar, ms));
  }
  return r;
}

/** Ortak sınır: çağıranın `stdio`su korunur (girdisizse stdin `ignore`); süre ve sinyal ezilir. */
const sinirla = <T extends { input?: unknown; stdio?: unknown }>(secenek: T, ms: number) => ({
  stdio: secenek.input === undefined ? (['ignore', 'pipe', 'pipe'] as const) : ('pipe' as const),
  ...secenek,
  timeout: ms,
  killSignal: 'SIGKILL' as const,
});

/** `execFileSync` fırlatan çağrıdır (çıkış ≠ 0 → hata); sınır aşımında hata metni `asimMetni` olur. */
const asimdaFirlat = <R>(komut: string, argumanlar: readonly string[], ms: number, kos: () => R): R => {
  try {
    return kos();
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ETIMEDOUT') throw new Error(asimMetni(komut, argumanlar, ms));
    throw e;
  }
};

export function sinirliExecFileSync(
  komut: string,
  argumanlar: readonly string[],
  secenek: ExecFileSyncOptionsWithStringEncoding,
  ms?: number,
): string;
export function sinirliExecFileSync(
  komut: string,
  argumanlar?: readonly string[],
  secenek?: ExecFileSyncOptions,
  ms?: number,
): Buffer;
export function sinirliExecFileSync(
  komut: string,
  argumanlar: readonly string[] = [],
  secenek: ExecFileSyncOptions = {},
  ms: number = ALT_SUREC_SINIRI_MS,
): string | Buffer {
  return asimdaFirlat(komut, argumanlar, ms, () => execFileSync(komut, argumanlar, sinirla(secenek, ms)));
}

export function sinirliExecSync(komut: string, secenek: ExecSyncOptionsWithStringEncoding, ms?: number): string;
export function sinirliExecSync(komut: string, secenek?: ExecSyncOptions, ms?: number): Buffer;
export function sinirliExecSync(
  komut: string,
  secenek: ExecSyncOptions = {},
  ms: number = ALT_SUREC_SINIRI_MS,
): string | Buffer {
  return asimdaFirlat(komut, [], ms, () => execSync(komut, sinirla(secenek, ms)));
}
