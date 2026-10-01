/// <reference types="node" />
/**
 * Kardeş depo kapısının kendi nöbeti (RN CI, 2026-10-01). İki yanlışı da yakar:
 * kardeş klasör VARKEN test atlanırsa (yanlış ölçülemedi) ve kardeş yokken
 * atlanan test sayılmazsa (yanlış yeşil). Geçici klasörle koşar: CI'da da,
 * yerelde de aynı sonucu verir; son blok bu makinedeki gerçek kardeşleri ölçer.
 */
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { kardes, kosullu, kosulluBlok, olcumlu, olcumluBlok } from '../kardesDepo';
import { ONEK, atlamaAdi, kardesKlasorleri, say, yanlisAtlamalar } from '../olculemedi';
import { hukum } from '../../nobet/jest_hukum';

const ust = fs.mkdtempSync(path.join(os.tmpdir(), 'kardes-'));
const baska = fs.mkdtempSync(path.join(os.tmpdir(), 'kardes-ortam-'));
beforeAll(() => {
  fs.mkdirSync(path.join(ust, 'Server', 'src'), { recursive: true });
  fs.writeFileSync(path.join(ust, 'Server', 'src', 'a.ts'), '');
  fs.mkdirSync(path.join(baska, 'src'), { recursive: true });
  fs.writeFileSync(path.join(baska, 'src', 'a.ts'), '');
});
afterAll(() => {
  fs.rmSync(ust, { recursive: true, force: true });
  fs.rmSync(baska, { recursive: true, force: true });
});
const sessiz = () => jest.spyOn(console, 'warn').mockImplementation(() => {});

describe('kapı: klasör var → koşar, klasör yok → ⚪', () => {
  it('klasör var: `it` / `describe` aynen döner (atlanmaz)', () => {
    const s = kardes('Server', ust, {});
    expect(s.var).toBe(true);
    expect(olcumlu(s)).toBe(it);
    expect(olcumluBlok(s)).toBe(describe);
    expect(kosullu(true, 'Server')).toBe(it);
    expect(kosulluBlok(true, 'Server')).toBe(describe);
  });

  it('klasör yok: atlayan sarmalayıcı döner', () => {
    const w = sessiz();
    const i = kardes('IOS', ust, {});
    expect(i.var).toBe(false);
    expect(olcumlu(kardes('Server', ust, {}), i)).not.toBe(it);
    expect(olcumluBlok(i)).not.toBe(describe);
    expect(kosullu(false, 'Server')).not.toBe(it);
    w.mockRestore();
  });

  it('klasör var ama dosya yok → undefined (test koşar ve KIRMIZI yanar, ⚪ değil)', () => {
    const s = kardes('Server', ust, {});
    expect(s.dosya('src/a.ts')).toBe(path.join(ust, 'Server', 'src', 'a.ts'));
    expect(s.dosya('src/yok.ts')).toBeUndefined();
    expect(olcumlu(s)).toBe(it);
  });

  it('ortam değişkeni önce gelir (SK_SERVER_DIR)', () => {
    expect(kardes('Server', ust, { SK_SERVER_DIR: baska }).dizin('src/a.ts')).toBe(baska);
    expect(kardesKlasorleri('Server', ust, { SK_SERVER_DIR: path.join(baska, 'yok') })).toEqual([
      path.join(ust, 'Server'),
    ]);
  });

  it('kardeş yoksa konsola dosya başına TEK satır', () => {
    const w = sessiz();
    jest.isolateModules(() => {
      const taze: typeof import('../kardesDepo') = require('../kardesDepo');
      taze.kardes('IOS', ust, {});
      taze.kardes('IOS', ust, {});
    });
    expect(w.mock.calls.map(c => c[0])).toEqual([
      'ÖLÇÜLEMEDİ: ../IOS yok — bu dosyadaki IOS testleri ⚪ atlanır (yeşil sayılmaz)',
    ]);
    w.mockRestore();
  });
});

describe('sayım: ⚪ adları sayılır, başka atlama sayılmaz', () => {
  const rapor = (ek: object = {}) => ({
    numTotalTests: 6,
    numPassedTests: 2,
    numFailedTests: 0,
    numRuntimeErrorTestSuites: 0,
    numPendingTests: 4,
    testResults: [
      {
        name: '/x/a.test.ts',
        assertionResults: [
          { status: 'pending', ancestorTitles: [], title: atlamaAdi(['Server'], 'tek'), fullName: '' },
          { status: 'pending', ancestorTitles: [atlamaAdi(['Server', 'IOS'], 'blok')], title: 'iç', fullName: '' },
          { status: 'pending', ancestorTitles: ['yerel sunucu'], title: 'U1', fullName: '' },
          { status: 'pending', ancestorTitles: [], title: 'Server ÖLÇÜLEMEDİ (eski ad)', fullName: '' },
          { status: 'passed', ancestorTitles: [], title: `${ONEK} adı geçen ama koşan`, fullName: '' },
          { status: 'passed', ancestorTitles: [], title: 'düz', fullName: '' },
        ],
      },
    ],
    ...ek,
  });

  it('atlama adı biçimi', () => {
    expect(atlamaAdi(['Server', 'IOS'], 'x')).toBe('⚪ ÖLÇÜLEMEDİ (../Server, ../IOS yok) · x');
  });

  it('toplam 2 · Server 2 · IOS 1 · dosya listesi', () => {
    const s = say(rapor());
    expect(s.toplam).toBe(2);
    expect(s.kardes).toEqual({ Server: 2, IOS: 1 });
    expect(s.dosyalar).toHaveLength(1);
  });

  it('kardeşi VAR iken ⚪ = yanlış ölçülemedi', () => {
    const s = say(rapor());
    expect(yanlisAtlamalar(s, (k: string) => (k === 'IOS' ? ['/x/IOS'] : []))).toEqual([{ kardes: 'IOS', sayi: 1 }]);
    expect(yanlisAtlamalar(s, () => [])).toEqual([]);
  });

  it('hüküm: kardeş yok → ⚪ 2 (yeşil değil), satırda sayı', () => {
    const h = hukum(rapor(), 0, () => []);
    expect(h.kod).toBe(2);
    expect(h.satirlar.at(-1)).toBe(
      '⚪ jest: 2/6 geçti · kırık 0 · ⚪ ölçülemedi 2 (../Server yok 2 · ../IOS yok 1) · atlandı (başka sebep) 2 — yeşil değil',
    );
  });

  it('hüküm: kardeş VAR iken ⚪ → 🔴', () => {
    expect(hukum(rapor(), 0, () => ['/x']).kod).toBe(1);
  });

  it('hüküm: kırık · jest çıkışı ≠ 0 · 0 test → 🔴', () => {
    expect(hukum(rapor({ numFailedTests: 1 }), 1, () => []).kod).toBe(1);
    expect(hukum(rapor(), 1, () => []).kod).toBe(1);
    expect(hukum(rapor({ numTotalTests: 0 }), 0, () => []).kod).toBe(1);
  });

  it('hüküm: ⚪ yok, yalnız başka atlama → 🟢 (sayısı yazılır)', () => {
    const r = {
      ...rapor(),
      numTotalTests: 2,
      numPassedTests: 1,
      numPendingTests: 1,
      testResults: [
        {
          name: '/x/b.test.ts',
          assertionResults: [
            { status: 'pending', ancestorTitles: ['yerel sunucu'], title: 'U1', fullName: '' },
            { status: 'passed', ancestorTitles: [], title: 'düz', fullName: '' },
          ],
        },
      ],
    };
    expect(hukum(r, 0, () => [])).toEqual({
      kod: 0,
      satirlar: ['🟢 jest: 1/2 geçti · kırık 0 · ⚪ ölçülemedi 0 (../Server yok 0 · ../IOS yok 0) · atlandı (başka sebep) 1'],
    });
  });
});

describe('bu makine: kardeş klasör varsa onu okuyan testler ATLANMAZ', () => {
  for (const ad of ['Server', 'IOS'] as const) {
    it(`../${ad}`, () => {
      const w = sessiz();
      const k = kardes(ad);
      expect(k.var).toBe(kardesKlasorleri(ad).length > 0);
      expect(olcumlu(k) === it).toBe(k.var);
      expect(kosullu(k.var, ad) === it).toBe(k.var);
      w.mockRestore();
    });
  }
});
