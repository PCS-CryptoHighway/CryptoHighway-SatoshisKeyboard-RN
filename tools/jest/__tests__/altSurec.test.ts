/**
 * X218 · süre sınırlı alt süreç (`tools/jest/altSurec.ts`; emsal R-11 578fe195).
 *  A1 takılan alt süreç sınırda SIGKILL ile ölür ve çağrı FIRLATIR (test kırmızı), sınırı beklemekten fazla sürmez
 *  A2 girdisiz çağrıda stdin `ignore`: girdi okuyan alt süreç EOF görür, takılmaz
 *  A3 `input` verilince stdin borudur (p08 kahini gibi)
 *  A4 varsayılan sınır 120 sn; çağıranın `timeout`u sınırı gevşetemez
 *  A5 tarama: X218 dosyaları `child_process`ten doğrudan `spawnSync` almaz, yardımcıdan alır
 */
import * as fs from 'fs';
import * as path from 'path';
import { ALT_SUREC_SINIRI_MS, asimMetni, sinirliSpawnSync } from '../altSurec';

describe('X218 · sınırlı alt süreç', () => {
  it('A1 takılan alt süreç sınırda öldürülür; çağrı fırlatır', () => {
    // SIGTERM'i yok sayan alt süreç: yalnız SIGKILL öldürür (sinyal gevşerse 30 sn sürer → kırmızı).
    const inatci = ['-I', '-c', 'import signal, time; signal.signal(signal.SIGTERM, signal.SIG_IGN); time.sleep(30)'];
    const t0 = Date.now();
    expect(() => sinirliSpawnSync('python3', inatci, { encoding: 'utf8' }, 400)).toThrow(asimMetni('python3', inatci, 400));
    expect(Date.now() - t0).toBeLessThan(10_000);
  });

  it('A2 girdisiz çağrı: stdin okuyan alt süreç EOF görür (boş girdi), beklemez', () => {
    // stdin boru DEĞİL (/dev/null): alt süreç girdiyi beklese de anında EOF.
    const py = 'import os, stat, sys; print(stat.S_ISFIFO(os.fstat(0).st_mode) or stat.S_ISSOCK(os.fstat(0).st_mode), len(sys.stdin.read()))';
    const r = sinirliSpawnSync('python3', ['-I', '-c', py], { encoding: 'utf8' }, 10_000);
    expect([r.status, r.stdout.trim()]).toEqual([0, 'False 0']);
  });

  it('A3 `input` verilince stdin borudur', () => {
    const r = sinirliSpawnSync('python3', ['-I', '-c', 'import sys; print(sys.stdin.read().upper())'], { encoding: 'utf8', input: 'abc' });
    expect([r.status, r.stdout.trim()]).toEqual([0, 'ABC']);
  });

  it('A4 varsayılan sınır 120 sn; çağıranın `timeout`u sınırı gevşetemez', () => {
    expect(ALT_SUREC_SINIRI_MS).toBe(120_000);
    expect(() => sinirliSpawnSync('python3', ['-I', '-c', 'import time; time.sleep(30)'], { encoding: 'utf8', timeout: 60_000 }, 400)).toThrow(/400 ms/);
    const r = sinirliSpawnSync('git', ['--version']);
    expect(r.status).toBe(0);
    expect(Buffer.isBuffer(r.stdout)).toBe(true);
  });

  it('A5 tarama: X218 dosyaları alt süreci yalnız yardımcıdan çağırır', () => {
    const D = path.resolve(__dirname, '../../../src/sk/ekranlar/train/__tests__');
    for (const ad of ['p01', 'p05', 'p06', 'p08', 'karne', 'grafik']) {
      const s = fs.readFileSync(path.join(D, `${ad}.test.tsx`), 'utf8');
      expect([ad, /from 'child_process'/.test(s), /import \{ sinirliSpawnSync as spawnSync \} from '[./]+tools\/jest\/altSurec'/.test(s)]).toEqual([ad, false, true]);
    }
  });
});
