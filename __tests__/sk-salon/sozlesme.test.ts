/// <reference types="node" />
/**
 * A-21 · salon sözleşmesi — Android'in yeniden yazdığı her sabit Server ve
 * iOS'un KENDİ kaynağına karşı ölçülür.
 *
 *   1. Her koşuda: kod ↔ `sozlesme/ayna.json` (Server + iOS `origin/sk`ten donmuş).
 *   2. Kaynak depolar yanındaysa: `ayna.json` ↔ canlı Server/iOS (`uret.mjs --dogrula`)
 *      ve dil tablosu ↔ iOS `Localizable.strings` (`dil/uret.mjs --dogrula`).
 *      Depo yoksa test ATLANIR (atlandı = ölçülemedi; yeşil sayılmaz).
 *   3. Rota kaydı: A-13 kancası temiz (`kayitDenetimi` = []), sayı 31/47.
 *   4. Servis gövdeleri Server'ın okuduğu alanlarla aynı.
 */
import * as fs from 'fs';
import * as path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../tools/jest/altSurec';

jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
const mockPost = jest.fn();
const mockGet = jest.fn();
// RN-2: `kayit.ts` 12 grubu yükler → mağaza › `caravan.service` açılışta `new ApiClient`; sahte yalnız sınıfı yüklenebilir kılar (davranış yok).
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: { post: (...a: unknown[]) => mockPost(...a), get: (...a: unknown[]) => mockGet(...a) },
}));

import ayna from '../../src/sk/ekranlar/salon/sozlesme/ayna.json';
import en from '../../src/sk/ekranlar/salon/dil/en.json';
import tr from '../../src/sk/ekranlar/salon/dil/tr.json';
import { BANT_KUYRUK_MS, DURUS_ADI, DURUS_ANAHTARI, DURUS_DOKTRINI, DURUS_IMZASI_ANAHTARI, KUSURSUZ_PENCERESI_MS, VURUS_PENCERESI_MS } from '../../src/sk/ekranlar/salon/dovus';
import {
  ACIK_ESIK,
  BANT_YESILI,
  CELIK_KOYU,
  CELIK_NOTR,
  FIIL_MENEKSE,
  HAT_DOKTRINI,
  HAT_DUNYASI,
  HAT_DUNYA_CUMLESI,
  HAT_KODLARI,
  HAT_RENGI,
  HAT_UNVANI,
  KUSANMA_ANAHTARLARI,
  MERDIVEN_MANTRASI,
  USTA_ESIK,
} from '../../src/sk/ekranlar/salon/kimlik';
import { SIFIR } from '../../src/sk/ekranlar/salon/dil';
import { DOVUS_FIILLERI } from '../../src/sk/ekranlar/salon/tipler';
import { SALON_BAYRAKLARI } from '../../src/sk/ekranlar/salon/oyunlar';
import { VITRIN_TABANI } from '../../src/sk/ekranlar/salon/durum';
import { TOREN_GUNU_ANAHTARI } from '../../src/sk/ekranlar/salon/DojoEviEkrani';
import { kosuBaslat, kosuBitir, vitrinKaydet } from '../../src/sk/ekranlar/salon/servis';
import { rotalar } from '../../src/sk/ekranlar/salon/rotalar';
import { kayitDenetimi, skGruplari } from '../../src/sk/ekranlar/kayit';
import { YOL_TABANI, tabloyaBindir } from '../../src/sk/kabuk/yol';
import { kosulluBlok, kardesKaynak } from '../../tools/jest/kardesDepo';

const SALON = path.resolve(__dirname, '../../src/sk/ekranlar/salon');
const hex = (h: string) => h.replace('#', '').toUpperCase();
const ios = ayna.ios as Record<string, any>;
const server = ayna.server as Record<string, any>;

describe('kod ↔ Server (ayna.json)', () => {
  it('yargı pencereleri ve bant kuyruğu sunucu kata.sim ile aynı (iOS da aynı)', () => {
    expect(VURUS_PENCERESI_MS).toBe(server.yargi.HIT_WINDOW_MS);
    expect(KUSURSUZ_PENCERESI_MS).toBe(server.yargi.PERFECT_WINDOW_MS);
    expect(BANT_KUYRUK_MS).toBe(server.yargi.TAPE_TAIL_GRACE_MS);
    expect([VURUS_PENCERESI_MS, KUSURSUZ_PENCERESI_MS]).toEqual([ios.yargi.hitWindowMs, ios.yargi.perfectWindowMs]);
    expect([...DOVUS_FIILLERI].sort()).toEqual([...server.fiiller].sort());
  });

  it('salonun okuduğu her bayrak Server kaydında VAR', () => {
    for (const b of [...SALON_BAYRAKLARI, server.FIGHTARENA_FLAG]) expect([b, server.bayraklar[b]]).toEqual([b, true]);
  });

  it('yanıt tiplerinin alanları Server arayüzleriyle birebir (tipler.ts kaynağından)', () => {
    const kaynak = fs.readFileSync(path.join(SALON, 'tipler.ts'), 'utf8');
    const alanlar = (ad: string) => {
      const tekSatir = new RegExp(`export type ${ad} = \\{([^\\n]*)\\};`).exec(kaynak);
      if (tekSatir) return tekSatir[1].match(/([a-zA-Z]+)\??:/g)!.map(s => s.replace(/\??:$/, '')).sort();
      const m = new RegExp(`export type ${ad} = \\{([\\s\\S]*?)\\n\\};`).exec(kaynak);
      if (!m) throw new Error(`tip yok: ${ad}`);
      const govde = m[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      return [...govde.matchAll(/^ {2}([a-zA-Z]+)\??:/gm)].map(x => x[1]).sort();
    };
    const esle: [string, string][] = [
      ['Kata', 'KataDefinition'],
      ['EvKatasi', 'FightArenaHomeKata'],
      ['ArenaEvi', 'FightArenaHomeResult'],
      ['KosuBasladi', 'FightArenaStartResult'],
      ['KosuBitti', 'FightArenaFinishResult'],
      ['AcilanKata', 'FightUnlockedKata'],
    ];
    for (const [biz, onlar] of esle) expect([biz, alanlar(biz)]).toEqual([biz, [...server.alanlar[onlar]].sort()]);
    expect(alanlar('KozmetikMakbuz')).toEqual([...server.kozmetikMakbuzu].sort());
    expect(VITRIN_TABANI).toBe(server.SHOWCASE_BASE_SLOTS);
    expect(server.vitrinYaniti).toEqual(['badge', 'items']);
    expect(server.tmeEvi).toEqual(['available', 'streakDays']);
  });

  it('istek gövdeleri Server rotasının okuduğu alanlar (vitrin `.strict()`)', async () => {
    mockPost.mockResolvedValue({ data: {}, error: undefined });
    await kosuBaslat('kata_01');
    await kosuBitir('run-1', [{ tMs: 10, verb: 'STRIKE' }]);
    await vitrinKaydet(['a', 'b']);
    const govdeler = mockPost.mock.calls.map(c => [c[0], Object.keys(c[1] as object).sort()]);
    expect(govdeler).toEqual([
      ['/fight-arena/run/start', [...server.kosuGovdeleri[0]].sort()],
      ['/fight-arena/run/finish', [...server.kosuGovdeleri[1]].sort()],
      ['/showcase', [...server.vitrinGovdesi].sort()],
    ]);
  });
});

describe('kod ↔ iOS (ayna.json)', () => {
  it('kimlik hatları: kodlar, unvanlar, doktrin, renkler, dünya adları', () => {
    expect(HAT_KODLARI).toEqual(ios.hatKodlari);
    expect(HAT_UNVANI).toEqual(ios.hatUnvani);
    expect(HAT_DOKTRINI).toEqual(ios.hatDoktrini);
    expect(Object.fromEntries(Object.entries(HAT_RENGI).map(([k, v]) => [k, hex(v)]))).toEqual(ios.hatRengi);
    expect(HAT_DUNYASI).toEqual(ios.hatDunyasi);
    expect(HAT_DUNYA_CUMLESI).toEqual(ios.hatDunyaCumlesi);
    expect(MERDIVEN_MANTRASI).toBe(ios.merdivenMantrasi);
  });

  it('duruşlar ve eşikler, anahtar adları (cihaz deposu iOS ile aynı adla)', () => {
    expect(DURUS_ADI).toEqual(ios.durusAdi);
    expect(DURUS_DOKTRINI).toEqual(ios.durusDoktrini);
    // iOS 171/185: imza tablodan (`fight.stance.style.*`) — RN aynı anahtarı okur; EN değeri iOS'unki.
    expect(DURUS_IMZASI_ANAHTARI).toEqual(ios.durusImzasiAnahtari);
    expect(Object.fromEntries(Object.entries(DURUS_IMZASI_ANAHTARI).map(([d, k]) => [d, (en as Record<string, string>)[k]]))).toEqual(ios.durusImzasi);
    expect(DURUS_ANAHTARI).toBe(ios.durusAnahtari);
    expect([ACIK_ESIK, USTA_ESIK]).toEqual([ios.acikEsik, ios.ustaEsik]);
    expect(KUSANMA_ANAHTARLARI).toEqual(ios.kusanmaAnahtarlari);
    expect(TOREN_GUNU_ANAHTARI).toBe(ios.torenGunuAnahtari);
  });

  // RN Blok 179 ← iOS 171/185: Fight Arena ekranlarının tablodan okuduğu HER anahtar RN salon tablosunda
  // (yani RN kodu da okuyor): çip · tören istatistiği · yargı · imza · KUŞANILI. Sabit EN kalmaz.
  it('Fight Arena: iOS ekranlarının okuduğu her anahtar RN salon kodunda da okunur (EN + TR)', () => {
    expect(ios.dovusAnahtarlari.length).toBeGreaterThanOrEqual(10);
    const eksik = (ios.dovusAnahtarlari as string[]).filter(k => !(k in en) || !(k in tr));
    expect(eksik).toEqual([]);
  });

  it('ZERO LAW glifleri ve nötr renkler', () => {
    // ZeroLaw durum sözü ekranın dilinde (iOS KARAR 58 b · 61 a); `jest.mock('i18next')` dili taşır.
    const i18n = jest.requireMock('i18next') as { language: string };
    for (const dil of ['en', 'tr'] as const) {
      i18n.language = dil;
      expect([SIFIR.henuzDegil, SIFIR.isaretlenmedi]).toEqual([ios.sifir.notYet[dil], ios.sifir.unmarked[dil]]);
    }
    i18n.language = 'en';
    expect([CELIK_NOTR, CELIK_KOYU, BANT_YESILI, FIIL_MENEKSE].map(hex)).toEqual([
      ios.renkler.celikNotr,
      ios.renkler.celikKoyu,
      ios.renkler.bandYesili,
      ios.renkler.fiilMenekse,
    ]);
  });

  it('dil tablosu: iki dilde aynı anahtarlar, boş değer yok', () => {
    expect(Object.keys(tr).sort()).toEqual(Object.keys(en).sort());
    for (const v of [...Object.values(en), ...Object.values(tr)]) expect((v as string).length).toBeGreaterThan(0);
  });
});

describe('rota kaydı (A-13 kancası)', () => {
  it('kayıt temiz: çift yol/ekran yok, fightArena devralınıyor, her rota kayıtlı', () => {
    expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
    expect(rotalar.devralir).toEqual(['fightArena']);
    expect(Object.keys(rotalar.yollar).sort()).toEqual(['dojoHome', 'fightArena', 'games', 'showcaseManagement', 'stanceChamber', 'trueMind']);
    for (const e of rotalar.ekranlar) expect(e.ad.startsWith('SkSalon')).toBe(true);
  });

  it('salon bindirilince taban 27/63 → 32/58 (fightArena zaten ekrandı; RN-7: +6 kabuk 2 boş kökü; birlesim-6: +dailyQuests +4 Train; sk-rn-sk-streak: +skStreak; Blok 147: +trueMind; X151: +openSourceLicenses taban ekranı → 28/63 → 33/58)', () => {
    const sayi = (t: Record<string, unknown>) => {
      const v = Object.values(t);
      const bos = v.filter(h => h && typeof h === 'object' && 'bos' in (h as object)).length;
      return [v.length - bos, bos];
    };
    expect(sayi(YOL_TABANI)).toEqual([28, 63]);
    // Blok 147: + trueMind (TRUE MIND çipi Activity kartına kayar; boş kökten çıktı).
    expect(sayi(tabloyaBindir(YOL_TABANI, { salon: rotalar }))).toEqual([33, 58]);
  });
});

// ── Canlı kaynak (depolar yanındaysa) ────────────────────────────────────
// Kök filo env'inden (`kardesKaynak`, Blok 162); ref'i üreteç (`salon/sozlesme/uret.mjs`) aynı kuralla okur.
const SERVER = kardesKaynak('Server').kok;
const IOS = kardesKaynak('IOS').kok;
const canli = fs.existsSync(path.join(SERVER, '.git')) && fs.existsSync(path.join(IOS, '.git'));
const kos = (betik: string) => {
  try {
    return { kod: 0, cikti: execFileSync('node', [betik, '--dogrula'], { encoding: 'utf8', stdio: 'pipe' }) };
  } catch (e: any) {
    return { kod: e.status as number, cikti: `${e.stdout ?? ''}${e.stderr ?? ''}` };
  }
};

kosulluBlok(canli, 'Server', 'IOS')(`canlı Server @ ${kardesKaynak('Server').ref} + iOS @ ${kardesKaynak('IOS').ref} (${SERVER} · ${IOS})`, () => {
  it('ayna.json bugünkü kaynakla aynı', () => {
    expect(kos(path.join(SALON, 'sozlesme/uret.mjs'))).toEqual({ kod: 0, cikti: expect.stringContaining('🟢') });
  });
  it('dil tablosu bugünkü iOS Localizable.strings ile aynı', () => {
    expect(kos(path.join(SALON, 'dil/uret.mjs'))).toEqual({ kod: 0, cikti: expect.stringContaining('🟢') });
  });
});
