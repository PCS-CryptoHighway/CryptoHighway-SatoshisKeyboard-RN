/**
 * R-14 · P14 `zamana-yayma` «Valuation pace» (TRAIN-ESLIK dalga 2) — iOS `SKKalipZamanaYaymaP14` + `SKP14Parcalari` +
 * `SKP14Kosu` + `SKP14Karnesi` ikizine ve Server'a çivili.
 *   Y1 iOS kaynağı (`git show`): kurulum sabit adları · bölge ve not ham değerleri · plan rolleri · bölge rengi yargısız ·
 *      iOS P14 dosyalarındaki HER `sk.train.p14.*` sözü RN P14 dosyalarında · kilit sırası · kare 3 ve karne satır sırası ·
 *      sayaç evreleri · özet sırası · istek gövdesi alanları.
 *   Y2 Server: P14 `zamana-yayma` + `denetimli` (K3: START kapalı); sabitler → kurulum; START gövdesi = `P14KarariSemasi`,
 *      önizleme sorgusu = `P14OnizlemeSorgusuSemasi`. Fikstür = Server'ın KENDİ işlevleri (`p14Kalibi` · `p14Onizlemesi` ·
 *      `p14GorunurDurum` · `p14Karnesi`) gerçek vektörde (C-P14, 12 sefer; `karne/train-r14/fikstur.ts`, Server'ın tsx'i):
 *      her cevap üretilmiş okuyucudan geçer; 11 karnenin her biri önde/fark/ucuz adım/void satırına doğru çevrilir.
 *   Y3 görünüm: kurulum (segmentler sabitten, kilit sırası, önizleme 400 ms, gösterge şeridi, özet, START gövdesi, ret
 *      satırları) · koşan sefer (başlık, STEP, tablo + PICK, LIVE, fark, canlısız «—», OFFLINE satırı, defter, grafik, LEAVE) ·
 *      TR · karne bölümü (önde DÜZ / HIZLI / berabere, nakit tükendi, VOID/kayıttan, boş hâl).
 *   Y4 doktrin: P14 dosyalarında istek yolu, `* 100` / `/ 100`, pay eğrisi sabitleri, zarar/amber rengi yok.
 *   Y5 kayıt: P14 karne bölümü bağlı; START P14'ü açmaz (denetimli).
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'adres_yok', isConnected: false, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));
const mockGrafik: { p: Array<Record<string, unknown>> } = { p: [] };
jest.mock('../grafik/TrainGrafigi', () => ({
  TrainGrafigi: (p: Record<string, unknown>) => { mockGrafik.p.push(p); return null; },
}));
const mockBesleme: { hal: string } = { hal: 'canli' };
jest.mock('../../../terminal/SkPazarListesi', () => ({
  useTerminalBesleme: () => ({ hal: mockBesleme.hal, fiyat: null, yasMs: null }),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as P from '../kalip/zamanaYayma/p14Sunum';
import { piyasaFiyati, usd } from '../kalip/zamanaYayma/sunum';
import { KalipZamanaYayma } from '../kalip/zamanaYayma';
import { ONIZLEME_ERTELEMESI_MS } from '../kalip/zamanaYayma/P06';
import { P14Karnesi } from '../kalip/zamanaYayma/P14Parcalar';
import { gorunurOku, karneOku, onizlemeOku } from '../tipler/zamana-yayma';
import type { KalipBaglami } from '../kalip/kayit';
import { dersOynanirMi, para, pnl } from '../bicim';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import type { OnizlemeSorgusu, TrainHatasi } from '../servis';
import type { DersDetay, HamNesne, Sefer, Tur } from '../tipler';
import type { P14GorunurDurum, P14Karnesi as P14KarneDto, P14OnizlemeDto } from '../sozlesme/sunucu';

const D = path.resolve(__dirname, '..');
const RN_KOK = path.resolve(D, '../../../..');
const IOS = kardesKaynak('IOS');
const SERVER = kardesKaynak('Server');
const git = (k: { kok: string; ref: string }, yol: string): string | null => {
  const r = spawnSync('git', ['-C', k.kok, 'show', `${k.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const serverVar = spawnSync('git', ['-C', SERVER.kok, 'rev-parse', '--git-dir']).status === 0;
const olcumlu = (kosul: boolean, ad: string) => (baslik: string, f: () => Promise<void> | void) =>
  (kosul ? it : it.skip)(`${baslik}${kosul ? '' : ` — ⚪ ölçülemedi (${ad} yok)`}`, async () => { await f(); });
const dilde = (d: 'en' | 'tr') => { (i18next as { language: string }).language = d; };
const EN = JSON.parse(fs.readFileSync(path.join(D, 'dil/en.json'), 'utf8')) as Record<string, string>;
const TR = JSON.parse(fs.readFileSync(path.join(D, 'dil/tr.json'), 'utf8')) as Record<string, string>;
const IOS_DOSYALAR = {
  kalip: 'CryptoHighway/SK/Train/Kalip/SKKalipZamanaYaymaP14.swift',
  parca: 'CryptoHighway/SK/Train/SKP14Parcalari.swift',
  kosu: 'CryptoHighway/SK/Train/SKP14Kosu.swift',
  karne: 'CryptoHighway/SK/Train/SKP14Karnesi.swift',
};
const ios = (a: keyof typeof IOS_DOSYALAR): string => git(IOS, IOS_DOSYALAR[a])!;
const RN_P14 = ['p14Sunum.ts', 'P14.tsx', 'P14Parcalar.tsx'].map(f => fs.readFileSync(path.join(D, 'kalip/zamanaYayma', f), 'utf8'));
/** iOS gövdesinde anahtarların ilk geçiş sırası. */
const sira = (kaynak: string, anahtarlar: string[]) => anahtarlar.map(a => kaynak.indexOf(`"${a}"`));
const artan = (xs: number[]) => xs.every((x, i) => x >= 0 && (i === 0 || x > xs[i - 1]));

// ── Server fikstürü (Server'ın kendi işlevleri, gerçek vektör) ─────────────────

type Sefer14 = { ad: string; onizleme: P14OnizlemeDto; gorunur: P14GorunurDurum; gorunurCanlisiz: P14GorunurDurum; karne: P14KarneDto };
type Fikstur = { sabitler: DersDetay['sabitler']; sonucCumleleri: { en: Record<string, string>; tr: Record<string, string> }; seferler: Sefer14[]; acilmayan: Array<{ ad: string }>; gostergesiz: P14OnizlemeDto; kurulum: P14OnizlemeDto };
const SERVER_YOLLARI = ['src/features/sk-train', 'tests/sk/train/vektorler/p14.json', 'src/content/sk/train/dersler/p14.json'];
/** Server kökünün çalışma ağacı ref'teki P14 kaynaklarıyla aynıysa fikstürü onun tsx'iyle üretir; değilse `null` (ölçülemedi). */
const fiksturUret = (): Fikstur | null => {
  if (!serverVar) return null;
  if (spawnSync('git', ['-C', SERVER.kok, 'diff', '--quiet', SERVER.ref, '--', ...SERVER_YOLLARI]).status !== 0) return null;
  const tsx = path.join(SERVER.kok, 'node_modules/.bin/tsx');
  if (!fs.existsSync(tsx)) return null;
  const r = spawnSync(tsx, [path.join(RN_KOK, 'karne/train-r14/fikstur.ts')], { cwd: SERVER.kok, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 90_000 });
  return r.status === 0 ? (JSON.parse(r.stdout) as Fikstur) : null;
};
const F = fiksturUret();
const fiksturVar = F !== null;
const sefer = (ad: string): Sefer14 => F!.seferler.find(s => s.ad === ad)!;

// ── Y1 · iOS kaynağı ──────────────────────────────────────────────────────

describe('Y1 iOS kaynağı', () => {
  olcumlu(iosVar, 'iOS')(`iOS P14 dosyalarındaki her sk.train.p14.* sözü RN P14 dosyalarında ve katalogda (iOS ${IOS.ref})`, () => {
    const iosAnahtar = new Set(Object.keys(IOS_DOSYALAR).flatMap(a => [...ios(a as keyof typeof IOS_DOSYALAR).matchAll(/"(sk\.train\.p14\.[\w.]+)"/g)].map(m => m[1])));
    expect(iosAnahtar.size).toBeGreaterThan(50);
    const rn = RN_P14.join('\n');
    // Dinamik anahtarlar RN'de şablonla kurulur (`bolge.${b}`, `defter.not.${n}`): kök + her ek ham değer olarak.
    const rnde = (k: string) => rn.includes(`'${k}'`)
      || (/^sk\.train\.p14\.bolge\./.test(k) && rn.includes('sk.train.p14.bolge.${b}'))
      || (/^sk\.train\.p14\.defter\.not\./.test(k) && rn.includes('sk.train.p14.defter.not.${n}'));
    const eksik = [...iosAnahtar].filter(k => !rnde(k) && !(k === 'sk.train.p14.defter.sayac'));
    expect(eksik).toEqual([]);
    for (const k of iosAnahtar) { expect(EN[k] ?? EN[`${k}#other`]).toBeDefined(); expect(TR[k] ?? TR[`${k}#other`]).toBeDefined(); }
    expect(rn).toContain("cogulTf('sk.train.p14.defter.sayac'");
  });
  olcumlu(iosVar, 'iOS')('kurulum sabit adları = SKP14Kurulumu; bölge cheap/mid/exp; notlar nobuy/dry/void/nogauge; başlangıç gentle/catch', () => {
    const p = ios('parca');
    const kurulum = p.slice(p.indexOf('init?(_ sabitler'), p.indexOf('/// Sunum'));
    const adlar = [...kurulum.matchAll(/(?:liste|metin|tam)\("(\w+)"\)|sabitler\["(\w+)"\]/g)].map(m => m[1] ?? m[2]);
    expect(new Set(adlar)).toEqual(new Set(['SEMBOLLER', 'TUTARLAR', 'ADIMLAR', 'ARALIKLAR', 'BASLANGICLAR', 'CFG_SYM', 'CFG_AMOUNT', 'CFG_N', 'CFG_IV', 'ALIM_BOLGESI']));
    expect(p).toMatch(/enum Bolge: String \{ case ucuz = "cheap", orta = "mid", pahali = "exp" \}/);
    expect(p).toMatch(/case alimYok = "nobuy", nakitTukendi = "dry", void, gostergeYok = "nogauge"/);
    expect([P.bolgeOku('cheap'), P.bolgeOku('mid'), P.bolgeOku('exp'), P.bolgeOku('x')]).toEqual(['ucuz', 'orta', 'pahali', null]);
    expect(['nobuy', 'dry', 'void', 'nogauge', 'x'].map(P.notOku)).toEqual(['nobuy', 'dry', 'void', 'nogauge', null]);
    const k = ios('kalip');
    expect(k).toMatch(/case "gentle": return AppLocale\.t\("sk\.train\.p14\.baslangic\.yumusak"/);
    expect(k).toMatch(/case "catch": return AppLocale\.t\("sk\.train\.p14\.baslangic\.yetis"/);
    expect(['gentle', 'catch', 'x'].map(P.baslangicAdi)).toEqual(['GENTLE', 'CATCH-UP', '—']);
  });
  olcumlu(iosVar, 'iOS')('renk yargısız: UCUZ veri, öteki soluk; plan rolleri DÜZ karşılaştırma (menekşe) · HIZLI veri', () => {
    const p = ios('parca');
    expect(p).toContain('static func renk(_ b: SKP14Kip.Bolge?) -> Color { b == .ucuz ? .rdlVeri : .rdlSoluk }');
    expect(['ucuz', 'orta', 'pahali', null].map(b => P.bolgeRolu(b as P.Bolge | null))).toEqual(['veri', 'soluk', 'soluk', 'soluk']);
    expect(ios('kalip')).toMatch(/case \.flat: return SKIkiPlan\.karsilastirmaRengi\s+case \.paced: return \.rdlVeri/);
    expect(P.P14_PLAN_ROLU).toEqual({ flat: 'menekse', paced: 'veri' });
  });
  olcumlu(iosVar, 'iOS')('kilit sırası: süren → OFFLINE → önizleme yok «—» → gösterge yok → seçim (iOS kaynağı + davranış)', () => {
    const k = ios('kalip');
    const g = k.slice(k.indexOf('private func kilitSebebi'), k.indexOf('static func kararSatiri'));
    expect(artan(sira(g, ['sk.train.p14.kur.aktif', 'sk.train.p14.kur.cevrimdisi', 'sk.train.p14.gostergeYok', 'sk.train.yayma.secimYok']))).toBe(true);
    expect(g.indexOf('guard let o else { return "—" }')).toBeGreaterThan(g.indexOf('sk.train.p14.kur.cevrimdisi'));
    dilde('en');
    const o = { canli: { BTCUSDT: { fiyat: 1, zamanMs: 1 } }, gosterge: { puan: 5, bolge: 'cheap', gun: 1000, pay: { gentle: 1, catch: 2 } } } as unknown as P14OnizlemeDto;
    const ks = (x: Partial<Parameters<typeof P.kilitSebebi>[0]>) => P.kilitSebebi({ suruyor: false, beslemeCanli: true, onizlemeHatali: false, o, sembol: 'BTCUSDT', secim: 'flat', ...x });
    expect(ks({ suruyor: true, beslemeCanli: false })).toBe(EN['sk.train.p14.kur.aktif']);
    expect(ks({ beslemeCanli: false, o: null })).toBe(EN['sk.train.p14.kur.cevrimdisi']);
    expect(ks({ onizlemeHatali: true })).toBe(EN['sk.train.p14.kur.cevrimdisi']);
    expect(ks({ sembol: 'ETHUSDT' })).toBe(EN['sk.train.p14.kur.cevrimdisi']);
    expect(ks({ o: null, secim: null })).toBe('—');
    expect(ks({ o: { ...o, gosterge: null }, secim: null })).toBe(EN['sk.train.p14.gostergeYok']);
    expect(ks({ secim: null })).toBe(EN['sk.train.yayma.secimYok']);
    expect(ks({})).toBeNull();
    // Ret satırları: canlı fiyat / gösterge yok → «Nothing was bought.»; öteki sunucunun sözü.
    expect(k).toMatch(/case \.fiyatYok: return AppLocale\.t\("sk\.train\.p14\.kur\.alimYokCanli"/);
    expect(P.kararSatiri({ tur: 'fiyatYok' }, () => 'X')).toBe(EN['sk.train.p14.kur.alimYokCanli']);
    expect(P.kararSatiri({ tur: 'gostergeYok' }, () => 'X')).toBe(EN['sk.train.p14.kur.alimYokGosterge']);
    expect(P.kararSatiri({ tur: 'turKapali' }, () => 'X')).toBe('X');
  });
  olcumlu(iosVar, 'iOS')('sıra: özet 5 satır · kare 3 tablosu 8 satır · karne üst 8 + alt 2 (iOS kaynağı = RN etiketleri)', () => {
    const k = ios('kalip');
    const oz = k.slice(k.indexOf('private func ozet('), k.indexOf('private func canliFiyat'));
    expect(artan(sira(oz, ['sk.train.p14.ozet.hizli', 'sk.train.p14.ozet.ucret', 'sk.train.yayma.takvim', 'sk.train.yayma.biter']))).toBe(true);
    dilde('en');
    expect(P.ozetSatirlari(null).map(s => s.etiket)).toEqual(['FLAT', 'PACED', 'FEE · —', 'SCHEDULE', 'CAMPAIGN ENDS']);
    expect(P.ozetSatirlari(null).map(s => s.deger)).toEqual(['—', EN['sk.train.p14.ozet.hizli'], '—', '—', '—']);
    const ks = ios('kosu');
    const et = ks.slice(ks.indexOf('static var tabloEtiketleri'), ks.indexOf('static func ucretEtiketi'));
    expect(artan(sira(et, ['sk.train.ikiplan.ortUcret', 'sk.train.p14.karne.kalanNakit', 'sk.train.ikiplan.deger', 'sk.train.p14.karne.dolum', 'sk.train.ikiplan.net', 'sk.train.ikiplan.enKotuKisa']))).toBe(true);
    const p = ios('parca');
    expect(artan(['e.ortUcret', 'SKTerminalBeslemeSaati.temizle(sembol)', 'e.kalan', 'e.deger', 'e.dolum', 'e.ucret', 'e.net', 'e.enKotu'].map(x => p.indexOf(`etiket: ${x}`)))).toBe(true);
    const kr = ios('karne');
    const ust = kr.slice(kr.indexOf('private static func ust('), kr.indexOf('private static func alt('));
    expect(artan(sira(ust, ['sk.train.ikiplan.ortUcret', 'sk.train.p14.karne.kalanNakit', 'sk.train.ikiplan.sonDeger', 'sk.train.ikiplan.brut', 'sk.train.ikiplan.net', 'sk.train.p14.karne.dolum']))).toBe(true);
    expect(artan(sira(kr.slice(kr.indexOf('private static func alt(')), ['sk.train.ikiplan.enKotu', 'sk.train.ikiplan.enIyi']))).toBe(true);
  });
  it('şerit payı seçili başlangıcın sunucu payı (1 hane); 0 → «nothing»; tanınmayan «—»; PICK sütunu sunucunun seçiminden', () => {
    dilde('en');
    const g = { puan: 6.3, bolge: 'cheap', gun: 1000, pay: { gentle: 6.86, catch: 13.72 } } as P14OnizlemeDto['gosterge'];
    expect([P.payMetni(g, 'gentle'), P.payMetni(g, 'catch'), P.payMetni(g, 'x'), P.payMetni(null, 'catch')])
      .toEqual(['paced buys 6.9% of cash', 'paced buys 13.7% of cash', '—', '—']);
    expect(P.payMetni({ ...g!, pay: { gentle: 0, catch: 4 } }, 'gentle')).toBe('paced buys nothing');
    expect([P.secimSutunu('flat'), P.secimSutunu('paced'), P.secimSutunu('x')]).toEqual([0, 1, null]);
  });
  olcumlu(iosVar, 'iOS')('sayaç evreleri = SKP14KosuSaf.sayac; OFFLINE adım satırı = cevrimdisiSatiri (an sunucunun)', () => {
    const ks = ios('kosu');
    expect(ks).toContain('if turBitisMs != nil { return .tamam }');
    expect(ks).toContain('return kalan > 0 ? .siradaki(kalan) : .adimAni');
    expect(ks).toContain('return kalan > 0 ? .bitis(kalan) : .bitisAni');
    expect(ks).toContain('return simdiMs >= Double(an)');
    const g = { siradakiAdimMs: 2000, planBitisMs: 5000, turBitisMs: null };
    expect(P.sayacEvresi(g, 1000)).toEqual({ evre: 'siradaki', kalanMs: 1000 });
    expect(P.sayacEvresi(g, 2000)).toEqual({ evre: 'adimAni' });
    expect(P.sayacEvresi({ ...g, siradakiAdimMs: null }, 4000)).toEqual({ evre: 'bitis', kalanMs: 1000 });
    expect(P.sayacEvresi({ ...g, siradakiAdimMs: null }, 5000)).toEqual({ evre: 'bitisAni' });
    expect(P.sayacEvresi({ ...g, turBitisMs: 1 }, 0)).toEqual({ evre: 'tamam' });
    dilde('en');
    const sure = (ms: number) => `S${ms}`;
    expect(P.sayacMetni({ evre: 'adimAni' }, true, sure)).toMatchObject({ etiket: 'STEP DUE', deger: 'WAITING FOR PRICE' });
    expect(P.sayacMetni({ evre: 'bitisAni' }, false, sure)).toMatchObject({ etiket: 'END DUE', deger: 'OFFLINE · WAITING' });
    expect(P.sayacMetni({ evre: 'tamam' }, true, sure)).toMatchObject({ etiket: 'CAMPAIGN COMPLETE', deger: 'SCORECARD →' });
    expect(P.sayacMetni({ evre: 'siradaki', kalanMs: 7 }, true, sure)).toEqual({ etiket: 'NEXT STEP IN', deger: 'S7', kalanMs: 7 });
    expect([P.cevrimdisiSatiri(100, 99, false), P.cevrimdisiSatiri(100, 100, false), P.cevrimdisiSatiri(100, 200, true), P.cevrimdisiSatiri(null, 200, false)])
      .toEqual([false, true, false, false]);
  });
  olcumlu(iosVar, 'iOS')('defter satırı: VOID tek söz · Step n yalnız uzun · not paydan önce · pay zaten yüzde (0…1 hane) · kayıt etiketi', () => {
    const ks = ios('kosu');
    expect(ks).toContain('if not == .void { return notEtiketi(.void) }');
    expect(ks).toContain('if s.kayit { parca.append(');
    expect(ios('parca')).toContain('SKSayi.yuzdeIsaretsiz($0, dil: dil, hane: 0...1)');
    dilde('en');
    const a = { k: 4, planMs: Date.UTC(2026, 0, 1, 9, 5), zamanMs: null, fiyat: 74.5, kaynak: 'canli', puan: 6.3, gun: 1000, pay: 13.82, aP1x: 8333, bP1x: 4307, not: null, kayit: false };
    const hm = P.saat(a.planMs);
    expect(P.satirMetni(a, true)).toBe(`Step 5 · ${hm} · ${piyasaFiyati(74.5)} · gauge 6% · 13.8%`);
    expect(P.satirMetni({ ...a, not: 'nobuy', pay: 0 }, false)).toBe(`${hm} · ${piyasaFiyati(74.5)} · gauge 6% · paced: no buy`);
    expect(P.satirMetni({ ...a, puan: null, not: 'nogauge', pay: 0, kayit: true }, false)).toBe(`${hm} · ${piyasaFiyati(74.5)} · gauge — · paced: no gauge · record`);
    expect(P.satirMetni({ ...a, not: 'void' }, true)).toBe('VOID · no record');
    expect(P.satirMetni({ ...a, pay: 0 }, false)).toBe(`${hm} · ${piyasaFiyati(74.5)} · gauge 6%`);
    // Not varsa pay yazılmaz (iOS `if let not … else if s.pay > 0`).
    expect(P.satirMetni({ ...a, not: 'dry', pay: 5 }, false)).toBe(`${hm} · ${piyasaFiyati(74.5)} · gauge 6% · paced: cash gone`);
    expect([P.harcama(0), P.harcama(8333)]).toEqual(['—', para(8333)]);
    dilde('tr');
    expect(P.satirMetni({ ...a, not: 'dry', pay: 0 }, true)).toBe(`Adım 5 · ${hm} · ${piyasaFiyati(74.5)} · gösterge %6 · hızlı: nakit tükendi`);
    dilde('en');
  });
  olcumlu(iosVar, 'iOS')('istek: önizleme sorgusu ve START gövdesi iOS SKTrainP14Istek alanlarıyla (gunler istemciden YOK)', () => {
    const k = ios('kalip');
    expect(k).toContain('SKTrainP14Istek.turKarari(secilenPlan, secim: secim.rawValue)');
    for (const a of ['sembol', 'tutar', 'adim', 'aralik', 'baslangic']) expect(k).toContain(`${a}: ${a} ?? `);
    expect(RN_P14.join('\n').replace(/\/\*\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')).not.toMatch(/\bgunler\b/);
  });
});

// ── Y2 · Server ───────────────────────────────────────────────────────────

const sunucuDersi = () => JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p14.json')!) as {
  kalip: string; durum: string; sabitler: DersDetay['sabitler']; metin: { en: { sonucCumleleri: Record<string, string> }; tr: { sonucCumleleri: Record<string, string> } };
};
const semaAlanlari = (kaynak: string, ad: string): string[] => {
  const m = new RegExp(`export const ${ad} = z\\s*\\.object\\(\\{([\\s\\S]*?)\\}\\)`).exec(kaynak)!;
  return [...m[1].replace(/\/\*\*[\s\S]*?\*\//g, '').matchAll(/^\s*(\w+):/gm)].map(x => x[1]);
};

describe('Y2 Server', () => {
  olcumlu(serverVar, 'Server')('P14 zamana-yayma DENETİMLİ (K3: START kapalı); sabitler → kurulum; bozuk sabit → yok', () => {
    const d = sunucuDersi();
    expect([d.kalip, d.durum]).toEqual(['zamana-yayma', 'denetimli']);
    expect(dersOynanirMi({ id: 'P14', kalip: 'zamana-yayma', sabitler: d.sabitler })).toBe(false);
    const k = P.p14Kurulumu(d.sabitler)!;
    expect(k).not.toBeNull();
    const liste = (a: string) => String((d.sabitler[a] as { deger: unknown }).deger).split(',').map(x => x.trim());
    expect(k.semboller).toEqual(liste('SEMBOLLER'));
    expect(k.tutarlar).toEqual(liste('TUTARLAR').map(Number));
    expect(k.adimlar).toEqual(liste('ADIMLAR').map(Number));
    expect(k.baslangiclar).toEqual(liste('BASLANGICLAR'));
    expect(k.alimBolgesi).toBe((d.sabitler.ALIM_BOLGESI as { deger: number }).deger);
    expect(P.p14Kurulumu({ ...d.sabitler, ADIMLAR: { deger: '7,x' } } as unknown as DersDetay['sabitler'])).toBeNull();
    expect(P.p14Kurulumu({ ...d.sabitler, ALIM_BOLGESI: { deger: 101 } } as unknown as DersDetay['sabitler'])).toBeNull();
    expect(P.p14Kurulumu({ ...d.sabitler, CFG_N: undefined } as unknown as DersDetay['sabitler'])).toBeNull();
    expect(P.p14Kurulumu({ ...d.sabitler, PARCALAR: { deger: '4' } } as unknown as DersDetay['sabitler'])).toBeNull();
  });
  olcumlu(serverVar, 'Server')('START gövdesi = P14KarariSemasi · önizleme sorgusu = P14OnizlemeSorgusuSemasi', async () => {
    const kalip = git(SERVER, 'src/features/sk-train/kalip/zamana-yayma-p14.ts')!;
    const sema = git(SERVER, 'src/features/sk-train/train.schema.ts')!;
    jest.useFakeTimers({ now: SIMDI });
    mockBesleme.hal = 'canli';
    const { r, turlar, sorgular } = await kur({});
    await onizlemeGelsin();
    await bas(r, 'p14-secim-paced');
    await basIn(r, 'p14-baslat');
    expect(turlar).toHaveLength(1);
    expect(Object.keys(turlar[0]).sort()).toEqual(semaAlanlari(kalip, 'P14KarariSemasi').sort());
    expect(Object.keys(sorgular[0]).sort()).toEqual(semaAlanlari(sema, 'P14OnizlemeSorgusuSemasi').sort());
    await act(async () => { r.unmount(); });
    jest.useRealTimers();
  });
  olcumlu(fiksturVar, 'Server tsx fikstürü')(`Server'ın kendi işlevleri, gerçek vektör: 11 sefer okuyucudan geçer (Server ${SERVER.ref})`, () => {
    expect(F!.seferler).toHaveLength(11);
    expect(F!.acilmayan.map(a => a.ad)).toEqual(['sol-yeni-liste-7x1d']);
    for (const s of F!.seferler) {
      expect(onizlemeOku.P14(s.onizleme)).not.toBeNull();
      expect(gorunurOku.P14(s.gorunur)).not.toBeNull();
      expect(gorunurOku.P14(s.gorunurCanlisiz)).not.toBeNull();
      expect(karneOku.P14(s.karne as unknown as HamNesne)).not.toBeNull();
    }
    expect(onizlemeOku.P14(F!.gostergesiz)).not.toBeNull();
    expect(onizlemeOku.P14(F!.kurulum)).not.toBeNull();
    expect(F!.kurulum.plan).toEqual(varsayilanPlan());
    expect(F!.gostergesiz.gosterge).toBeNull();
  });
  olcumlu(fiksturVar, 'Server tsx fikstürü')('11 karne → kare 4 hâli: önde · fark · ucuz adım (nakit tükendi) · void · seçim — sunucunun sayısından', () => {
    dilde('en');
    const ondeler = new Set<string>();
    for (const s of F!.seferler) {
      const k = s.karne;
      const h = P.p14KarneHali(k as unknown as HamNesne, 0.001)!;
      const onde = k.defterFarki.onde;
      ondeler.add(String(onde));
      expect(h.ondeEtiketi).toBe(onde ? 'AHEAD AT THE FINISH' : 'AT THE FINISH');
      expect(h.onde?.metin ?? null).toBe(onde === 'flat' ? 'FLAT' : onde === 'paced' ? 'PACED' : null);
      expect(h.fark).toBe(onde === 'paced' ? pnl(k.defterFarki.farkP1x) : onde === 'flat' ? pnl(-k.defterFarki.farkP1x) : `NEAR TIE ${para(Math.abs(k.defterFarki.farkP1x))}`);
      const d = k.plan.nakitTukendiAdim;
      expect(h.ucuzAdim).toBe(`${k.ucuzAdim} / ${k.plan.adimSayisi}${d === null ? '' : ` · cash gone at step ${d + 1}`}`);
      expect(h.voidAdim).toBe(String(k.voidAdim));
      expect(h.secim).toBe(k.plan.plan.secim === 'flat' ? 'FLAT' : 'PACED');
      expect(h.ust.map(x => x.etiket)).toEqual(['AVG + FEE', s.karne.plan.plan.sembol.replace('USDT', ''), 'CASH LEFT', 'FINAL VALUE', 'GROSS P/L', 'FEE · 0.1%', 'NET P/L', 'FILLS']);
      expect(h.ust[6].simdi).toEqual({ metin: pnl(k.plan.planlar.flat.netP1x), rol: k.plan.planlar.flat.netP1x > 0 ? 'veri' : k.plan.planlar.flat.netP1x < 0 ? 'zarar' : 'soluk' });
      expect(h.alt).toBe(`on ${'$' + Number(k.plan.plan.tutar).toLocaleString('en-US')} · end price ${piyasaFiyati(k.plan.bitisFiyati)}`);
    }
    expect(ondeler).toEqual(new Set(['flat', 'paced', 'null']));
  });
});

// ── Y3 · görünüm ──────────────────────────────────────────────────────────

const SIMDI = 1_790_300_000_000;
const ANA = 'sol-ucuz-yetis-60x1d';
const turOf = (g: unknown, o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'zamana-yayma', durum: 'ACIK', sembol: 'SOLUSDT', aralik: '1d', acilisMumMs: null, kapanisMumMs: null,
  karar: {}, sonuc: null, netP1x: null, ucretP1x: 0, oyuncuKarari: false, kararAni: null, kapatan: null, sinyalId: null,
  olusturuldu: '2026-10-01T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: g as HamNesne, ...o,
});
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P14', durum: 'ACIK', baslangicP1x: 500_000, bakiyeP1x: 500_000, hedefTur: 1, bitenTur: 0, acildi: '2026-10-01T09:00:00.000Z', bitti: null,
  turlar: [], karne: null, siradakiTur: null, ...o,
} as Sefer);
const dersOf = (dil: 'en' | 'tr' = 'en'): DersDetay => {
  const d = serverVar ? sunucuDersi() : null;
  return { id: 'P14', kalip: 'zamana-yayma', sabitler: d?.sabitler ?? {}, sonucCumleleri: d?.metin[dil].sonucCumleleri ?? {} } as unknown as DersDetay;
};
/** Kurulumun varsayılan planı için Server'ın kendi önizlemesi (fikstürün `kurulum`u). */
const varsayilanPlan = () => {
  const k = P.p14Kurulumu(dersOf().sabitler)!;
  return { sembol: k.varsayilanSembol, tutar: k.varsayilanTutar, adim: k.varsayilanAdim, aralik: k.varsayilanAralik, baslangic: k.baslangiclar[0] };
};
const varsayilanOnizleme = (): P14OnizlemeDto => (F ? F.kurulum : ({} as P14OnizlemeDto));
const kur = async (o: { tur?: Tur | null; okumaHatasi?: TrainHatasi | null; onizlemeCevabi?: () => unknown; ders?: DersDetay; etkin?: boolean; turAcHatasi?: TrainHatasi | null }) => {
  const turlar: HamNesne[] = [];
  const kararlar: Array<[string, unknown]> = [];
  const sorgular: OnizlemeSorgusu[] = [];
  const tur = o.tur ?? null;
  const baglam: KalipBaglami = {
    ders: o.ders ?? dersOf(), sefer: seferOf({ turlar: tur ? [tur] : [] }), tur,
    turAc: async k => { turlar.push(k); return o.turAcHatasi ?? null; },
    kararVer: async (id, k) => { kararlar.push([id, k]); return null; },
    okumaHatasi: o.okumaHatasi ?? null, yenidenSor: () => undefined, etkin: o.etkin ?? true, gorunurDurum: tur?.gorunurDurum ?? null, sunucuAcar: false,
    onizleme: (async (coz: (v: unknown) => unknown, sorgu?: OnizlemeSorgusu) => {
      sorgular.push(sorgu ?? {});
      const v = coz((o.onizlemeCevabi ?? varsayilanOnizleme)());
      return v === null ? { hata: { tur: 'ulasilamadi' } } : { veri: v };
    }) as unknown as KalipBaglami['onizleme'],
  };
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipZamanaYayma baglam={baglam} />); });
  return { r, turlar, kararlar, sorgular };
};
const dugum = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => dugum(r, id).length;
const yazi = (r: ReactTestRenderer.ReactTestRenderer, id: string): string => {
  const d = r.root.findAll(n => n.props.testID === id && (n.type as unknown) === 'Text')[0];
  return d.props.children as string;
};
const yazilar = (r: ReactTestRenderer.ReactTestRenderer, id: string): string[] =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').map(n =>
    n.findAll(x => (x.type as unknown) === 'Text' && typeof x.props.children === 'string').map(x => x.props.children as string).join(' | '));
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onPress === 'function')[0];
  await act(async () => { n.props.onPress(); await Promise.resolve(); });
};
const basIn = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onPressIn === 'function')[0];
  await act(async () => { n.props.onPressIn(); await Promise.resolve(); });
};
const onizlemeGelsin = async () => {
  await act(async () => { jest.advanceTimersByTime(ONIZLEME_ERTELEMESI_MS); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
};
const tabloMetni = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === `${id}-satir` && typeof n.type === 'string').map(s =>
    s.findAll(n => (n.type as unknown) === 'Text' && typeof n.props.children === 'string').map(n => n.props.children as string));
const segmentAltlari = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => typeof n.props.testID === 'string' && n.props.testID.startsWith(`${id}-`) && typeof n.type === 'string' && n.props.accessibilityValue !== undefined)
    .map(n => [n.props.accessibilityLabel, n.props.accessibilityValue?.text ?? null]);
const acikMi = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(x => x.props.testID === id && typeof x.props.onPressIn === 'function')[0].props.disabled !== true;

describe('Y3 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers({ now: SIMDI }); dilde('en'); mockGrafik.p = []; mockBesleme.hal = 'canli'; });
  afterEach(() => jest.useRealTimers());

  olcumlu(fiksturVar, 'Server tsx fikstürü')('kurulum: segmentler sabitten · önizleme yokken «—» kilit, şerit boş · 400 ms sonra gösterge + pay + özet sunucudan', async () => {
    const { r, sorgular } = await kur({});
    expect(say(r, 'p14-kurulum')).toBe(1);
    expect(segmentAltlari(r, 'p14-coin').length).toBe(3);
    expect(sorgular).toHaveLength(0);
    await act(async () => { jest.advanceTimersByTime(ONIZLEME_ERTELEMESI_MS - 1); await Promise.resolve(); });
    expect(sorgular).toHaveLength(0);
    expect(yazi(r, 'p14-kilit')).toBe('—');
    expect(yazi(r, 'p14-gosterge-deger')).toBe('gauge: —');
    expect(say(r, 'p14-gosterge-ibre')).toBe(0);
    await onizlemeGelsin();
    const o = varsayilanOnizleme();
    expect(sorgular).toHaveLength(1);
    expect(sorgular[0]).toEqual(o.plan);
    expect(say(r, 'p14-gosterge-ibre')).toBe(1);
    expect(yazi(r, 'p14-gosterge-deger')).toBe(P.gostergeDegeri(o.gosterge));
    expect(yazi(r, 'p14-gosterge-pay')).toBe(P.payMetni(o.gosterge, o.plan.baslangic));
    expect(yazilar(r, 'p14-ozet')[0]).toContain(`${o.plan.adim} × ${usd(o.duzUsd)}`);
    expect(yazilar(r, 'p14-ozet')[0]).toContain(`per fill · flat -${usd(o.ucret.duz)} in all`);
    expect(yazi(r, 'p14-kilit')).toBe(EN['sk.train.yayma.secimYok']);
    expect(acikMi(r, 'p14-baslat')).toBe(false);
    await act(async () => { r.unmount(); });
  });
  olcumlu(fiksturVar, 'Server tsx fikstürü')('seçim değişince önizleme bayat → «—» (gösterge ve özet düşer), yeni sorgu 400 ms sonra', async () => {
    const { r, sorgular } = await kur({});
    await onizlemeGelsin();
    const k = P.p14Kurulumu(dersOf().sabitler)!;
    const baska = k.adimlar.find(x => x !== k.varsayilanAdim)!;
    await bas(r, `p14-adim-${baska}`);
    expect(yazi(r, 'p14-kilit')).toBe('—');
    expect(yazi(r, 'p14-gosterge-deger')).toBe('gauge: —');
    await onizlemeGelsin();
    expect(sorgular).toHaveLength(2);
    expect(sorgular[1].adim).toBe(baska);
    await act(async () => { r.unmount(); });
  });
  olcumlu(fiksturVar, 'Server tsx fikstürü')('OFFLINE: besleme yok · önizleme hatası · seçili coine canlı fiyat yok → kilit OFFLINE; gösterge yok → kendi sözü', async () => {
    mockBesleme.hal = 'cevrimdisi';
    const a = await kur({});
    await onizlemeGelsin();
    expect(yazi(a.r, 'p14-kilit')).toBe(EN['sk.train.p14.kur.cevrimdisi']);
    expect(segmentAltlari(a.r, 'p14-coin').every(([, alt]) => alt === '—')).toBe(true);
    await act(async () => { a.r.unmount(); });
    mockBesleme.hal = 'canli';
    const b = await kur({ onizlemeCevabi: () => null });
    await onizlemeGelsin();
    expect(yazi(b.r, 'p14-kilit')).toBe(EN['sk.train.p14.kur.cevrimdisi']);
    await act(async () => { b.r.unmount(); });
    const c = await kur({ onizlemeCevabi: () => ({ ...varsayilanOnizleme(), canli: {} }) });
    await onizlemeGelsin();
    expect(yazi(c.r, 'p14-kilit')).toBe(EN['sk.train.p14.kur.cevrimdisi']);
    await act(async () => { c.r.unmount(); });
    const d = await kur({ onizlemeCevabi: () => ({ ...F!.gostergesiz, plan: varsayilanOnizleme().plan, canli: varsayilanOnizleme().canli }) });
    await onizlemeGelsin();
    expect(yazi(d.r, 'p14-kilit')).toBe(EN['sk.train.p14.gostergeYok']);
    expect(yazilar(d.r, 'p14-gosterge-bolge')[0]).toBe('—');
    await act(async () => { d.r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('etkin değilken (arkada / örtülü) önizleme sorulmaz', async () => {
    const { r, sorgular } = await kur({ etkin: false });
    await onizlemeGelsin();
    await act(async () => { jest.advanceTimersByTime(60_000); });
    expect(sorgular).toHaveLength(0);
    await act(async () => { r.unmount(); });
  });
  olcumlu(fiksturVar, 'Server tsx fikstürü')('START: seçimle açılır, gövde plan + başlangıç + secim; ret satırları P14 sözüyle', async () => {
    const { r, turlar } = await kur({ turAcHatasi: { tur: 'fiyatYok' } });
    await onizlemeGelsin();
    await basIn(r, 'p14-baslat');
    expect(turlar).toHaveLength(0);
    await bas(r, 'p14-baslangic-catch');
    await onizlemeGelsin();
    await bas(r, 'p14-secim-flat');
    expect(yazi(r, 'p14-kilit')).toBe('—'); // başlangıç değişti: önizleme bayat
    await act(async () => { r.unmount(); });
    const b = await kur({ turAcHatasi: { tur: 'fiyatYok' } });
    await onizlemeGelsin();
    await bas(b.r, 'p14-secim-flat');
    expect(acikMi(b.r, 'p14-baslat')).toBe(true);
    expect(yazi(b.r, 'p14-bilinmez')).toBe(EN['sk.train.yayma.bilinmez']);
    await basIn(b.r, 'p14-baslat');
    expect(b.turlar).toEqual([{ ...varsayilanOnizleme().plan, secim: 'flat' }]);
    expect(yazi(b.r, 'p14-hata')).toBe(EN['sk.train.p14.kur.alimYokCanli']);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(fiksturVar, 'Server tsx fikstürü')('koşan sefer (Server görünür durumu): başlık · STEP · tablo + PICK · LIVE · fark · defter · grafik · LEAVE', async () => {
    const g = sefer(ANA).gorunur;
    jest.setSystemTime(g.canli!.zamanMs);
    const { r, kararlar } = await kur({ tur: turOf(g) });
    expect(say(r, 'p14-kosu')).toBe(1);
    expect(yazi(r, 'p14-kosu-basligi')).toBe(`SOL · ${usd(g.plan.tutar)} · ${g.plan.adim} × 1D`);
    expect(yazilar(r, 'p14-adim-nn')[0]).toBe(`STEP ${g.adim} / ${g.toplamAdim}`);
    expect(yazi(r, 'p14-canli')).toBe(piyasaFiyati(g.canli!.fiyat));
    expect(yazi(r, 'p14-sayac')).toMatch(/^\d/);
    expect(yazi(r, 'p14-son-satir')).toBe(P.satirMetni(g.adimlar[g.adimlar.length - 1], true));
    const tablo = tabloMetni(r, 'p14-tablo');
    expect(tablo.map(x => x[0])).toEqual(['AVG + FEE', 'SOL', 'CASH LEFT', 'VALUE', 'FILLS', 'FEE · 0.1%', 'NET P/L', 'WORST']);
    expect(tablo[2]).toEqual(['CASH LEFT', para(g.planlar.flat.kalanP1x), para(g.planlar.paced.kalanP1x)]);
    expect(tablo[3][1]).toBe(usd(g.planlar.flat.deger!));
    expect(yazilar(r, 'p14-tablo')[0].startsWith('FLAT | PACED | PICK')).toBe(true);
    expect(say(r, 'p14-tablo-secim')).toBe(1);
    expect(yazilar(r, 'p14-tablo-secim')[0]).toBe('PICK');
    expect(yazi(r, 'p14-fark')).toMatch(/^\+\$/);
    expect(say(r, 'p14-defter-satir')).toBe(g.adimlar.length);
    expect(yazilar(r, 'p14-defter-satir')[0]).toContain(P.satirMetni(g.adimlar[g.adimlar.length - 1], false));
    expect(yazi(r, 'p14-defter-sayac')).toBe(`${g.defterSayaci.adim} STEPS · ${g.defterSayaci.void} VOID`);
    const gr = mockGrafik.p[mockGrafik.p.length - 1] as { sembol: string; seri: string; cizgiler: Array<{ stil: string }>; noktalar: unknown[] };
    expect([gr.sembol, gr.seri, gr.cizgiler.map(c => c.stil)]).toEqual(['SOL', 'cizgi', ['duz', 'kesik']]);
    expect(gr.noktalar).toHaveLength(g.adimlar.filter(a => a.bP1x > 0 && a.fiyat !== null).length);
    expect(yazi(r, 'p14-bitis')).toContain(' · CATCH-UP');
    await bas(r, 'p14-birak');
    expect(kararlar).toHaveLength(0);
    await bas(r, 'p14-birak');
    expect(kararlar).toEqual([['t1', { eylem: 'birak' }]]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(fiksturVar, 'Server tsx fikstürü')('canlı yok / okuma hatası: VALUE · NET · fark · LIVE «—»; adım anı geçince sunucunun anında OFFLINE satırı', async () => {
    const g = sefer(ANA).gorunurCanlisiz;
    jest.setSystemTime(g.cevrimdisiSatirMs! + 1);
    const { r } = await kur({ tur: turOf(g) });
    const tablo = tabloMetni(r, 'p14-tablo');
    expect([tablo[3][1], tablo[3][2], tablo[6][1], tablo[6][2]]).toEqual(['—', '—', '—', '—']);
    expect([yazi(r, 'p14-fark'), yazi(r, 'p14-canli')]).toEqual(['—', '—']);
    expect(yazi(r, 'p14-sayac')).toBe('OFFLINE · WAITING');
    expect(yazi(r, 'p14-son-satir')).toBe(EN['sk.train.p14.kosu.cevrimdisiAdim']);
    await act(async () => { r.unmount(); });
    const g2 = sefer(ANA).gorunur;
    jest.setSystemTime(g2.canli!.zamanMs);
    const b = await kur({ tur: turOf(g2), okumaHatasi: { tur: 'ulasilamadi' } as TrainHatasi });
    expect(yazi(b.r, 'p14-canli')).toBe('—');
    // Sunucu değer/net verdi ama istemci son okumayı alamadı → canlı hücreler «—» (P06 d1 D2).
    expect(g2.planlar.flat.deger).not.toBeNull();
    const tb = tabloMetni(b.r, 'p14-tablo');
    expect([tb[3][1], tb[3][2], tb[6][1], tb[6][2]]).toEqual(['—', '—', '—', '—']);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(fiksturVar, 'Server tsx fikstürü')('alım yapmayan adımın noktası yok · PICK HIZLI sütununda · besleme bağlanıyorken OFFLINE', async () => {
    const g = sefer('eth-karisik-yumusak-30x1d').gorunur;
    expect(g.adimlar.some(x => x.bP1x === 0)).toBe(true);
    jest.setSystemTime(g.canli!.zamanMs);
    const a = await kur({ tur: turOf(g) });
    const gr = mockGrafik.p[mockGrafik.p.length - 1] as { noktalar: unknown[] };
    expect(gr.noktalar).toHaveLength(g.adimlar.filter(x => x.bP1x > 0 && x.fiyat !== null).length);
    await act(async () => { a.r.unmount(); });
    const p = sefer('sol-ucuz-yetis-30x1d').gorunur;
    expect(p.plan.secim).toBe('paced');
    jest.setSystemTime(p.canli!.zamanMs);
    const b = await kur({ tur: turOf(p) });
    const sat = b.r.root.findAll(n => n.props.testID === 'p14-tablo-secim' && typeof n.type === 'string')[0];
    const hucreler = sat.children.filter(c => typeof c !== 'string') as ReactTestRenderer.ReactTestInstance[];
    expect(hucreler.map(c => c.findAll(x => (x.type as unknown) === 'Text').length)).toEqual([0, 0, 1]);
    await act(async () => { b.r.unmount(); });
    mockBesleme.hal = 'baglaniyor';
    const c = await kur({});
    await onizlemeGelsin();
    expect(yazi(c.r, 'p14-kilit')).toBe(EN['sk.train.p14.kur.cevrimdisi']);
    await act(async () => { c.r.unmount(); });
  });
  olcumlu(fiksturVar, 'Server tsx fikstürü')('TR: kurulum ve koşu sözleri katalogdan, sayılar TR biçiminde', async () => {
    dilde('tr');
    const a = await kur({ ders: dersOf('tr') });
    await onizlemeGelsin();
    expect(yazi(a.r, 'p14-kilit')).toBe(TR['sk.train.yayma.secimYok']);
    expect(yazi(a.r, 'p14-gosterge-pay')).toBe(P.payMetni(F!.kurulum.gosterge, F!.kurulum.plan.baslangic));
    expect(yazilar(a.r, 'p14-gosterge-bolge')[0]).toBe(TR['sk.train.p14.bolge.pahali']);
    await act(async () => { a.r.unmount(); });
    const g = sefer(ANA).gorunur;
    jest.setSystemTime(g.canli!.zamanMs);
    const b = await kur({ tur: turOf(g), ders: dersOf('tr') });
    const tr = (k: string) => TR[k];
    expect(tabloMetni(b.r, 'p14-tablo').map(x => x[0])).toEqual([tr('sk.train.ikiplan.ortUcret'), 'SOL', tr('sk.train.p14.karne.kalanNakit'), tr('sk.train.ikiplan.deger'),
      tr('sk.train.p14.karne.dolum'), tr('sk.train.etiket.ucret').replace('%@', '%0,1'), tr('sk.train.ikiplan.net'), tr('sk.train.ikiplan.enKotuKisa')]);
    expect(yazilar(b.r, 'p14-adim-nn')[0]).toBe(`ADIM ${g.adim} / ${g.toplamAdim}`);
    expect(yazi(b.r, 'p14-defter-sayac')).toBe(`${g.defterSayaci.adim} ADIM · ${g.defterSayaci.void} VOID`);
    await act(async () => { b.r.unmount(); });
  });
  const karneKur = async (karne: HamNesne, seferDurumu: Sefer['durum'] = 'BITTI') => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<P14Karnesi ders={dersOf()} sefer={seferOf({ durum: seferDurumu })} karne={karne} />); });
    return r;
  };
  olcumlu(fiksturVar, 'Server tsx fikstürü')('karne bölümü: HIZLI önde · DÜZ önde · berabere · nakit tükendi · VOID/kayıttan · sabit not · boş hâl', async () => {
    const hizli = await karneKur(sefer(ANA).karne as unknown as HamNesne);
    expect(yazi(hizli, 'p14-karne-onde')).toBe('PACED');
    expect(yazi(hizli, 'p14-karne-fark')).toBe(pnl(sefer(ANA).karne.defterFarki.farkP1x));
    const tam = yazilar(hizli, 'p14-karne-tablo-tam');
    expect(tam).toEqual([`CHEAP STEPS | 56 / 60 · cash gone at step 44`, 'VOID STEPS | 0']);
    expect(say(hizli, 'p14-karne-tablo-cizgi')).toBe(1);
    expect(yazilar(hizli, 'p14-karne-not').pop()).toBe(EN['sk.train.p14.karne.not']);
    expect(yazilar(hizli, 'p14-karne-secim')[0]).toBe('FLAT');
    await act(async () => { hizli.unmount(); });
    const duz = await karneKur(sefer('sol-yetis-14x1d-0824').karne as unknown as HamNesne);
    expect(yazi(duz, 'p14-karne-onde')).toBe('FLAT');
    expect(yazi(duz, 'p14-karne-fark')).toBe(pnl(1007));
    await act(async () => { duz.unmount(); });
    const ber = await karneKur(sefer('sol-berabere-yumusak-7x1d').karne as unknown as HamNesne);
    expect(say(ber, 'p14-karne-onde')).toBe(0);
    expect(yazi(ber, 'p14-karne-fark')).toBe(`NEAR TIE ${para(1)}`);
    await act(async () => { ber.unmount(); });
    // VOID/kayıttan: Server biçimli karne, sayaçlar sunucunun alanlarında (vektörde VOID yok → alan değiştirilmiş kopya).
    const k = sefer(ANA).karne;
    const voidli = { ...k, voidAdim: 2, plan: { ...k.plan, kayittanAdim: 3 } };
    expect(karneOku.P14(voidli)).not.toBeNull();
    const v = await karneKur(voidli as unknown as HamNesne);
    expect(yazilar(v, 'p14-karne-tablo-tam')[1]).toBe('VOID STEPS | 2 · from record 3');
    await act(async () => { v.unmount(); });
    const bos = await karneKur({} as HamNesne, 'ACIK');
    expect(yazi(bos, 'p14-karne-bos')).toBe(EN['sk.train.p14.karne.bos']);
    await act(async () => { bos.unmount(); });
    const yok = await karneKur({} as HamNesne, 'BITTI');
    expect(yok.toJSON()).toBeNull();
    await act(async () => { yok.unmount(); });
  });
});

// ── Y4 · doktrin ──────────────────────────────────────────────────────────

describe('Y4 doktrin', () => {
  it('P14 dosyalarında istek yolu, para çarpanı, pay eğrisi sabitleri, zarar/amber rengi, toUpperCase yok', () => {
    const kaynak = RN_P14.join('\n').replace(/\/\*\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(kaynak).not.toMatch(/\/sk\/train|apiClient/);
    expect(kaynak).not.toMatch(/\* ?100\b|\/ ?100\b/);
    expect(kaynak).not.toMatch(/HIZ_EGRISI|YETIS_KAT|GOSTERGE_PENCERE|MIN_DOLUM/);
    expect(kaynak).not.toMatch(/toUpperCase/);
    const serit = RN_P14[2].slice(RN_P14[2].indexOf('export const P14GostergeSeridi'), RN_P14[2].indexOf('export const P14Defter'));
    expect(serit).not.toMatch(/'zarar'|'amber'/);
  });
});

// ── Y5 · kayıt ────────────────────────────────────────────────────────────

describe('Y5 kayıt', () => {
  olcumlu(serverVar, 'Server')('P14 karne bölümü bağlı; START P14\'ü açmaz (denetimli, K3)', () => {
    expect(KALIP_KARNELERI.P14).not.toBeNull();
    expect(dersOynanirMi({ id: 'P14', kalip: 'zamana-yayma', sabitler: sunucuDersi().sabitler })).toBe(false);
  });
});
