/**
 * Kardeş depo kaynağı tek kural (Blok 162): JS `kardesKaynak` ile Python `kardes_kaynak`
 * aynı env'i aynı sırayla okur; env yoksa ../IOS · ../Server @ origin/sk.
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../altSurec';
import path from 'path';
const { kardesKaynak, VARSAYILAN_REF } = require('../kardesRef');

const KOK = path.resolve(__dirname, '../../..');
const py = (ad: string, ortam: Record<string, string>) =>
  JSON.parse(
    execFileSync('python3', ['-c', `import json,sys; sys.path.insert(0,'tools/nobet'); from ortak import kardes_kaynak; print(json.dumps(kardes_kaynak('${ad}')))`], {
      cwd: KOK,
      env: { PATH: process.env.PATH ?? '', ...ortam },
      encoding: 'utf8',
    }),
  );

const DURUMLAR: Array<[string, Record<string, string>, { kok: string; ref: string }]> = [
  ['IOS', {}, { kok: path.resolve(KOK, '..', 'IOS'), ref: 'origin/sk' }],
  ['IOS', { SK_IOS_DIR: '../IOS-b' }, { kok: path.resolve(KOK, '../IOS-b'), ref: 'origin/sk' }],
  ['IOS', { SK_IOS_KOK: '../IOS-a', SK_IOS_DIR: '../IOS-b', SK_IOS_REF: '72a330b9' }, { kok: path.resolve(KOK, '../IOS-a'), ref: '72a330b9' }],
  ['Server', {}, { kok: path.resolve(KOK, '..', 'Server'), ref: 'origin/sk' }],
  ['Server', { SK_AYNA_SERVER: '../Server-y' }, { kok: path.resolve(KOK, '../Server-y'), ref: 'origin/sk' }],
  ['Server', { SK_SERVER_DIR: '../Server-x', SK_AYNA_SERVER: '../Server-y', SK_SERVER_REF: '9a2ed6a2' }, { kok: path.resolve(KOK, '../Server-x'), ref: '9a2ed6a2' }],
];

it('JS: kök env → yedek env → ../<ad>; ref env → origin/sk', () => {
  expect(VARSAYILAN_REF).toBe('origin/sk');
  for (const [ad, ortam, beklenen] of DURUMLAR) expect([ad, ortam, kardesKaynak(ad, ortam)]).toEqual([ad, ortam, beklenen]);
});

it('Python `ortak.kardes_kaynak` JS ile aynı sonucu verir', () => {
  for (const [ad, ortam, beklenen] of DURUMLAR) expect([ad, ortam, py(ad, ortam)]).toEqual([ad, ortam, beklenen]);
});
