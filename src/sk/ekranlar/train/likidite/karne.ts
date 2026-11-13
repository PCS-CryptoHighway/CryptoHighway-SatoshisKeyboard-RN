/**
 * TRAIN · P07 tur defteri + iz + karne saf katmanı (R-6) — iOS `SKP07KarneSunum` (1731cd52 `SKP07Karnesi.swift` P07-SAF).
 *
 * Kapanan likidite turunun defteri pilot P07-A017 kare 3 sırasıyla: başlık + FILLED saati · gösterim sırasıyla (turun
 * `sembol`ü, grup sırası değil) parite kartı (SPREAD · PTS + rol · altı satır) · özet (ROUND SCORE · ORDER · CAMPAIGN) ·
 * kilit satırı · kare 4 «Guess vs book» izi (dersin `MERDIVEN` uçları arasında log konum) · ROUND n/N DONE. Karne bölümü
 * TOTAL SCORE (`puanToplam` / `puanTavani`).
 * HESAP YOK (KARAR 61): her sayı turun `sonuc`undan; SLIP · FEE · TOTAL defterin sentleri (birim çevirisi), brüt/net/başa
 * baş sunucunun $'ı. Tek türetme OFF BY yönü: sunucunun `kat`ı < 1 ise tersi «N× less» (gösterim). Alan yoksa «—».
 */
import { carpanMetni, sayiMetni, yuzdeSabit, type SayiDili } from '../../../sayi/sayi';
import { metin as dolarMetni, p1xMetni } from '../../../para/sanalDolar';
import { cogulTf, t, tf } from '../dil';
import { eksenEtiketi } from './sunum';

export type Rol = 'metin' | 'soluk' | 'veri' | 'zarar' | 'vurgu';
export type Parca = { metin: string; rol: Rol };
export type Satir = { etiket: string; deger: Parca[] };
export type Iz = { tahmin: number; gercek: number };
export type Parite = { sembol: string; makas: string | null; puan: Parca; satirlar: Satir[]; iz: Iz | null };
export type Olcek = { metin: string; konum: number };
export type TurDefteri = { baslik: string; dolum: string; pariteler: Parite[]; ozet: Satir[]; kilit: string; tamam: string; olcek: Olcek[] };
export type TurGirdisi = {
  sira: number; sembol: string; hedefTur: number | null; seferPuanlari: readonly number[]; kaymaTaban: number | null;
  kilitSn: number | null; merdiven: readonly number[];
  /** Saat dilimi: cihaz (varsayılan) ya da UTC (sınav). */
  utc?: boolean;
};

type Nesne = Record<string, unknown>;
const nesne = (v: unknown): Nesne | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Nesne) : null);
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const metinAl = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const mantik = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null);
const sent = (v: unknown): number | null => {
  const n = sayi(v);
  return n !== null && Number.isInteger(n) ? n : null;
};
const tam = (n: number, dil: SayiDili): string => sayiMetni(n, dil, { min: 0, max: 0 });
/** LEVELS EATEN · BOOK OUT satırının rolü (iOS `.zarar`): defterin bitmesi bir durumdur, para yönü değil (`yonRolu` dışı). */
const DEFTER_BITTI_ROLU: Rol = 'zarar';

/** İşaretsiz yüzde (iOS `SKSayi.yuzdeIsaretsiz`): EN `0.059%` · TR `%0,059`. */
export const yuzde = (p: number, hane: number, dil: SayiDili): string => yuzdeSabit(p, dil, hane);
/** Pilot `gstr(g)`: tahmin eksi işaretli, hane büyüklüğe göre. */
export const tahminMetni = (g: number, dil: SayiDili): string => yuzdeSabit(-g, dil, g < 0.01 ? 3 : g < 0.1 ? 2 : g < 1 ? 1 : 0);
/** Pilot `kay(s, alt)`: taban altı «<0.001%»; defter bittiyse «≥»; eksi işaretli (Server `kaymaDegeri`). */
export const kaymaMetni = (slip: number, out: boolean, taban: number, dil: SayiDili): string =>
  slip < taban ? `<${yuzde(taban, 3, dil)}` : (out ? '≥' : '') + yuzdeSabit(-slip, dil, slip < 0.01 ? 4 : slip < 0.1 ? 3 : 2);
/** Pilot `kat(x)`: ≥ 1 «N× more», < 1 tersi «N× less»; ≥ 10 tam, altı 1 hane; taban altı az yönünde «>». */
export const sapmaMetni = (kat: number, slip: number | null, taban: number, dil: SayiDili): string => {
  const fazla = kat >= 1;
  const k = fazla ? kat : 1 / kat;
  if (!Number.isFinite(k)) return '—';
  const alt = !fazla && (slip ?? 0) < taban ? '>' : '';
  const h = k >= 10 ? 0 : 1;
  return `${alt}${carpanMetni(k, dil, { min: h, max: h })} ${t(fazla ? 'sk.train.p07.karne.fazla' : 'sk.train.p07.karne.az')}`;
};
/**
 * Pilot `u3`: tek satır sözleşmesi — $100 ve üstü kuruşsuz (iOS `SKSayi.fiyat(…, hane: 0)`). Sent tam sayısı tam dolara
 * yuvarlanır (sıfırdan uzağa; birim, hesap değil) ve kuruş hanesi yazılmaz.
 */
export const ucMetni = (p1x: number, dil: SayiDili): string => {
  const artik = p1x % 100;
  if (Math.abs(p1x) < 10000) return p1xMetni(p1x, dil);
  const yuvarlak = p1x + (artik >= 50 ? 100 - artik : artik <= -50 ? -100 - artik : -artik);
  return p1xMetni(yuvarlak, dil).replace(/[.,]\d{2}$/, '');
};
/** Pilot `fp(p)`: ≥ 1000 → 2 · ≥ 1 → 4 · ≥ 0.01 → 5 · altı 7 hane. */
export const fiyatHanesi = (f: number): number => (f >= 1000 ? 2 : f >= 1 ? 4 : f >= 0.01 ? 5 : 7);
const fiyat = (f: number, hane: number, dil: SayiDili): string => `$${sayiMetni(f, dil, { min: hane, max: hane })}`;
/** Saat `HH:mm:ss` (pilot `toTimeString().slice(0,8)`); alan yoksa «—». */
export const saat = (ms: number | null, utc = false): string => {
  if (ms === null || !Number.isFinite(ms)) return '—';
  const d = new Date(ms);
  const iki = (n: number) => String(n).padStart(2, '0');
  return utc ? `${iki(d.getUTCHours())}:${iki(d.getUTCMinutes())}:${iki(d.getUTCSeconds())}` : `${iki(d.getHours())}:${iki(d.getMinutes())}:${iki(d.getSeconds())}`;
};
/** Dersin `MERDIVEN` sabiti (`"0.001,0.002,…,10"`) → basamaklar; çözülmezse boş (iz çizilmez). */
export const merdivenOku = (v: unknown): number[] =>
  typeof v === 'string' ? v.split(',').map(s => s.trim()).filter(Boolean).map(Number).filter(n => Number.isFinite(n)) : [];

/** Kapanan turun defteri; sonuç parite taşımıyorsa `null`. */
export const turDefteri = (sonuc: unknown, g: TurGirdisi, dil: SayiDili): TurDefteri | null => {
  const s = nesne(sonuc);
  const ham = Array.isArray(s?.semboller) ? (s!.semboller as unknown[]) : null;
  if (!s || !ham) return null;
  const bySym = new Map<string, Nesne>();
  const sunucuSirasi: string[] = [];
  for (const v of ham) {
    const o = nesne(v);
    const sym = metinAl(o?.sym);
    if (!o || !sym) continue;
    bySym.set(sym, o);
    sunucuSirasi.push(sym);
  }
  if (bySym.size === 0) return null;
  // Gösterim sırası turun `sembol`ünden (S-P07 (a)); aynı küme değilse sunucunun sırası.
  const gosterim = g.sembol.split(',');
  const ayni = new Set(gosterim).size === new Set(sunucuSirasi).size && gosterim.every(x => bySym.has(x));
  const sirali = ayni ? gosterim : sunucuSirasi;
  const taban = g.kaymaTaban ?? 0.001;
  const uclar = g.merdiven.filter(x => x > 0);
  const enAz = uclar.length ? Math.min(...uclar) : null;
  const lx0 = enAz === null ? null : Math.log10(enAz);
  const lx1 = uclar.length ? Math.log10(Math.max(...uclar)) : null;
  const konum = (d: number): number | null => {
    if (lx0 === null || lx1 === null || !(lx1 > lx0) || !Number.isFinite(d)) return null;
    return Math.min(1, Math.max(0, (Math.log10(Math.max(d, enAz!)) - lx0) / (lx1 - lx0)));
  };
  const pariteler: Parite[] = sirali.flatMap(sym => {
    const x = bySym.get(sym);
    if (!x) return [];
    const gg = sayi(x.g);
    const slip = sayi(x.slip);
    const out = mantik(x.out) ?? false;
    const kat = sayi(x.kat);
    const p = sayi(x.p);
    const sp = sayi(x.spread);
    const makas = sp === null ? null : `${t('sk.m3.piyasa.defter.makas')} ${sp < taban ? `<${yuzde(taban, 3, dil)}` : yuzde(sp, 3, dil)}`;
    const puanRol: Rol = (p ?? 0) >= 85 ? 'veri' : (p ?? 0) >= 50 ? 'vurgu' : 'zarar';
    const puan: Parca = p !== null && Number.isInteger(p)
      ? { metin: cogulTf('sk.train.p07.karne.puan', p, tam(p, dil)), rol: puanRol }
      : { metin: '—', rol: 'soluk' };
    const lv = sayi(x.lv);
    const lvMetni = lv === null ? '—' : tam(lv, dil);
    const ucretli = [x.kaymaP1x, x.ucretP1x, x.toplamP1x].map(v => {
      const c = sent(v);
      return c === null ? '—' : ucMetni(c, dil);
    });
    const got = sayi(x.got);
    const net = sayi(x.net);
    const be = nesne(x.basabas);
    const bp = sayi(be?.p);
    const bd = sayi(be?.d);
    const satirlar: Satir[] = [
      { etiket: t('sk.train.p07.karne.tahminGercek'), deger: [
        { metin: gg === null ? '—' : tahminMetni(gg, dil), rol: 'vurgu' }, { metin: ' → ', rol: 'metin' },
        { metin: slip === null ? '—' : kaymaMetni(slip, out, taban, dil), rol: 'zarar' },
      ] },
      { etiket: t('sk.train.p07.karne.sapma'), deger: [{ metin: kat === null ? '—' : sapmaMetni(kat, slip, taban, dil), rol: 'metin' }] },
      { etiket: t('sk.train.p07.karne.kademe'), deger: [{ metin: out ? `${lvMetni} · ${t('sk.train.p07.karne.defterBitti')}` : lvMetni, rol: out ? DEFTER_BITTI_ROLU : 'metin' }] },
      { etiket: t('sk.train.p07.karne.kaymaUcretToplam'), deger: [{ metin: ucretli.join(' · '), rol: 'vurgu' }] },
      { etiket: t('sk.train.p03.brutNet'), deger: [
        { metin: got === null ? '' : `${dolarMetni(got, dil)} → `, rol: 'metin' }, { metin: net === null ? '—' : dolarMetni(net, dil), rol: 'veri' },
      ] },
      { etiket: t('sk.train.ikiplan.basaBasHareketi'), deger: [
        { metin: bp !== null && bd !== null ? `+${yuzde(bp, 2, dil)} · +${fiyat(bd, fiyatHanesi(bd), dil)}` : '—', rol: 'metin' },
      ] },
    ];
    const a = gg === null ? null : konum(gg);
    const b = slip === null ? null : konum(slip);
    return [{ sembol: sym, makas, puan, satirlar, iz: a !== null && b !== null ? { tahmin: a, gercek: b } : null }];
  });
  const puan = sayi(s.puan);
  const tavan = sayi(s.puanTavani);
  const dogru = mantik(s.sira);
  const ozet: Satir[] = [
    { etiket: t('sk.train.p07.karne.turPuani'), deger: [{ metin: `${puan === null ? '—' : tam(puan, dil)}/${tavan === null ? '—' : tam(tavan, dil)}`, rol: 'metin' }] },
    { etiket: t('sk.train.p07.karne.sira'), deger: [
      dogru === null ? { metin: '—', rol: 'soluk' } : dogru ? { metin: t('sk.train.p07.karne.dogru'), rol: 'veri' } : { metin: t('sk.train.p07.karne.yanlis'), rol: 'zarar' },
    ] },
  ];
  if (g.seferPuanlari.length) ozet.push({ etiket: t('sk.train.etiket.sefer'), deger: [{ metin: g.seferPuanlari.map(n => tam(n, dil)).join(' · '), rol: 'metin' }] });
  const turNo = String(g.sira);
  const hedef = g.hedefTur === null ? '—' : String(g.hedefTur);
  // W4: iz ekseni kare 2 merdiveninin ekseniyle TEK biçim (`eksenEtiketi`).
  const izBasamaklari = g.merdiven.filter(d => d === 0.01 || d === 0.1 || d === 1);
  const olcek = izBasamaklari.flatMap(d => {
    const k = konum(d);
    return k === null ? [] : [{ metin: eksenEtiketi(d, d === izBasamaklari[izBasamaklari.length - 1], dil), konum: k }];
  });
  return {
    baslik: tf('sk.train.p07.karne.baslik', turNo),
    dolum: tf('sk.train.p07.karne.dolum', saat(sayi(s.dolumMs), g.utc)),
    pariteler,
    ozet,
    kilit: tf('sk.train.p07.karne.kilit', saat(sayi(s.kilitMs), g.utc), g.kilitSn === null ? '—' : tam(g.kilitSn, dil)),
    tamam: tf('sk.train.p07.karne.tamam', turNo, hedef),
    olcek,
  };
};

/** Karne bölümü: TOTAL SCORE (sunucunun `puanToplam` / `puanTavani`); karne % ve NET seferin ortak satırlarıdır. */
export const karneSatirlari = (k: unknown, dil: SayiDili): Satir[] => {
  const o = nesne(k);
  const top = sayi(o?.puanToplam);
  const tavan = sayi(o?.puanTavani);
  if (top === null || tavan === null) return [];
  return [{ etiket: t('sk.train.p07.karne.toplamPuan'), deger: [{ metin: `${tam(top, dil)}/${tam(tavan, dil)}`, rol: 'metin' }] }];
};
