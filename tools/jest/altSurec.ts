/// <reference types="node" />
/**
 * Süre sınırlı alt süreç (X218 · emsal R-11 578fe195 `p11.test`). Testlerin `git` / `python3` / `node` çağrıları
 * buradan geçer: takılan alt süreç **120 sn**de `SIGKILL` ile öldürülür ve çağrı hata fırlatır → test (ya da
 * dosya üstünde çağrıldıysa bütün dosya) KIRMIZI biter; jest kilidi rehin kalmaz (11-13: satır içi python 56 dk
 * asılı kaldı, RN kilidi bir saat tutuldu). Girdisiz çağrıda stdin `ignore` (alt süreç girdi beklerse EOF görür,
 * takılmaz); `input` verilirse stdin borudur. Çağıranın `stdio`su korunur; süre ve sinyal ezilir.
 *
 * Kullanım — `child_process` yerine:  `import { sinirliSpawnSync as spawnSync } from '…/tools/jest/altSurec';`
 */
import {
  spawnSync,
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
