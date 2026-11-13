/**
 * R-P (TRAIN-ESLIK dalga 0, K6) — kalıp DTO katmanı Server'ın Zod'undan üretilir, elle yazılmaz. Web W-P'nin
 * (Blok 574, `tests/w-train-sozlesme.test.ts`) yöntemi; RN ekleri: S6 Server Zod'una çivi, S7 hata sınıfları.
 *   S1 `sozlesme/sunucu.ts` = üretecin çıktısı (Server ref `kardesRef`) · kart `sunucuAcar` alanı var
 *   S2 her Server kalıbına tek dosya (`tipler/<kalip>.ts`); dersleri = Server'ın o kalıptaki ders dosyaları
 *   S3 iOS'un Server-şekilli sözleşme fikstürlerinin her vakası dersinin sözleşmesinden geçer (ayrık birleşim etiketiyle)
 *   S4 biçim sınaması bozuk cevabı düşürür, yeni Server'ın ekleyebileceğini tutar
 *   S5 kalıp dosyası yalnız ad taşır: parser · istek · yol yok
 *   S6 RN `semaOku` hükmü = Server Zod `safeParse` hükmü (fikstür vakaları + her alanın düşürülmüşü / bozulmuşu)
 *   S7 `hataSinifla` iOS fikstürlerinin `hata` vektörlerine birebir (iOS `SKTrainHatasi.sinifla` beklenenleri)
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import {
  SEMA_ADLARI, TRAIN_HATALARI, TRAIN_KALIPLARI, semaOku, type KalipParcasi, type KalipSozlesmesi, type SemaAdi,
} from '../sozlesme/sunucu';
import { hataSinifla, hataMetni, dersle, onizlemeOku, onizlemeRitmi, type Sonuc, type TrainHatasi } from '../servis';
import { apiClient } from '../../../../services/apiClient';
import * as tpSlTur from '../tipler/tp-sl-tur';
import * as sinyalSeferi from '../tipler/sinyal-seferi';
import * as cagri from '../tipler/cagri';
import * as bolge from '../tipler/bolge';
import * as zamanaYayma from '../tipler/zamana-yayma';
import * as likidite from '../tipler/likidite';
import * as tasfiye from '../tipler/tasfiye';
import * as rejim from '../tipler/rejim';
import * as ikili from '../tipler/ikili';
import * as sikisma from '../tipler/sikisma';
import * as itki from '../tipler/itki';
import * as kabulRet from '../tipler/kabul-ret';
import * as akis from '../tipler/akis';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));

const D = path.resolve(__dirname, '..');
const SERVER = kardesKaynak('Server');
const IOS = kardesKaynak('IOS');
const gitOku = (kok: string, ref: string, yol: string): string | null => {
  const r = spawnSync('git', ['-C', kok, 'show', `${ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
const serverVar = spawnSync('git', ['-C', SERVER.kok, 'rev-parse', '--git-dir']).status === 0;
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const olcumlu = (kosul: boolean, ad: string) => (baslik: string, f: () => void, t?: number) =>
  (kosul ? it : it.skip)(`${baslik}${kosul ? '' : ` — ⚪ ölçülemedi (${ad} yok)`}`, f, t);

const MODULLER = { tpSlTur, sinyalSeferi, cagri, bolge, zamanaYayma, likidite, tasfiye, rejim, ikili, sikisma, itki, kabulRet, akis };
const SOZLESMELER: readonly KalipSozlesmesi[] = Object.values(MODULLER).map(m => m.SOZLESME);
const dersSozlesmesi = (id: string) => SOZLESMELER.flatMap(c => (c.dersler[id] ? [{ kalip: c.kalip, parca: c.dersler[id] }] : []))[0];
const DOSYALAR = Object.fromEntries(
  Object.values(MODULLER).map(m => [m.SOZLESME.kalip, m as unknown as Record<string, unknown>]),
) as Record<string, Record<string, unknown>>;

describe('S1 Server\'dan üretilmiş', () => {
  olcumlu(serverVar, 'Server')('sunucu.ts = üretecin çıktısı (--dogrula)', () => {
    const r = spawnSync('node', [path.join(D, 'sozlesme/uret.mjs'), '--dogrula'], { encoding: 'utf8', env: process.env });
    expect(r.status === 0 ? '' : r.stderr).toBe('');
  }, 60_000);
  it('hata kodları, uç şemaları ve kartın sunucuAcar alanı orada', () => {
    expect(Object.keys(TRAIN_HATALARI)).toEqual(expect.arrayContaining(['MARKET_OFFLINE', 'BOX_CHANGED', 'PENCERE_ESKI', 'KART_ACIK', 'INVALID_DECISION']));
    expect(TRAIN_HATALARI.INVALID_DECISION).toBe(400);
    expect(SEMA_ADLARI).toEqual(expect.arrayContaining(['DersKartiDto', 'TurDto', 'SeferDto', 'CumleSatiri', 'TrainHataKodu']));
    expect(SEMA_ADLARI.length).toBeGreaterThanOrEqual(100);
    // Blok 532: istemci okur, kalıp adından türetmez.
    expect(fs.readFileSync(path.join(D, 'sozlesme/sunucu.ts'), 'utf8')).toMatch(/export type DersKartiDto = \{[\s\S]*?\n {2}sunucuAcar: boolean;/);
  });
});

describe('S2 her Server kalıbına tek sözleşme dosyası', () => {
  it('13 dosya, kalıp başına bir, Server sırasıyla', () => {
    const dosyalar = fs.readdirSync(path.join(D, 'tipler')).filter(f => f.endsWith('.ts')).map(f => f.slice(0, -3)).sort();
    expect(dosyalar).toEqual([...TRAIN_KALIPLARI].sort());
    expect(SOZLESMELER.map(c => c.kalip)).toEqual([...TRAIN_KALIPLARI]);
  });
  olcumlu(serverVar, 'Server')('dosyanın dersleri = Server\'ın o kalıptaki ders dosyaları (P13 yok)', () => {
    const kalibina: Record<string, string[]> = {};
    let okunan = 0;
    for (let n = 1; n <= 18; n++) {
      const id = `P${String(n).padStart(2, '0')}`;
      const t = gitOku(SERVER.kok, SERVER.ref, `src/content/sk/train/dersler/${id.toLowerCase()}.json`);
      if (t === null) continue;
      okunan++;
      (kalibina[(JSON.parse(t) as { kalip: string }).kalip] ??= []).push(id);
    }
    expect(okunan).toBe(17);
    for (const c of SOZLESMELER) expect([c.kalip, Object.keys(c.dersler)]).toEqual([c.kalip, kalibina[c.kalip]]);
  });
  it('sözleşmedeki her şema adı üretilmiş listede (tsc de söyler; çalışma anı ikinci çivi)', () => {
    for (const c of SOZLESMELER) {
      for (const p of Object.values(c.dersler)) {
        for (const [k, v] of Object.entries(p)) if (k !== 'izleme') expect(SEMA_ADLARI).toContain(v);
      }
    }
  });
});

// iOS ikizinin Server-şekilli fikstürleri (her biri hangi Server commit'inin Zod'undan geçtiğini yazar). parça → fikstür anahtarı.
const FIKSTURLER: ReadonlyArray<{ dosya: string; ders: string; anahtar: Partial<Record<KalipParcasi | 'izleme', string>> }> = [
  { dosya: 'sk_p09_t9_fikstur.json', ders: 'P09', anahtar: { onizleme: 'onizleme', gorunur: 'gorunurDurum' } },
  { dosya: 'sk_p10_t9_fikstur.json', ders: 'P10', anahtar: { onizleme: 'onizleme', gorunur: 'gorunurDurum' } },
  { dosya: 'sk_p11_t9_fikstur.json', ders: 'P11', anahtar: { onizleme: 'onizleme', gorunur: 'gorunurDurum' } },
  { dosya: 'sk_p12_t9_fikstur.json', ders: 'P12', anahtar: { onizleme: 'onizleme', gorunur: 'gorunurDurum' } },
  { dosya: 'sk_p12a_fikstur.json', ders: 'P12', anahtar: { onizleme: 'onizleme', gorunur: 'gorunurDurum' } },
  { dosya: 'sk_p15_t9_fikstur.json', ders: 'P15', anahtar: { onizleme: 'onizleme', gorunur: 'gorunurDurum', sonuc: 'sonuc', karne: 'karne', izleme: 'izleme' } },
  { dosya: 'sk_p16_t9_fikstur.json', ders: 'P16', anahtar: { onizleme: 'onizleme', gorunur: 'gorunurDurum', sonuc: 'sonuc', karne: 'karne', izleme: 'izleme' } },
  { dosya: 'sk_p17_t9_fikstur.json', ders: 'P17', anahtar: { onizleme: 'onizleme', gorunur: 'gorunurDurum', turKarnesi: 'turKarnesi', karne: 'dersKarnesi' } },
  { dosya: 'sk_p18_t9_fikstur.json', ders: 'P18', anahtar: { onizleme: 'onizleme', gorunur: 'gorunurDurum', karne: 'karne', izleme: 'izleme' } },
];
/** SeferDto izleme alanı → şeması (üretilmiş SeferDto adlandırır). */
const IZLEME: Record<string, SemaAdi> = { p15Izleme: 'P15Izleme', p16Izleme: 'P16Izleme', p18Izleme: 'P18Izleme' };

type Vaka = { sema: SemaAdi; deger: unknown; ad: string; ders: string; parca: string; kalip: string };
const vakalar = (): Vaka[] => {
  const out: Vaka[] = [];
  for (const f of FIKSTURLER) {
    const t = gitOku(IOS.kok, IOS.ref, `tools/numbers/${f.dosya}`);
    if (t === null) throw new Error(`${f.dosya} @ ${IOS.ref} yok`);
    const j = JSON.parse(t) as Record<string, Array<{ ad: string; yanit: unknown }>>;
    const ds = dersSozlesmesi(f.ders)!;
    for (const [parca, anahtar] of Object.entries(f.anahtar)) {
      const sema = parca === 'izleme' ? IZLEME[ds.parca.izleme as string] : (ds.parca as Record<string, SemaAdi>)[parca];
      for (const c of j[anahtar!]!) out.push({ sema, deger: c.yanit, ad: `${f.dosya} ${anahtar} ${c.ad}`, ders: f.ders, parca, kalip: ds.kalip });
    }
  }
  return out;
};

describe('S3 iOS sözleşme fikstürleri sözleşmeden geçer', () => {
  olcumlu(iosVar, 'iOS')(`her fikstürün her vakası uyar ve etiketlenir (iOS ${IOS.ref})`, () => {
    const v = vakalar();
    expect(v.length).toBeGreaterThanOrEqual(80);
    for (const c of v) {
      expect([c.ad, c.sema, c.deger === null]).toEqual([c.ad, expect.any(String), false]);
      expect([c.ad, semaOku(c.sema, c.deger) !== null]).toEqual([c.ad, true]);
      // Ayrık birleşim: `kalip` + `ders` etiketi, veri değerin kendisi.
      const m = DOSYALAR[c.kalip];
      const etiketle = c.parca === 'gorunur' ? m.gorunurEtiketle : c.parca === 'onizleme' ? m.onizlemeEtiketle : null;
      if (typeof etiketle === 'function') expect([c.ad, etiketle(c.ders, c.deger)]).toEqual([c.ad, { kalip: c.kalip, ders: c.ders, veri: c.deger }]);
    }
  });
  olcumlu(iosVar, 'iOS')('etiket başka dersin şemasıyla okumaz: P11 önizlemesi P12 dalından geçmez', () => {
    const p11 = vakalar().find(c => c.ders === 'P11' && c.parca === 'onizleme')!;
    expect(tpSlTur.onizlemeEtiketle('P11', p11.deger)).not.toBeNull();
    expect(tpSlTur.onizlemeEtiketle('P12', p11.deger)).toBeNull();
    expect(tpSlTur.onizlemeEtiketle('P05', p11.deger)).toBeNull(); // P05'in önizlemesi yok
  });
});

describe('S4 biçim sınaması', () => {
  const kart = {
    id: 'P99', baslik: 't', vaat: 'v', kalip: 'yarinin-kalibi', tur: 'KARAR', yol: null, sure: null, yayma: null, turSuresi: null,
    bitis: null, okuma: null, bolge: null, tahmin: null, mumSecimi: null, adim: null, itki: null, kaynakIzleri: [], oyuncuDurumu: 'acik',
    kosul: null, sunucuAcar: false, yeniSeferAcilis: null,
  };
  it('bilinmeyen anahtar ve bilinmeyen sayım değeri kalır (yeni Server), bozuk tür düşer', () => {
    expect(semaOku('DersKartiDto', kart)).toBe(kart);
    expect(semaOku('DersKartiDto', { ...kart, yarinkiAlan: 1 })).not.toBeNull();
    expect(semaOku('DersKartiDto', { ...kart, sunucuAcar: 'true' })).toBeNull();
    expect(semaOku('DersKartiDto', { ...kart, kalip: '' })).toBeNull();
    const eksik: Record<string, unknown> = { ...kart };
    delete eksik.sunucuAcar;
    expect(semaOku('DersKartiDto', eksik)).toBeNull();
  });
  it('etiketli birleşim etiketin tam değeriyle seçer; sabit tutar', () => {
    const kesik = { W: 0, sym: 'BTCUSDT', kesik: true };
    expect(semaOku('AkisKesik', kesik)).toBe(kesik);
    expect(semaOku('AkisKesik', { ...kesik, kesik: false })).toBeNull();
    expect(semaOku('SikismaKarari', { secim: 'GIT' })).not.toBeNull();
    expect(semaOku('SikismaKarari', { secim: 3 })).toBeNull();
    expect(semaOku('TrainHataKodu', null)).toBeNull();
  });
});

describe('S5 kalıp dosyası yalnız ad taşır', () => {
  it('parser · istek · yol · hesap yok', () => {
    for (const f of fs.readdirSync(path.join(D, 'tipler'))) {
      const src = fs.readFileSync(path.join(D, 'tipler', f), 'utf8');
      expect([f, /typeof |JSON\.parse|apiClient|\/sk\/train|\* ?100|\/ ?100/.test(src)]).toEqual([f, false]);
    }
  });
});

// Bozma: her alan düşürülür ve yanlış türe çevrilir. RN'nin bilerek hoşgörülü olduğu iki yer (bilinmeyen anahtar · bilinmeyen
// sayım değeri) bozmada doğmaz; aralık/regex sınırı RN'de yok (istemci hesap yapmaz, Server yazdı) — bozma türü değiştirir.
const yanlisTur = (v: unknown): unknown => (typeof v === 'string' ? 7 : typeof v === 'number' ? 'x' : typeof v === 'boolean' ? 'x' : v === null ? { yanlis: true } : Array.isArray(v) ? 'x' : 7);
const bozmalar = (v: unknown): unknown[] => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return [];
  const o = v as Record<string, unknown>;
  return Object.keys(o).flatMap(k => {
    const eksik = { ...o };
    delete eksik[k];
    return [eksik, { ...o, [k]: yanlisTur(o[k]) }];
  });
};

describe('S6 RN sınaması Server Zod\'una çivili', () => {
  olcumlu(iosVar && serverVar, 'iOS + Server')('fikstür vakaları ve bozulmuşları: semaOku hükmü = Server safeParse hükmü', () => {
    const girdi: Array<{ sema: SemaAdi; deger: unknown; ad: string }> = [];
    for (const c of vakalar()) {
      girdi.push({ sema: c.sema, deger: c.deger, ad: c.ad });
      bozmalar(c.deger).forEach((d, i) => girdi.push({ sema: c.sema, deger: d, ad: `${c.ad} bozma ${i}` }));
    }
    const dosya = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rn-rp-')), 'girdi.json');
    fs.writeFileSync(dosya, JSON.stringify(girdi.map(({ sema, deger }) => ({ sema, deger }))));
    const r = spawnSync('node', [path.join(D, 'sozlesme/uret.mjs'), '--zod-sina', dosya], { encoding: 'utf8', env: process.env, maxBuffer: 64 * 1024 * 1024 });
    fs.rmSync(path.dirname(dosya), { recursive: true, force: true });
    expect(r.status === 0 ? '' : r.stderr).toBe('');
    const server = JSON.parse(r.stdout) as boolean[];
    expect(server).toHaveLength(girdi.length);
    const fark = girdi.filter((g, i) => (semaOku(g.sema, g.deger) !== null) !== server[i]).map(g => g.ad);
    expect(fark).toEqual([]);
    expect(girdi.length).toBeGreaterThanOrEqual(500);
    expect(server.filter(x => !x).length).toBeGreaterThan(200); // bozmaların çoğu Server'da da düşer (sınama boş değil)
  }, 120_000);
});

/** iOS fikstürünün `beklenen` dizesi (`tur[.neden[.sayı]]`, `nil` = neden yok) → RN vakası. */
const beklenenden = (b: string): TrainHatasi => {
  const [tur, neden, sayi] = b.split('.');
  if (tur === 'kutuDegisti') return { tur, neden: neden === 'nil' ? undefined : (neden as never) };
  if (tur === 'rejimReddi') return { tur, neden: neden as never, kalanMum: sayi === undefined ? undefined : Number(sayi) };
  if (tur === 'bolgeReddi' || tur === 'kabulRetReddi' || tur === 'ikiliReddi') return { tur, neden: neden as never } as TrainHatasi;
  return { tur } as TrainHatasi;
};

describe('S7 hata sınıfları iOS SKTrainHatasi.sinifla vektörlerine birebir', () => {
  olcumlu(iosVar, 'iOS')('P09 + P10 fikstürlerinin hata vakaları', () => {
    let n = 0;
    for (const dosya of ['sk_p09_t9_fikstur.json', 'sk_p10_t9_fikstur.json']) {
      const j = JSON.parse(gitOku(IOS.kok, IOS.ref, `tools/numbers/${dosya}`)!) as {
        hata: Array<{ ad: string; status: number; govde: { code?: string; details?: unknown }; beklenen: string }>;
      };
      for (const h of j.hata) {
        n++;
        const bulunan = hataSinifla({ status: h.status, code: h.govde.code, details: h.govde.details });
        expect([dosya, h.ad, bulunan]).toEqual([dosya, h.ad, beklenenden(h.beklenen)]);
      }
    }
    expect(n).toBe(18);
  });
  it('Server listesi dışı kalan sınıflar (iOS sinifla kolları)', () => {
    const s = (status: number, code?: string, details?: unknown) => hataSinifla({ status, code, details });
    expect(s(409, 'MARKET_OFFLINE', { neden: 'SAAT_OTURUYOR' })).toEqual({ tur: 'saatOturuyor' });
    expect(s(409, 'MARKET_OFFLINE', { neden: 'FUNDING_BEKLIYOR' })).toEqual({ tur: 'fundingBekliyor' });
    expect(s(409, 'MARKET_OFFLINE', { neden: 'GOSTERGE_YOK' })).toEqual({ tur: 'gostergeYok' });
    expect(s(409, 'LESSON_LOCKED', { neden: 'ERTESI_GUN', acilis: '2026-11-14T00:00:00.000Z' })).toEqual({ tur: 'ertesiGun', acilis: '2026-11-14T00:00:00.000Z' });
    expect(s(400, 'INVALID_DECISION', { neden: 'ZIYARET_YOK' })).toEqual({ tur: 'kabulRetReddi', neden: 'ZIYARET_YOK' });
    expect(s(409, 'PENCERE_KULLANILDI')).toEqual({ tur: 'pencereKullanildi' });
    expect(s(409, 'KART_ACIK')).toEqual({ tur: 'kartAcik' });
    expect(s(404, 'PREVIEW_NOT_FOUND')).toEqual({ tur: 'bulunamadi' });
    expect(s(429, 'RATE_LIMITED_USER')).toEqual({ tur: 'sinirli' });
    expect(s(418)).toEqual({ tur: 'istekReddi' });
    expect(s(503)).toEqual({ tur: 'ulasilamadi' });
  });
  it('Server kodlarının hepsi bir sınıfa düşer (istekReddi / ulasilamadi\'ya değil)', () => {
    for (const [kod, http] of Object.entries(TRAIN_HATALARI)) {
      expect([kod, ['istekReddi', 'ulasilamadi'].includes(hataSinifla({ status: http, code: kod }).tur)]).toEqual([kod, false]);
    }
  });
  it('dersle: P04 adlı ret dersin kalıbına çevrilir; FIYATA_YAKIN eşiği MINGAP, eşik yoksa genel 400 satırı', () => {
    const ders = (kalip: string, mingap?: number) => ({
      kalip,
      sabitler: (mingap === undefined ? {} : { MINGAP: { deger: mingap, kaynakIzi: 'x' } }) as Record<string, { deger: unknown; kaynakIzi: string }>,
    });
    const yakin: TrainHatasi = { tur: 'bolgeReddi', neden: 'FIYATA_YAKIN' };
    expect(dersle(yakin, ders('bolge', 0.5))).toEqual({ tur: 'bolgeReddi', neden: 'FIYATA_YAKIN', esik: 0.5 });
    expect(dersle(yakin, ders('kabul-ret', 0.25))).toEqual({ tur: 'kabulRetReddi', neden: 'FIYATA_YAKIN', esik: 0.25 });
    expect(dersle({ tur: 'bolgeReddi', neden: 'TUR_DOLU' }, ders('rejim'))).toEqual({ tur: 'rejimReddi', neden: 'TUR_DOLU' });
    expect(dersle({ tur: 'bolgeReddi', neden: 'TUR_DOLU' }, ders('ikili'))).toEqual({ tur: 'ikiliReddi', neden: 'TUR_DOLU' });
    expect(hataMetni(dersle(yakin, ders('bolge', 0.5)))).toBe('Too close to the live price. Leave at least 0.5 ATR.');
    expect(hataMetni(yakin)).toBe('That choice is not valid for this round.');
    expect(hataMetni({ tur: 'rejimReddi', neden: 'TUR_DOLU' })).toBe('All 3 reads of this round are locked. Results come as each window closes.');
    expect(hataMetni({ tur: 'kutuDegisti' })).toBe('The box changed. Check it and lock again.');
  });
});


// ── R-A: önizleme ucu + ritmi (kalıp dilimleri bunu çağırır; yalnız `baglam.etkin` iken kurulur) ──────────────

describe('R-A önizleme', () => {
  const get = apiClient.get as jest.Mock;
  beforeEach(() => get.mockReset());
  it('GET /sefer/:id/onizleme sorguyla; şekli kalıbın sözleşmesi sınar, uymayan cevap ulasilamadi', async () => {
    const dto = { kalip: 'rejim' };
    get.mockResolvedValue({ data: dto });
    const ok = await onizlemeOku('s 1', v => v as object, { a: 'BTC USDT', b: 3, c: undefined, d: '' });
    expect(get).toHaveBeenLastCalledWith('/sk/train/sefer/s%201/onizleme?a=BTC%20USDT&b=3');
    expect(ok).toEqual({ veri: dto });
    expect(await onizlemeOku('s1', () => null)).toEqual({ hata: { tur: 'ulasilamadi' } });
    expect(get).toHaveBeenLastCalledWith('/sk/train/sefer/s1/onizleme');
    get.mockResolvedValue({ error: { status: 404, code: 'PREVIEW_NOT_FOUND' } });
    expect(await onizlemeOku('s1', v => v)).toEqual({ hata: { tur: 'bulunamadi' } });
  });

  describe('ritim', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());
    const kos = (cevaplar: Array<Sonuc<number>>, bekle: (v: number) => number | null) => {
      const yazilan: Array<Sonuc<number>> = [];
      let i = 0;
      const sor = jest.fn(async () => cevaplar[Math.min(i++, cevaplar.length - 1)]);
      const durdur = onizlemeRitmi({ sor, yaz: s => yazilan.push(s), bekle, rastgele: () => 0 });
      return { sor, yazilan, durdur };
    };
    const ilerle = async (ms: number) => { await jest.advanceTimersByTimeAsync(ms); };
    it('cevap → bekle(veri) ms sonra yeniden; null = dur', async () => {
      const { sor, yazilan, durdur } = kos([{ veri: 1 }, { veri: 2 }, { veri: 3 }], v => (v < 3 ? 5_000 : null));
      await ilerle(0);
      expect(sor).toHaveBeenCalledTimes(1);
      await ilerle(4_999);
      expect(sor).toHaveBeenCalledTimes(1);
      await ilerle(1);
      expect(sor).toHaveBeenCalledTimes(2);
      await ilerle(5_000);
      expect(sor).toHaveBeenCalledTimes(3);
      await ilerle(60_000);
      expect(sor).toHaveBeenCalledTimes(3);
      expect(yazilan.map(s => s.veri)).toEqual([1, 2, 3]);
      durdur();
    });
    it('hata → geri çekilme 1 · 2 · 4 sn (rastgele 0 = yarısı); 429 tavanda (30 sn, yarısı 15); başarı sayacı sıfırlar', async () => {
      const h = (tur: 'ulasilamadi' | 'sinirli'): Sonuc<number> => ({ hata: { tur } });
      const sira = [h('ulasilamadi'), h('ulasilamadi'), h('ulasilamadi'), h('sinirli'), { veri: 1 }, h('ulasilamadi')];
      const anlar: number[] = [];
      const durdur = onizlemeRitmi({
        sor: async () => { anlar.push(Date.now()); return sira[anlar.length - 1] ?? { veri: 1 }; },
        yaz: () => undefined,
        bekle: () => 1_000,
        rastgele: () => 0,
      });
      await ilerle(0);
      await ilerle(500 + 1_000 + 2_000 + 15_000 + 1_000 + 500);
      const fark = anlar.slice(1).map((t, i) => t - anlar[i]);
      expect(fark.slice(0, 6)).toEqual([500, 1_000, 2_000, 15_000, 1_000, 500]);
      durdur();
    });
    it('kalıcı hata döngüyü bitirir (modül kapalı · hesap · kayıt yok · sefer kapalı)', async () => {
      for (const tur of ['modulKapali', 'hesapGerekli', 'bulunamadi', 'seferKapali'] as const) {
        const { sor, durdur } = kos([{ hata: { tur } }], () => 1_000);
        await ilerle(120_000);
        expect([tur, sor.mock.calls.length]).toEqual([tur, 1]);
        durdur();
      }
    });
    it('durdurulunca uçan cevap yazılmaz, zamanlayıcı kalmaz', async () => {
      let coz!: (s: Sonuc<number>) => void;
      const yaz = jest.fn();
      const durdur = onizlemeRitmi({ sor: () => new Promise<Sonuc<number>>(r => { coz = r; }), yaz, bekle: () => 1_000 });
      durdur();
      coz({ veri: 1 });
      await ilerle(10_000);
      expect(yaz).not.toHaveBeenCalled();
      expect(jest.getTimerCount()).toBe(0);
    });
  });
});
