/**
 * A-22 · SÖZLEŞME — RN dilimi iki kaynağa karşı ölçülür, ikisi de SALT OKUNUR
 * (`git show <ref>:<yol>`; çalışma ağaçlarına dokunulmaz):
 *
 *   Server `origin/sk` — rota bağları, controller'ın OKUDUĞU gövde alanları,
 *     servis arayüzlerinin alanları (çözücünün istediği her alan orada VAR mı;
 *     örnek girdi o alanların aynısı mı), katalog değerleri, kırılım formülü,
 *     kazanım kuralı, Hunt eşikleri (`STREAK_LEVEL_2`, `REWARD_TABLE` Normal).
 *   iOS `origin/sk` — model alan adları (`let`), `CodingKeys` (`saat`), EN
 *     yedek tabloları, `AvDefteriAynasi`, dil tablosu (`dil/cikar.mjs --dogrula`).
 *
 * Kaynak okunamazsa o blok ATLANIR ve adı "ölçülemedi" der — yeşil sayılmaz
 * (nöbet `nobet.sh` bunu ⚪ yazar). Yollar ortam değişkeniyle değişir:
 * SK_SERVER_DIR · SK_SERVER_REF · SK_IOS_DIR · SK_IOS_REF.
 */
jest.mock('../../../../services/apiClient', () => ({
  apiClient: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));

import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../../tools/jest/altSurec';
import { apiClient } from '../../../../services/apiClient';
import * as servis from '../servis';
import {
  huntBildirimSonucuCoz,
  huntDurumuCoz,
  seferDurumuCoz,
  seferGonderSonucuCoz,
  seferKalibrasyonSonucuCoz,
  seferToplamaSonucuCoz,
} from '../tipler';
import { AV_DEFTERI_AYNASI, YUZ_BOLEN, seferEUygunMu } from '../cekirdek';
import { huntDurumuHam, kalibrasyonHam, kalibrasyonSonucuHam, seferDurumuHam, KATALOG_HAM } from '../__ornek__/ornek';
import en from '../dil/en.json';
import { DIL_TABLOSU, cogulTf } from '../dil';
import { kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';
const { cogulMetinleri } = require('../../../../../tools/jest/cogulMetin');

// Kök + ref filo env'inden (`kardesKaynak`, Blok 162).
const { kok: SERVER, ref: SERVER_REF } = kardesKaynak('Server');
const { kok: IOS, ref: IOS_REF } = kardesKaynak('IOS');

const goster = (repo: string, ref: string, yol: string): string | null => {
  try {
    return execFileSync('git', ['-C', repo, 'show', `${ref}:${yol}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 32 * 1024 * 1024,
    });
  } catch {
    return null;
  }
};
const S = (yol: string) => goster(SERVER, SERVER_REF, yol);
const I = (yol: string) => goster(IOS, IOS_REF, yol);

/** `export interface Ad [extends …] { readonly a: …; b?: … }` → alan adları. */
const arayuzAlanlari = (kaynak: string, ad: string): string[] => {
  const m = kaynak.match(new RegExp(`export interface ${ad}\\b[^{]*\\{([\\s\\S]*?)\\n\\}`));
  if (!m) throw new Error(`arayüz yok: ${ad}`);
  return [...m[1].matchAll(/^\s*(?:readonly\s+)?(\w+)\??:/gm)].map(x => x[1]);
};
/** Swift `struct Ad … { let a: … }` → `let` adları (hesaplanan `var` sayılmaz). */
const structAlanlari = (kaynak: string, ad: string): string[] => {
  const bas = kaynak.search(new RegExp(`struct ${ad}\\b`));
  if (bas < 0) throw new Error(`struct yok: ${ad}`);
  const govde = kaynak.slice(kaynak.indexOf('{', bas) + 1, kaynak.indexOf('\n}', bas));
  return [...govde.matchAll(/^\s{4}let (\w+):/gm)].map(x => x[1]);
};

/** Çözücünün ZORUNLU tuttuğu alanlar: her biri tek tek silinince çözüm düşüyorsa. */
const zorunlular = (ham: Record<string, unknown>, coz: (v: unknown) => unknown): string[] =>
  Object.keys(ham).filter(k => {
    const eksik = { ...ham };
    delete eksik[k];
    return coz(eksik) === null;
  });

const sirala = (a: string[]) => [...a].sort();

// ── Her zaman: depodaki Server rota tablosu ────────────────────────────────

test('yedi çağrının yedisi de Server rota tablosunda (server-rotalar.json)', async () => {
  const tablo: { rotalar: { key: string }[] } = require('../../../../services/__contract__/server-rotalar.json');
  const anahtarlar = new Set(tablo.rotalar.map(r => r.key));
  const api = apiClient as unknown as Record<'get' | 'post' | 'delete', jest.Mock>;
  const cagri: string[] = [];
  for (const m of ['get', 'post', 'delete'] as const) {
    api[m].mockImplementation(async (yol: string) => {
      cagri.push(`${m.toUpperCase()} ${yol.replace(/\/\d+$/, '/{}')}`);
      return { error: { status: 500 } };
    });
  }
  await servis.seferDurumuOku();
  await servis.seferGonder('u', 4);
  await servis.seferTopla('s');
  await servis.seferKalibrasyonYatir();
  await servis.huntDurumuOku();
  await servis.huntBildir({ slot: 1, hedefTuru: 'ITEM', hedefKodu: 'X', categoryId: null, ilkMesafe: '1' });
  await servis.huntBirak(1);
  expect(cagri).toEqual([
    'GET /sefer/durum',
    'POST /sefer/gonder',
    'POST /sefer/topla',
    'POST /sefer/kalibrasyon',
    'GET /hunt/durum',
    'POST /hunt/bildir',
    'DELETE /hunt/{}',
  ]);
  for (const c of cagri) expect([c, anahtarlar.has(c)]).toEqual([c, true]);
});

// ── Server (canlı kaynak) ──────────────────────────────────────────────────

const appTs = S('src/app.ts');
kosulluBlok(!!appTs, 'Server')(`Server ${SERVER_REF} (${appTs ? 'okundu' : 'ÖLÇÜLEMEDİ'})`, () => {
  const seferRoute = S('src/features/sefer/sefer.route.ts')!;
  const huntRoute = S('src/features/hunt/hunt.route.ts')!;
  const seferCtrl = S('src/features/sefer/sefer.controller.ts')!;
  const huntCtrl = S('src/features/hunt/hunt.controller.ts')!;
  const seferSrv = S('src/features/sefer/sefer.service.ts')!;
  const seferHesap = S('src/features/sefer/sefer.hesap.ts')!;
  const seferIcerik = S('src/features/sefer/sefer.icerik.ts')!;
  const seferKalib = S('src/features/sefer/sefer.kalibrasyon.ts')!;
  const huntSrv = S('src/features/hunt/hunt.service.ts')!;

  test('rota bağları: /sefer ve /hunt bayraksız bağlı; üçer uç', () => {
    expect(appTs).toMatch(/app\.use\('\/sefer', seferRouter\)/);
    expect(appTs).toMatch(/app\.use\('\/hunt', huntRouter\)/);
    expect(seferRoute).toMatch(/router\.get\('\/durum'/);
    expect(seferRoute).toMatch(/router\.post\('\/gonder'/);
    expect(seferRoute).toMatch(/router\.post\('\/topla'/);
    expect(seferRoute).toMatch(/router\.post\('\/kalibrasyon', postSeferKalibrasyonHandler\)/);
    expect(huntRoute).toMatch(/router\.get\('\/durum'/);
    expect(huntRoute).toMatch(/router\.post\('\/bildir'/);
    expect(huntRoute).toMatch(/router\.delete\('\/:slot'/);
  });

  test('gövde: RN\'nin gönderdiği alanlar = controller\'ın OKUDUĞU alanlar', async () => {
    const api = apiClient as unknown as Record<'get' | 'post' | 'delete', jest.Mock>;
    const govdeler: Record<string, string[]> = {};
    api.post.mockImplementation(async (yol: string, govde: Record<string, unknown>) => {
      govdeler[yol] = Object.keys(govde);
      return { error: { status: 500 } };
    });
    await servis.seferGonder('u', 4);
    await servis.seferTopla('s');
    await servis.huntBildir({ slot: 1, hedefTuru: 'ITEM', hedefKodu: 'X', categoryId: null, ilkMesafe: '1' });

    const seferOkunan = [...seferCtrl.matchAll(/gövdeden(?:Metin|Sayi)\(req\.body, '(\w+)'\)/g)].map(m => m[1]);
    expect(sirala([...govdeler['/sefer/gonder'], ...govdeler['/sefer/topla']])).toEqual(sirala(seferOkunan));
    const huntOkunan = [...huntCtrl.matchAll(/(?:sayi|metin|alan)\(govde, '(\w+)'\)/g)].map(m => m[1]);
    expect(sirala(govdeler['/hunt/bildir'])).toEqual(sirala(huntOkunan));
    // Tel adı `saat` (iOS `CodingKeys` ayrımı), tam sayı kapısı sunucuda.
    expect(seferCtrl).toMatch(/gövdedenSayi\(req\.body, 'saat'\)/);
    // Mesafe DİZE gider: sunucu `metin()` ile okur.
    expect(huntCtrl).toMatch(/ilkMesafe: metin\(govde, 'ilkMesafe'\)/);
  });

  test('cevap: örnek girdi Server arayüzünün AYNISI; çözücünün istediği her alan Server\'da VAR', () => {
    // KARAR 128: `kalibrasyon` Server arayüzünde İSTEĞE BAĞLI (bayrak kapalıyken alan yok).
    const durum = seferDurumuHam({ kalibrasyon: kalibrasyonHam(1, { hedefBasamak: 2, atilan: 12, hedef: 150 }) });
    const satir = durum.acik[0] as Record<string, unknown>;
    const kirilim = satir.kirilim as Record<string, unknown>;
    // Controller `katalog`u durumun yanına ekler (`...durum, katalog: {...}`).
    expect(seferCtrl).toMatch(/\.\.\.durum,\s*katalog: \{\s*kimlik: SEFER_KIMLIK,\s*pencereler: SEFER_PENCERELERI,\s*basamaklar: KALIBRASYON_BASAMAKLARI,\s*slotlar: SEFER_SLOTLARI,\s*metinler: SEFER_METINLERI,?\s*\}/);
    expect(sirala(Object.keys(durum))).toEqual(sirala([...arayuzAlanlari(seferSrv, 'SeferDurumu'), 'katalog']));
    expect(sirala(Object.keys(satir))).toEqual(sirala(arayuzAlanlari(seferSrv, 'SeferSatiri')));
    expect(sirala(Object.keys(kirilim))).toEqual(sirala(arayuzAlanlari(seferHesap, 'SeferKirilimi')));
    expect(sirala(Object.keys(KATALOG_HAM))).toEqual(['basamaklar', 'kimlik', 'metinler', 'pencereler', 'slotlar']);

    const sDurum = arayuzAlanlari(seferSrv, 'SeferDurumu').concat('katalog');
    for (const z of zorunlular(durum, seferDurumuCoz)) expect([z, sDurum.includes(z)]).toEqual([z, true]);

    const icerik = (ad: string) => [...arayuzAlanlari(seferIcerik, 'IcerikParcasi'), ...arayuzAlanlari(seferIcerik, ad)];
    const katalogCoz = (k: string) => (v: unknown) =>
      seferDurumuCoz({ ...durum, katalog: { ...KATALOG_HAM, [k]: [v] } });
    for (const [k, ad] of [['pencereler', 'SeferPenceresi'], ['basamaklar', 'KalibrasyonBasamagi'], ['slotlar', 'SeferSlotu']] as const) {
      const ornek = (KATALOG_HAM[k] as Record<string, unknown>[])[0];
      for (const z of zorunlular(ornek, katalogCoz(k))) expect([ad, z, icerik(ad).includes(z)]).toEqual([ad, z, true]);
    }

    expect(seferSrv).toMatch(/readonly kalibrasyon\?: KalibrasyonDurumu;/);
    expect(zorunlular(durum, seferDurumuCoz)).not.toContain('kalibrasyon');
    const kd = (durum as Record<string, unknown>).kalibrasyon as Record<string, unknown>;
    expect(sirala(Object.keys(kd))).toEqual(sirala(arayuzAlanlari(seferKalib, 'KalibrasyonDurumu')));
    expect(sirala(Object.keys(kd.pencere as object))).toEqual(sirala(arayuzAlanlari(seferKalib, 'KalibrasyonPenceresi')));
    expect(seferKalib).toMatch(/readonly pencere: KalibrasyonPenceresi \| null;/);
    const kalibCoz = (k: unknown) => seferDurumuCoz({ ...durum, kalibrasyon: k });
    expect(zorunlular(kd, kalibCoz)).toEqual(Object.keys(kd));
    expect(zorunlular(kd.pencere as Record<string, unknown>, p => kalibCoz({ ...kd, pencere: p }))).toEqual(Object.keys(kd.pencere as object));
    const yatir = kalibrasyonSonucuHam(2);
    expect(sirala(Object.keys(yatir))).toEqual(sirala(arayuzAlanlari(seferKalib, 'KalibrasyonYatirSonucu')));
    expect(zorunlular(yatir, seferKalibrasyonSonucuCoz)).toEqual(Object.keys(yatir));
    // Hata kodları: RN'nin adıyla eşlediği üç kod Server'da bu statülerle atılıyor.
    for (const [st, kod] of [[404, 'SEFER_KALIBRASYON_KAPALI'], [409, 'SEFER_KALIBRASYON_PENCERE_ACIK'], [409, 'SEFER_KALIBRASYON_TAVAN']] as const) {
      expect([kod, new RegExp(`new HttpError\\(${st}, [^\\n]*'${kod}'\\)`).test(seferKalib)]).toEqual([kod, true]);
    }
    // Gövdesiz: handler gövdeden alan okumaz.
    expect(seferCtrl.slice(seferCtrl.indexOf('postSeferKalibrasyonHandler'))).not.toMatch(/gövdeden(?:Metin|Sayi)\(req\.body/);

    const toplama = { seferId: 's', toplandi: true, tekrar: false, odenenP1x: 1 };
    expect(sirala(Object.keys(toplama))).toEqual(sirala(arayuzAlanlari(seferSrv, 'SeferToplamaSonucu')));
    expect(zorunlular(toplama, seferToplamaSonucuCoz)).toEqual(Object.keys(toplama));
    const gonder = { seferId: 's', donus: '2026-10-01T00:00:00Z', kirilim };
    expect(sirala(Object.keys(gonder))).toEqual(sirala(arayuzAlanlari(seferSrv, 'SeferGonderSonucu')));
    expect(zorunlular(gonder, seferGonderSonucuCoz)).toEqual(Object.keys(gonder));

    const hunt = huntDurumuHam();
    expect(sirala(Object.keys(hunt))).toEqual(sirala(arayuzAlanlari(huntSrv, 'HuntDurumu')));
    expect(sirala(Object.keys(hunt.slotlar[0]))).toEqual(sirala(arayuzAlanlari(huntSrv, 'HuntSatiri')));
    for (const z of zorunlular(hunt, huntDurumuCoz)) expect(arayuzAlanlari(huntSrv, 'HuntDurumu')).toContain(z);
    const bildirim = { slot: 1, hukum: 'BEDELSIZ', hakHarcandi: false };
    expect(sirala(Object.keys(bildirim))).toEqual(sirala(arayuzAlanlari(huntSrv, 'HuntBildirimSonucu')));
    expect(zorunlular(bildirim, huntBildirimSonucuCoz)).toEqual(Object.keys(bildirim));
    expect(huntSrv).toMatch(/export async function huntBirak\([^)]*\): Promise<\{ slot: number \}>/);
  });

  test('katalog DEĞERLERİ (örnek girdi) Server içeriğiyle aynı', () => {
    const blok = (ad: string) => {
      const b = seferIcerik.indexOf(`export const ${ad}`);
      return seferIcerik.slice(b, seferIcerik.indexOf('\n]', b));
    };
    const sayilar = (ad: string, alan: string) =>
      [...blok(ad).matchAll(new RegExp(`\\b${alan}: ([\\d_]+)`, 'g'))].map(m => Number(m[1].replace(/_/g, '')));
    expect(sayilar('SEFER_PENCERELERI', 'saat')).toEqual(KATALOG_HAM.pencereler.map(p => p.saat));
    expect(sayilar('SEFER_PENCERELERI', 'acilisSeriGunu')).toEqual(KATALOG_HAM.pencereler.map(p => p.acilisSeriGunu));
    for (const a of ['basamak', 'saatlikP1x', 'bedelP1x', 'zincirHedefi'] as const) {
      expect([a, sayilar('KALIBRASYON_BASAMAKLARI', a)]).toEqual([a, KATALOG_HAM.basamaklar.map(b => b[a])]);
    }
    expect(sayilar('SEFER_SLOTLARI', 'sira')).toEqual(KATALOG_HAM.slotlar.map(s => s.sira));
    // Kod adları: iOS dil anahtarları bunlarla kurulur (`sefer.road.<kod>` · `sefer.calibration.<kod>`).
    const kodlar = (ad: string) => [...blok(ad).matchAll(/\bkod: '(\w+)'/g)].map(m => m[1]);
    for (const k of kodlar('SEFER_PENCERELERI')) expect(en).toHaveProperty([`sefer.road.${k}.name`]);
    for (const k of kodlar('KALIBRASYON_BASAMAKLARI')) expect(en).toHaveProperty([`sefer.calibration.${k}.name`]);
  });

  test('kırılım formülü: tek floor, 100³ bölen; kazanım kuralı EARNED_ öneki', () => {
    expect(seferHesap).toMatch(/export const YUZ_BOLEN = 1_000_000;/);
    expect(YUZ_BOLEN).toBe(1_000_000);
    expect(seferHesap).toMatch(/Math\.floor\(\(taban \* g\.saat \* kYuz \* sYuz \* rYuz\) \/ YUZ_BOLEN\)/);
    const kazanim = S('src/features/user/item/kazanim.ts')!;
    expect(kazanim).toMatch(/export function kazanilmisMi\(a: string\): boolean \{\s*return a\.startsWith\('EARNED_'\);/);
    expect(seferEUygunMu('EARNED_DROP')).toBe(true);
  });

  test('Hunt eşikleri: STREAK_LEVEL_2 ve REWARD_TABLE Normal rankEnd', () => {
    const gorev = S('src/features/mission/mission.progress.service.ts')!;
    const isci = S('src/workers/lfa-leaderboard-reward.worker.ts')!;
    expect(Number(gorev.match(/const STREAK_LEVEL_2 = (\d+);/)![1])).toBe(AV_DEFTERI_AYNASI.seriSeviye2Gun);
    expect(Number(isci.match(/rankEnd: (\d+),\s*tierName: "Normal"/)![1])).toBe(AV_DEFTERI_AYNASI.tahtaEsyaSiraTavani);
  });
});

// ── iOS (canlı kaynak) ─────────────────────────────────────────────────────

const iosSeferServis = I('CryptoHighway/Service/BackendService/SeferService.swift');
kosulluBlok(!!iosSeferServis, 'IOS')(`iOS ${IOS_REF} (${iosSeferServis ? 'okundu' : 'ÖLÇÜLEMEDİ'})`, () => {
  const huntServis = I('CryptoHighway/Service/BackendService/HuntService.swift')!;
  const cekirdek = I('CryptoHighway/Components/LFAGame/Sefer/SeferCekirdegi.swift')!;
  const avCekirdek = I('CryptoHighway/Components/LFAGame/AvDefteri/AvDefteriCekirdegi.swift')!;

  test('model alan adları iOS `let`leriyle aynı (saat → saatSayisi dahil)', () => {
    const d = seferDurumuCoz(seferDurumuHam())!;
    expect(sirala(Object.keys(d))).toEqual(sirala(structAlanlari(iosSeferServis!, 'SeferDurumu')));
    expect(sirala(Object.keys(d.acik[0]))).toEqual(sirala(structAlanlari(iosSeferServis!, 'SeferSatiri')));
    expect(sirala(Object.keys(d.katalog))).toEqual(sirala(structAlanlari(iosSeferServis!, 'SeferKatalogu')));
    expect(sirala(Object.keys(d.katalog.pencereler[0]))).toEqual(sirala(structAlanlari(iosSeferServis!, 'SeferPenceresi')));
    expect(sirala(Object.keys(d.katalog.basamaklar[0]))).toEqual(sirala(structAlanlari(iosSeferServis!, 'SeferBasamagi')));
    expect(sirala(Object.keys(d.katalog.slotlar[0]))).toEqual(sirala(structAlanlari(iosSeferServis!, 'SeferSlotu')));
    expect(sirala(Object.keys(d.acik[0].kirilim))).toEqual(sirala(structAlanlari(cekirdek, 'SeferKirilimi')));
    // RN 433-R ← iOS d15911bd: kalibrasyon modelleri.
    const k = seferDurumuCoz(seferDurumuHam({ kalibrasyon: kalibrasyonHam(1, { hedefBasamak: 2, atilan: 12, hedef: 150 }) }))!.kalibrasyon!;
    expect(sirala(Object.keys(k))).toEqual(sirala(structAlanlari(iosSeferServis!, 'SeferKalibrasyonDurumu')));
    expect(sirala(Object.keys(k.pencere!))).toEqual(sirala(structAlanlari(iosSeferServis!, 'SeferKalibrasyonPenceresi')));
    const y = seferKalibrasyonSonucuCoz(kalibrasyonSonucuHam(2))!;
    expect(sirala(Object.keys(y))).toEqual(sirala(structAlanlari(iosSeferServis!, 'SeferKalibrasyonSonucu')));
    expect(iosSeferServis).toMatch(/Endpoint\(path: "\/sefer\/kalibrasyon", method: \.POST\)/);
    expect(iosSeferServis).toMatch(/case saatSayisi = "saat"/);
    expect(cekirdek).toMatch(/case saatSayisi = "saat"/);
    const h = huntDurumuCoz(huntDurumuHam())!;
    expect(sirala(Object.keys(h))).toEqual(sirala(structAlanlari(huntServis, 'HuntDurumu')));
    expect(sirala(Object.keys(h.slotlar[0]))).toEqual(sirala(structAlanlari(huntServis, 'HuntSatiri')));
  });

  test('AvDefteriAynasi sabitleri birebir', () => {
    expect(Number(avCekirdek.match(/static let seriSeviye2Gun = (\d+)/)![1])).toBe(AV_DEFTERI_AYNASI.seriSeviye2Gun);
    expect(Number(avCekirdek.match(/static let tahtaEsyaSiraTavani = (\d+)/)![1])).toBe(AV_DEFTERI_AYNASI.tahtaEsyaSiraTavani);
    expect(Number(avCekirdek.match(/static let gunlukHakSayisi = (\d+)/)![1])).toBe(AV_DEFTERI_AYNASI.gunlukHakSayisi);
  });

  test('EN yedek tabloları (SeferMetin/HuntMetin) = dil/en.json', () => {
    const yedek = (dosya: string) => {
      const k = I(dosya)!;
      return Object.fromEntries([...k.matchAll(/^\s+"([^"]+)": "((?:[^"\\]|\\.)*)",$/gm)].map(m => [m[1], m[2].replace(/\\"/g, '"')]));
    };
    const iosEn = { ...yedek('CryptoHighway/Components/Sefer/SeferMetin.swift'), ...yedek('CryptoHighway/Components/Hunt/HuntMetin.swift') };
    expect(Object.keys(iosEn)).toHaveLength(102); // iOS 5a22c9fd (X60): + sefer.row · hunt.row · iOS f39d1257 (437-I 55db974d): + sefer.reject.spent · .notGear · iOS d15911bd: + sefer.calibration.error.windowOpen · .top (433-I) · iOS 7a022985: + sefer.rate.perHour · iOS 156: − hunt.distance.places (çoğul) · iOS 178: − sefer.returned.body · sefer.calibration.counter (çoğul)
    // iOS 156: çoğul şablonlar `.stringsdict`te, kod yedeğinde değil → tablonun çoğul anahtarları karşılaştırma dışı.
    const cogul = new Set(
      ['Sefer', 'Hunt'].flatMap(t => Object.keys(cogulMetinleri(I(`CryptoHighway/Localization/en.lproj/${t}.stringsdict`) ?? ''))),
    );
    // iOS 178: + sefer.calibration.counter · sefer.returned.body (Sefer.stringsdict, Server SEFER_COGUL).
    expect([...cogul].filter(k => k in en).sort()).toEqual(['hunt.distance.places', 'sefer.calibration.counter', 'sefer.returned.body']);
    // Blok 179: `#one/#other` satırları stringsdict varyantıdır, kod yedeğinde yok (aşağıdaki çoğul testi ölçer).
    const enDuz = Object.fromEntries(Object.entries(en).filter(([k]) => !cogul.has(k) && !k.includes('#')));
    // RN'in iOS'tan önce uyguladığı satırlar (tools/dil-ustune.mjs) yedeğe de aynı
    // biçimde uygulanır: fark yalnız bilinen, kendiliğinden kapanan satır olabilir.
    const ustune = execFileSync(
      process.execPath,
      ['--input-type=module', '-e',
        `import { ustuneUygula } from ${JSON.stringify(path.resolve(__dirname, '../../../../../tools/dil-ustune.mjs'))};` +
        'const t = { en: JSON.parse(process.argv[1]) }; ustuneUygula("sefer", t); process.stdout.write(JSON.stringify(t.en));',
        JSON.stringify(iosEn)],
      { encoding: 'utf8' },
    );
    expect(JSON.parse(ustune)).toEqual(enDuz);
  });

  test('dil tablosu üreticisi: --dogrula 🟢 (iOS .strings ile birebir)', () => {
    const cikti = execFileSync(
      process.execPath,
      [path.resolve(__dirname, '../dil/cikar.mjs'), '--ios-repo', IOS, '--ref', IOS_REF, '--dogrula'],
      { encoding: 'utf8' },
    );
    expect(cikti).toMatch(/🟢/);
  });

  // RN Blok 179 ← iOS 178/185: Sefer/Hunt `.stringsdict` çoğulları tabloda `anahtar#one` · `#other`
  // (iOS varyantlarıyla birebir); `cogulTf` kategoriyi SAYIDAN seçer (iOS `SeferMetin.cogul`).
  test('çoğul satırları: tablo #one/#other = iOS stringsdict varyantları · cogulTf sayıdan seçer', () => {
    for (const dil of ['en', 'tr'] as const) {
      for (const t of ['Sefer', 'Hunt']) {
        const sozluk = I(`CryptoHighway/Localization/${dil}.lproj/${t}.stringsdict`) ?? '';
        const one = cogulMetinleri(sozluk, { kategori: 'one' });
        const other = cogulMetinleri(sozluk);
        for (const k of Object.keys(other)) {
          expect([dil, k, DIL_TABLOSU[dil][`${k}#one`], DIL_TABLOSU[dil][`${k}#other`]]).toEqual([dil, k, one[k], other[k]]);
        }
      }
    }
    expect(DIL_TABLOSU.en['sefer.returned.body#one']).toBeDefined(); // vakum: iOS 178 çoğulu tabloda
    expect(cogulTf('sefer.returned.body', 1, 1)).toBe('1 hour without it. This is what the absence paid.');
    expect(cogulTf('sefer.returned.body', 4, 4)).toBe('4 hours without it. This is what the absence paid.');
    expect(cogulTf('sefer.calibration.counter', 1, 0, 1)).toBe('0 / 1 chain');
  });
});
