/// <reference types="node" />
/**
 * NÖBET · WS mesaj seti ↔ Server `src/sockets/wssOnline.ts` (tek kaynak).
 *
 * Sunucu deposu yanda bulunamazsa nöbet KIRMIZI yanar ("ölçülemedi" yeşil
 * sayılmaz). Yol: `SK_SERVER_DIR` ya da bu reponun kardeşi `../Server`.
 */
import * as fs from 'fs';
import * as path from 'path';
import {
  KONULAR,
  GIDEN_TIPLER,
  GELEN_TIPLER,
  DIS_KAYNAKLI_GELEN_TIPLER,
} from '../mesajSeti';

const kok = path.resolve(__dirname, '../../../..');
const adaylar = [process.env.SK_SERVER_DIR, path.resolve(kok, '..', 'Server')].filter(
  (x): x is string => !!x,
);
const serverDizini = adaylar.find(d => fs.existsSync(path.join(d, 'src/sockets/wssOnline.ts')));

const oku = (goreli: string) => fs.readFileSync(path.join(serverDizini!, goreli), 'utf8');
const sirali = (xs: Iterable<string>) => Array.from(new Set(xs)).sort();

describe('WS mesaj seti (Server wssOnline.ts aynası)', () => {
  it('Server deposu bulundu (yoksa ölçülemedi = kırmızı)', () => {
    expect(serverDizini).toBeDefined();
  });

  const kaynak = serverDizini ? oku('src/sockets/wssOnline.ts') : '';

  it('gelen tipler birebir', () => {
    const sunucu = [...kaynak.matchAll(/type:\s*'([a-zA-Z:_]+)'/g)].map(m => m[1]);
    expect(sirali(GELEN_TIPLER)).toEqual(sirali(sunucu));
  });

  it('giden tipler birebir (handleClientMessage switch)', () => {
    const govde = kaynak.slice(kaynak.indexOf('async function handleClientMessage'));
    const switchGovdesi = govde.slice(0, govde.indexOf('export async function'));
    const sunucu = [...switchGovdesi.matchAll(/case\s+'([a-zA-Z:_]+)'/g)].map(m => m[1]);
    expect(sirali(GIDEN_TIPLER)).toEqual(sirali(sunucu));
  });

  it("konular = subscribe allowlist'i", () => {
    const bas = kaynak.indexOf("case 'subscribe'");
    const blok = kaynak.slice(bas, kaynak.indexOf('ws.subscriptions!.add(t)', bas));
    const sunucu = [...blok.matchAll(/t === '([a-zA-Z]+)'/g)].map(m => m[1]);
    expect(sirali(KONULAR)).toEqual(sirali(sunucu));
  });

  it('dış kaynaklı tipler kendi dosyalarında duruyor', () => {
    const dosyalar: Record<string, string> = {
      'chat:message': 'src/features/chat/chat.socket.ts',
      'lfa:action_rejected': 'src/features/lfa/lfa.socket.ts',
      'lfa:omegatsu_result': 'src/features/lfa/lfa.socket.ts',
      'signal:update': 'src/features/mission/signal.channel.ts',
    };
    expect(sirali(Object.keys(dosyalar))).toEqual(sirali(DIS_KAYNAKLI_GELEN_TIPLER));
    for (const [tip, dosya] of Object.entries(dosyalar)) {
      expect(serverDizini && oku(dosya).includes(`'${tip}'`)).toBe(true);
    }
  });

  it('kapanış kodları sunucuda aynı', () => {
    for (const kod of [1008, 4000, 4001, 4003]) {
      expect(kaynak).toMatch(new RegExp(`ws\\.close\\(${kod},`));
    }
  });
});
