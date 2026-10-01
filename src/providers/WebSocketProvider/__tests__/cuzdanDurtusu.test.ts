/// <reference types="node" />
/**
 * `sk:wallet` dürtüsü: bakiye REST'ten yeniden okunur, payload'dan sayı
 * okunmaz. Sebep listesi ve şema Server kaynağından (salt okunur) nöbetlenir;
 * Server klasörü yoksa ⚪ ölçülemedi (atlanır, yeşil sayılmaz); klasör var
 * ama dosya yoksa KIRMIZI (tools/jest/kardesDepo.ts).
 */
import * as fs from 'fs';
import * as path from 'path';
import { QueryClient } from '@tanstack/react-query';
import {
  CUZDAN_DURTU_SEBEPLERI,
  cuzdanDurtusunuIsle,
  cuzdanSorgulari,
} from '../cuzdanDurtusu';
import { kardes, olcumluBlok } from '../../../../tools/jest/kardesDepo';

const kok = path.resolve(__dirname, '../../../..');
const serverDepo = kardes('Server');
const SOKET = 'src/features/sk-cuzdan/cuzdan.socket.ts';
const serverDizini = serverDepo.dizin(SOKET);
const oku = (goreli: string) =>
  serverDizini ? fs.readFileSync(path.join(serverDizini, goreli), 'utf8') : '';
const sirali = (xs: Iterable<string>) => Array.from(new Set(xs)).sort();

const casus = () => {
  const cagrilar: unknown[][] = [];
  return {
    cagrilar,
    invalidateQueries: (f: { queryKey: readonly unknown[] }) => cagrilar.push([...f.queryKey]),
    setQueryData: jest.fn(),
  };
};

describe('sk:wallet dürtüsü → cüzdan REST yeniden okuma', () => {
  it('dürtü üç bakiye sorgusunu bayatlatır, payload sayısını yazmaz', () => {
    const q = casus();
    const islendi = cuzdanDurtusunuIsle(
      { type: 'sk:wallet', payload: { reason: 'pack', usdCents: 999, gold: 5 } },
      q,
      'u1',
    );
    expect(islendi).toBe(true);
    expect(q.cagrilar).toEqual([
      ['wallet', 'u1'],
      ['user-item-by-code', 'u1'],
      ['user-items', 'u1'],
    ]);
    expect(q.setQueryData).not.toHaveBeenCalled();
  });

  it('başka tip dokunulmaz', () => {
    const q = casus();
    for (const type of ['clash:changed', 'positionsDirty', 'sk:update', 'market:price_update']) {
      expect(cuzdanDurtusunuIsle({ type, payload: {} }, q, 'u1')).toBe(false);
    }
    expect(q.cagrilar).toEqual([]);
  });

  it('oturum yoksa (uid yok) hiçbir sorgu tetiklenmez', () => {
    const q = casus();
    expect(cuzdanDurtusunuIsle({ type: 'sk:wallet', payload: { reason: 'topup' } }, q, null)).toBe(true);
    expect(q.cagrilar).toEqual([]);
  });

  it('gerçek QueryClient: GOLD/H2O her seviye + cüzdan + envanter bayat; başka hesap ve başka veri taze', () => {
    const qc = new QueryClient();
    const bayatlamali = [
      ['wallet', 'u1'],
      ['user-item-by-code', 'u1', 'GOLD', 0],
      ['user-item-by-code', 'u1', 'H2O', 0],
      ['user-item-by-code', 'u1', 'GOLD', 2],
      ['user-items', 'u1'],
    ];
    const tazeKalmali = [
      ['wallet', 'u2'],
      ['user-item-by-code', 'u2', 'GOLD', 0],
      ['profile', 'u1'],
      ['notifications', 'unread-count', 'u1'],
    ];
    [...bayatlamali, ...tazeKalmali].forEach(k => qc.setQueryData(k, { x: 1 }));
    cuzdanDurtusunuIsle({ type: 'sk:wallet', payload: { reason: 'forge' } }, qc, 'u1');
    for (const k of bayatlamali) expect([k, qc.getQueryState(k)?.isInvalidated]).toEqual([k, true]);
    for (const k of tazeKalmali) expect([k, qc.getQueryState(k)?.isInvalidated]).toEqual([k, false]);
    // Değer yerinde: dürtü sayı yazmaz, yalnız yeniden okumayı ister.
    expect(qc.getQueryData(['wallet', 'u1'])).toEqual({ x: 1 });
    qc.clear();
  });

  it('anahtarlar RN hook’larıyla aynı ön eki taşır', () => {
    const kaynak = (d: string) => fs.readFileSync(path.join(kok, d), 'utf8');
    expect(kaynak('src/hook/profile/profile.hook.ts')).toContain("queryKey: ['wallet', user?.uid]");
    const env = kaynak('src/hook/inventory/inventory.hook.ts');
    expect(env).toContain("queryKey: ['user-items', uid]");
    expect(env).toContain("queryKey: ['user-item-by-code', uid, itemCode, level]");
    expect(cuzdanSorgulari('u').map(k => k[0])).toEqual(['wallet', 'user-item-by-code', 'user-items']);
  });

  olcumluBlok(serverDepo)('Server aynası (salt okunur)', () => {
    it('Server deposunda cuzdan.socket.ts bulundu (klasör var, dosya yok = kırmızı)', () => {
      expect(serverDizini).toBeDefined();
    });

    it('sebepler = SkCuzdanDurtuSebebi birebir', () => {
      const s = oku(SOKET);
      const blok = s.slice(s.indexOf('export type SkCuzdanDurtuSebebi'), s.indexOf('export type SkCuzdanDurtusu ='));
      const sunucu = [...blok.matchAll(/\|\s*'([a-zA-Z]+)'/g)].map(m => m[1]);
      expect(sunucu.length).toBeGreaterThan(0);
      expect(sirali(CUZDAN_DURTU_SEBEPLERI)).toEqual(sirali(sunucu));
    });

    it('istemciye giden kare yalnız { reason } taşır (bakiye yok)', () => {
      const w = oku('src/sockets/wssOnline.ts');
      const satir = w.split('\n').find(l => l.includes("type: 'sk:wallet'"));
      expect(satir).toBeDefined();
      const payload = satir!.slice(satir!.indexOf('payload:'));
      expect(payload).toMatch(/payload:\s*\{\s*reason:\s*evt\.payload\.reason\s*\}/);
    });
  });
});
