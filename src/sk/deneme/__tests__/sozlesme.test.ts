/**
 * Blok 268 (T4 RN) — `GET /sk/path › trial` sözleşmesi + dürtü + GUIDE düşüşü.
 *
 * S  `DenemeDurumu` alanları Server kaynağıyla birebir (`deneme.service.ts` `export interface
 *    DenemeDurumu`; `SK_SERVER_DIR`, yoksa ⚪). Klavye alt kümesi `SkKeyboardDTO`da var.
 * G5 trial null / 404 / offline / bozuk → çip yok (GUIDE).
 * G6 WS `sk:wallet {reason:'trial'}` → `/sk/path` sorgusu bayatlar; başka sebep dokunmaz.
 */
import fs from 'fs';
import path from 'path';
import {
  DENEME_ALANLARI,
  DENEME_KLAVYE_ALANLARI,
  denemeCoz,
  yolDurumuCoz,
} from '../../../services/skIlerleme/skIlerleme.service';
import { cuzdanDurtusunuIsle } from '../../../providers/WebSocketProvider/cuzdanDurtusu';
import { DENEME_YOL_ANAHTARI, ustBarDenemesi } from '../useDenemeYolu';
import { kosullu } from '../../../../tools/jest/kardesDepo';
import vektor from '../__vektor__/gecis.json';

const KOK = path.resolve(__dirname, '../../../..');
const SERVER = process.env.SK_SERVER_DIR || path.resolve(KOK, '..', 'Server');
const DENEME = path.join(SERVER, 'src/features/sk-ilerleme/deneme.service.ts');
const KLAVYE = path.join(SERVER, 'src/features/sk-klavye/klavye.service.ts');
const serverVar = fs.existsSync(DENEME) && fs.existsSync(KLAVYE);

const arayuzAlanlari = (kaynak: string, ad: string): string[] => {
  const bas = kaynak.indexOf(`export interface ${ad} {`);
  if (bas < 0) throw new Error(`${ad} bulunamadı`);
  const govde = kaynak.slice(bas, kaynak.indexOf('\n}', bas));
  return [...govde.matchAll(/^ {2}(\w+)\??:/gm)].map(m => m[1]);
};

describe('S alanlar Server kaynağıyla birebir', () => {
  kosullu(serverVar, 'Server')('DenemeDurumu alan listesi = Server', () => {
    expect([...DENEME_ALANLARI].sort()).toEqual(arayuzAlanlari(fs.readFileSync(DENEME, 'utf8'), 'DenemeDurumu').sort());
  });
  kosullu(serverVar, 'Server')('okunan klavye alanları SkKeyboardDTO içinde', () => {
    const dto = arayuzAlanlari(fs.readFileSync(KLAVYE, 'utf8'), 'SkKeyboardDTO');
    for (const a of DENEME_KLAVYE_ALANLARI) expect(dto).toContain(a);
  });
});

const ornek = () => JSON.parse(JSON.stringify(vektor.gorunum[1].trial));
const yol = (trial?: unknown) => ({
  steps: [],
  progress: { done: 0, total: 5 },
  serverNow: '2026-10-15T08:12:00.000Z',
  ...(trial === undefined ? {} : { trial }),
});

describe('denemeCoz / yolDurumuCoz', () => {
  it('vektördeki her trial çözülür', () => {
    for (const e of vektor.gorunum) if (e.trial) expect(denemeCoz(e.trial)).toBeDefined();
  });
  it('trial alanı yok (eski sunucu) → yanıt okunur, trial yok', () => {
    const y = yolDurumuCoz(yol());
    expect(y).toBeDefined();
    expect(y!.trial).toBeUndefined();
  });
  it('trial null (başlamadı / bayrak kapalı) → null', () => {
    expect(yolDurumuCoz(yol(null))!.trial).toBeNull();
  });
  it('trial dolu → çözülmüş', () => {
    expect(yolDurumuCoz(yol(ornek()))!.trial!.keyboards[1].name).toBe('Ancient +0');
  });
  it.each([
    ['endsAt sayı', (t: any) => { t.endsAt = 5; }],
    ['ended dize', (t: any) => { t.ended = 'no'; }],
    ['unlocked atMs yok', (t: any) => { delete t.unlocked[0].atMs; }],
    ['next bozuk', (t: any) => { t.next = { tier: 'x' }; }],
    ['klavye adı yok', (t: any) => { delete t.keyboards[0].name; }],
    ['replay.tiers yok', (t: any) => { delete t.replay.tiers; }],
  ])('bozuk alan (%s) → yanıtın TAMAMI okunamadı', (_ad, boz) => {
    const t = ornek();
    boz(t);
    expect(denemeCoz(t)).toBeUndefined();
    expect(yolDurumuCoz(yol(t))).toBeUndefined();
  });
});

describe('G5 trial null / 404 / offline → çip yok (GUIDE)', () => {
  const simdi = Date.parse('2026-10-15T08:12:00.000Z');
  const hazir = (trial: unknown) => ({ hal: { tur: 'hazir' as const, veri: yolDurumuCoz(yol(trial))! }, okunduguAnMs: simdi });
  it('canlı trial → çip', () => {
    expect(ustBarDenemesi(hazir(ornek()), simdi)).toMatchObject({ tier: 'ancient', ad: 'Ancient +0', bitiyor: false });
  });
  it('trial null → yok', () => expect(ustBarDenemesi(hazir(null), simdi)).toBeNull());
  it('alan yok → yok', () => expect(ustBarDenemesi(hazir(undefined), simdi)).toBeNull());
  it('404 kapalı → yok', () => expect(ustBarDenemesi({ hal: { tur: 'kapali' }, okunduguAnMs: simdi }, simdi)).toBeNull());
  it('offline → yok', () => expect(ustBarDenemesi({ hal: { tur: 'offline' }, okunduguAnMs: simdi }, simdi)).toBeNull());
  it('henüz okunmadı → yok', () => expect(ustBarDenemesi(undefined, simdi)).toBeNull());
});

describe('G6 dürtü trial → /sk/path yeniden okunur', () => {
  const istemci = () => ({ invalidateQueries: jest.fn() });
  const anahtarlar = (q: { invalidateQueries: jest.Mock }) => q.invalidateQueries.mock.calls.map(c => c[0].queryKey);
  it('reason trial → [sk-path, uid] bayatlar (cüzdan anahtarları da)', () => {
    const q = istemci();
    expect(cuzdanDurtusunuIsle({ type: 'sk:wallet', payload: { reason: 'trial' } } as never, q, 'u1')).toBe(true);
    expect(anahtarlar(q)).toContainEqual([DENEME_YOL_ANAHTARI, 'u1']);
    expect(anahtarlar(q)).toContainEqual(['wallet', 'u1']);
  });
  it('başka sebep → /sk/path dokunulmaz', () => {
    const q = istemci();
    cuzdanDurtusunuIsle({ type: 'sk:wallet', payload: { reason: 'forge' } } as never, q, 'u1');
    expect(anahtarlar(q)).not.toContainEqual([DENEME_YOL_ANAHTARI, 'u1']);
  });
  it('anahtar adı sk-path', () => expect(DENEME_YOL_ANAHTARI).toBe('sk-path'));
});
