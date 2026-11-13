/**
 * TRAIN · kalıp `zamana-yayma` P06 saf katmanı (R-5, React'sız) — iOS eşleri: `SKKalipZamanaYayma` (özet · kilit ·
 * `aralikUzun` · `an`), `SKP06Parcalari` › `SKIkiPlan` · `SKIkiPlanSaf` · `SKIkiPlanSunum` (kare 3), `SKP06Karnesi` ›
 * `SKIkiPlanKarneSunum` (kare 4). Web ikizi `patterns/zamana-yayma/sunum.ts` (W-5).
 *
 * HESAP YOK (KARAR 61 · `nobet.sh`): her sayı sunucunun — kurulum önizlemesi (`GET /sefer/:id/onizleme`), koşan turun
 * `gorunurDurum`u, sefer karnesinin `plan`ı (Server `ZamanaYaymaSonucu`). Burada okuma, birim (P1X → $ `bicim`ten, oran →
 * yüzde `defter/sunum.oranYuzdesi`), biçim ve rol. Alan yoksa «—».
 */
import { isaretli as usdIsaretli, metin as usdYaz, seciliParaDili } from '../../../../para/sanalDolar';
import { fiyatDolar, oranMetni, sayiMetni, yuzdeMetni } from '../../../../sayi/sayi';
import type { SkRol } from '../../../../ekran/tema';
import { t, tf } from '../../dil';
import { aralik as kisaAralik, para, pnl, pnlRolu } from '../../bicim';
import { kisaAd, oranYuzdesi, yonRolu } from '../../defter/sunum';
import type { HamNesne } from '../../tipler';
import type { ZamanaYaymaGorunurDurum, ZamanaYaymaOnizlemeDto } from '../../sozlesme/sunucu';

export const BOS = '—';
const dil = seciliParaDili;

// ── Plan rolü (iOS `SKIkiPlan`) ─────────────────────────────────────────────

export type PlanAnahtari = 'now' | 'spread';
export const PLANLAR: readonly PlanAnahtari[] = ['now', 'spread'];
/** Sunucunun plan anahtarı → ad; ikisinden biri değilse `null`. */
export const planAdi = (p: string | null | undefined): string | null =>
  p === 'now' ? t('sk.train.ikiplan.simdi') : p === 'spread' ? t('sk.train.ikiplan.parcali') : null;
/** P06-PLAN §4 S3: karşılaştırma planı «HEPSİ ŞİMDİ» menekşe (iOS `rdlMenekse`, X167 — gold değil), parçalı veri. */
export const PLAN_ROLU: Readonly<Record<PlanAnahtari, SkRol>> = { now: 'menekse', spread: 'veri' };

// ── Biçimler (iOS SKSayi · SKSanalDolar; tek ev `para/sanalDolar` + `sayi/sayi`) ──

/** `$5,000.00` (iOS `SKSanalDolar.metin`). */
export const usd = (x: number): string => usdYaz(x, dil());
/** İşaretli $, sente yuvarlanınca sıfır işaretsiz (iOS `SKSanalDolar.pnl`). */
export const usdPnl = (x: number): string => (yonRolu(x) === 'soluk' ? usdYaz(x, dil()) : usdIsaretli(x, dil()));
/** Çağıranın hanesiyle fiyat (iOS `SKSayi.fiyat(_:dil:hane:)`): `$` önde, eksi `$`dan önce. */
export const fiyatHane = (f: number, hane: number): string => {
  const s = sayiMetni(f, dil(), { min: hane, max: hane });
  if (s === BOS) return s;
  return s.startsWith('-') ? `-$${s.slice(1)}` : `$${s}`;
};
/** Piyasa fiyatı (iOS `SKSanalDolar.fiyat`: `fiyatBasamagi`). */
export const piyasaFiyati = (f: number): string => fiyatDolar(f, dil());
/** Pilot `eksi` (:324): ücret eksi işaretiyle; sıfır işaretsiz (iOS `SKIkiPlanKarneSunum.eksi`). */
export const eksi = (x: number): string => (yonRolu(x) === 'soluk' ? usdYaz(x, dil()) : `-${usdYaz(x, dil())}`);
/** Ücret P1X'i eksi işaretiyle (karne `ucretP1x`; birim `bicim.para`). */
const eksiP1x = (p1x: number): string => (pnlRolu(p1x) === 'soluk' ? para(p1x) : `-${para(p1x)}`);
/** Pilot `kaba` (:417): 1000 üstü 0 hane, altı 2 hane. */
export const kaba = (f: number): string => fiyatHane(f, f > 1000 ? 0 : 2);
/** Adet: çağıranın hanesi. */
export const adetMetni = (n: number, hane: number): string => sayiMetni(n, dil(), { min: hane, max: hane });
/** Dersin `FEE` oranı → `FEE · 0.1%` (iOS `SKSayi.bps(oran × 10 000)`: yüzde birimi, en çok 2 hane). */
export const ucretEtiketi = (oran: number | null): string =>
  tf('sk.train.etiket.ucret', oran === null ? BOS : oranMetni(oranYuzdesi(oran), dil(), 2));

/** Pilot `SYMS.q` (P06-Y012:327): adet hanesi — sunucuda alanı yok, biçim kuralı; tanınmayan sembol 6 (iOS `SKIkiPlanSaf`). */
export const adetHanesi = (sembol: string): number => ({ BTC: 6, ETH: 5, SOL: 3 } as Record<string, number>)[kisaAd(sembol)] ?? 6;

// ── Kare 2 · kurulum ───────────────────────────────────────────────────────

export type Plan = { sembol: string; tutar: number; parca: number; aralik: string };
export const ayniPlan = (a: Plan, b: Plan): boolean => a.sembol === b.sembol && a.tutar === b.tutar && a.parca === b.parca && a.aralik === b.aralik;

/** Pilot :442 `ivAd` uzun biçimi (`1 DAY` · TR `1 GÜN`); birim tanınmazsa kısa biçim (iOS `aralikUzun`). */
export const aralikUzun = (a: string): string => {
  const birim = a.slice(-1);
  const govde = a.slice(0, -1);
  if (!/^[+-]?\d+$/.test(govde)) return kisaAralik(a, dil());
  const n = Number(govde);
  const s = sayiMetni(n, dil(), { min: 0, max: 0 });
  switch (birim) {
    case 'm': return tf('sk.train.yayma.birim.dk', s);
    case 'h': return tf(n === 1 ? 'sk.train.yayma.birim.saat' : 'sk.train.yayma.birim.saatler', s);
    case 'd': return tf(n === 1 ? 'sk.train.yayma.birim.gun' : 'sk.train.yayma.birim.gunler', s);
    default: return kisaAralik(a, dil());
  }
};

/** Sunucunun anı (ms) → cihaz saatiyle kısa hafta günü + gün + ay + saat (pilot `tarih()` :349, iOS `EEEdMMMHHmm`); yalnız gösterim. */
export const anMetni = (ms: number): string =>
  new Intl.DateTimeFormat(dil() === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .format(new Date(ms));

export type OzetSatiri = { etiket: string; deger: string };
/** Pilot `kur-ozet`: etiketler burada, değerler sunucunun önizlemesinden; başka seçimin önizlemesi (ya da yok) «—» (bayat satır yok). */
export const ozetSatirlari = (o: ZamanaYaymaOnizlemeDto | null, secilen: Plan): OzetSatiri[] => {
  const p = o && ayniPlan(o.plan, secilen) ? o : null;
  // d1 D1: eşitlik GÖSTERİLEN metinde (kayan nokta iki «$5.00»yi ayırabilir).
  const ucret = (x: ZamanaYaymaOnizlemeDto) => {
    const [a, b] = [eksi(x.ucret.now), eksi(x.ucret.spread)];
    return a === b ? a : `${a} · ${b}`;
  };
  return [
    { etiket: t('sk.train.ikiplan.simdi'), deger: p ? tf('sk.train.yayma.ozet.simdi', usd(p.hepsiSimdiUsd)) : BOS },
    { etiket: t('sk.train.ikiplan.parcali'), deger: p ? `${p.plan.parca} × ${usd(p.parcaUsd)}` : BOS },
    { etiket: t('sk.train.yayma.ucret'), deger: p ? ucret(p) : BOS },
    { etiket: t('sk.train.yayma.takvim'), deger: p ? tf('sk.train.yayma.ozet.takvim', aralikUzun(p.plan.aralik)) : BOS },
    { etiket: t('sk.train.yayma.biter'), deger: p ? `≈ ${anMetni(p.bitisMs)}` : BOS },
  ];
};

/** d1 Z1: önizleme ŞİMDİKİ seçimin sembolü için canlı fiyatı `null` diyorsa (bayat / yok) OFFLINE. */
export const onizlemeCevrimdisi = (o: ZamanaYaymaOnizlemeDto | null, sembol: string): boolean =>
  o !== null && Object.prototype.hasOwnProperty.call(o.canli, sembol) && o.canli[sembol] == null;
/** Coin alt satırı: sunucunun önizlemedeki canlı fiyatı; yoksa «—». */
export const coinFiyati = (o: ZamanaYaymaOnizlemeDto | null, sembol: string): string => {
  const c = o?.canli[sembol];
  return c ? piyasaFiyati(c.fiyat) : BOS;
};

/** Kilit sırası pilotla aynı: süren sefer → besleme → seçim. `null` = açık. */
export type KilitSebebi = 'suruyorSatir' | 'cevrimdisi' | 'secimYok';
export const kilitSebebi = (suruyor: boolean, beslemeCanli: boolean, cevrimdisi: boolean, secim: PlanAnahtari | null): KilitSebebi | null => {
  if (suruyor) return 'suruyorSatir';
  if (!beslemeCanli || cevrimdisi) return 'cevrimdisi';
  if (secim === null) return 'secimYok';
  return null;
};
export const kilitMetni = (k: KilitSebebi): string => t(`sk.train.yayma.${k}`);

// ── Kare 3 · koşan sefer (S-P06 `gorunurDurum`) ─────────────────────────────

const iki = (n: number) => String(n).padStart(2, '0');
/** Pilot `sure(ms)`: 1 sa altında `59:59`; üstünde saniyesiz `23:59`, gün varsa `6d 23:59` (TR `6g`); negatif 0. */
export const sure = (ms: number): string => {
  const s = Number.isFinite(ms) ? Math.max(0, Math.floor(ms / 1000)) : 0;
  const [g, sa, dk, sn] = [Math.floor(s / 86_400), Math.floor((s % 86_400) / 3_600), Math.floor((s % 3_600) / 60), s % 60];
  if (s < 3_600) return `${iki(dk)}:${iki(sn)}`;
  const saat = `${iki(sa)}:${iki(dk)}`;
  return g > 0 ? tf('sk.train.ikiplan.gun', String(g), saat) : saat;
};

type SayacGirdisi = Pick<ZamanaYaymaGorunurDurum, 'siradakiParcaMs' | 'planBitisMs' | 'turBitisMs'>;
/** Parça kaldıysa SIRADAKİ PARÇA (`siradakiParcaMs`), yoksa SEFER BİTİŞİ (`planBitisMs`). */
export const sayac = (g: SayacGirdisi): { etiket: string; hedefMs: number } =>
  g.siradakiParcaMs !== null
    ? { etiket: t('sk.train.ikiplan.siradaki'), hedefMs: g.siradakiParcaMs }
    : { etiket: t('sk.train.ikiplan.bitiseKalan'), hedefMs: g.planBitisMs };
/** d3: 0'a varınca — parça bekleniyorsa WAITING FOR PRICE; sefer bitişinde sunucu turu kapatana dek ENDING…; 00:00'da donmaz. */
export const sayacMetni = (g: SayacGirdisi, simdiMs: number): string => {
  const kalan = sayac(g).hedefMs - simdiMs;
  if (kalan > 0) return sure(kalan);
  if (g.siradakiParcaMs !== null) return t('sk.train.ikiplan.fiyatBekleniyor');
  if (g.turBitisMs === null) return t('sk.train.ikiplan.kapaniyor');
  return sure(kalan);
};

export type HucreRolu = 'metin' | 'soluk' | 'veri' | 'zarar' | 'simdi' | 'parcali' | 'vurgu';
export type Hucre = { metin: string; rol: HucreRolu };
export type TabloSatiri = { etiket: string; simdi: Hucre; parcali: Hucre };
/** Hücre rolü → tema rolü (tek tablo; iOS `SKIkiPlanKarnesi.renk`, plan rolleri `SKIkiPlan.renk`). */
export const HUCRE_ROLU: Readonly<Record<HucreRolu, SkRol>> = {
  metin: 'metin', soluk: 'soluk', veri: 'veri', zarar: 'zarar', simdi: PLAN_ROLU.now, parcali: PLAN_ROLU.spread, vurgu: 'vurgu',
};

/** Rozet satırı: sembol · tutar · parça × aralık. */
export const kosuBasligi = (g: ZamanaYaymaGorunurDurum): string =>
  [kisaAd(g.plan.sembol), usd(g.plan.tutar), [String(g.plan.parca), kisaAralik(g.plan.aralik, dil())].join(' × ')].join(' · ');

/**
 * Kare 3 satırları (iOS `SKIkiPlanSunum.satirlar`) — her hücre sunucunun değeri; `canliVar` false (sunucu canlı fiyat
 * vermedi ya da istemci okuyamıyor, KARAR 97) → DEĞER ve NET «—» soluk; dolumlardan gelen ort · adet · nakit · ücret · en kötü kalır.
 */
export const canliSatirlar = (g: ZamanaYaymaGorunurDurum, canliVar: boolean, ucretSozu: string): TabloSatiri[] => {
  const [a, b] = [g.planlar.now, g.planlar.spread];
  const q = adetHanesi(g.plan.sembol);
  const duz = (m: string): Hucre => ({ metin: m, rol: 'metin' });
  const canli = (x: number | null): number | null => (canliVar ? x : null);
  const parasal = (x: number | null): Hucre => duz(x === null ? BOS : usd(x));
  const yonlu = (x: number | null): Hucre => (x === null ? { metin: BOS, rol: 'soluk' } : { metin: usdPnl(x), rol: yonRolu(x) });
  const deger = (x: number | null): Hucre => ({ ...parasal(canli(x)), rol: canliVar ? 'metin' : 'soluk' });
  return [
    { etiket: t('sk.train.ikiplan.ortUcret'), simdi: duz(piyasaFiyati(a.ort)), parcali: duz(piyasaFiyati(b.ort)) },
    { etiket: kisaAd(g.plan.sembol), simdi: duz(adetMetni(a.adet, q)), parcali: duz(adetMetni(b.adet, q)) },
    { etiket: t('sk.train.ikiplan.nakit'), simdi: parasal(a.nakit), parcali: parasal(b.nakit) },
    { etiket: t('sk.train.ikiplan.deger'), simdi: deger(a.deger), parcali: deger(b.deger) },
    { etiket: ucretSozu, simdi: parasal(a.ucret), parcali: parasal(b.ucret) },
    { etiket: t('sk.train.ikiplan.net'), simdi: yonlu(canli(a.net)), parcali: yonlu(canli(b.net)) },
    { etiket: t('sk.train.ikiplan.enKotuKisa'), simdi: yonlu(a.enKotu), parcali: yonlu(b.enKotu) },
  ];
};
/** SPREAD VS ALL NOW: sunucunun `fark`ı (canlı fiyat yoksa «—» soluk) + yön rolü. */
export const farkHucresi = (g: Pick<ZamanaYaymaGorunurDurum, 'fark'>, canliVar: boolean): Hucre =>
  canliVar && g.fark !== null ? { metin: usdPnl(g.fark), rol: yonRolu(g.fark) } : { metin: BOS, rol: 'soluk' };
/** LIVE fiyatı: sunucunun `canli`sı; yoksa «—». */
export const canliFiyatMetni = (g: Pick<ZamanaYaymaGorunurDurum, 'canli'>, canliVar: boolean): string =>
  canliVar && g.canli ? piyasaFiyati(g.canli.fiyat) : BOS;

// ── Kare 4 · karne (iOS `SKIkiPlanKarneSunum.karne`) ─────────────────────────

export type P06Karne = {
  rozet: string;
  ondeEtiketi: string;
  onde: Hucre | null;
  fark: string;
  alt: string;
  ust: TabloSatiri[];
  alt2: TabloSatiri[];
  dipTepeEtiketi: string;
  dipTepe: string;
  secim: string;
  secimAnahtari: PlanAnahtari | null;
};

type Nesne = Record<string, unknown>;
const nesne = (v: unknown): Nesne => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Nesne) : {});
const nesneMi = (v: unknown): v is Nesne => !!v && typeof v === 'object' && !Array.isArray(v);
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const metinAl = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const tamSayi = (v: unknown): number | null => {
  const n = sayi(v);
  return n !== null && Number.isInteger(n) ? n : null;
};

/** Sunucunun fark büyüklüğü: karne cümlesinin `gap` değeri (işaretsiz P1X; Server `zamanaYaymaCumleleri`). */
export const farkP1x = (cumle: unknown): number | null => {
  if (!Array.isArray(cumle)) return null;
  for (const s of cumle) {
    const n = tamSayi(nesne(nesne(nesne(s).degerler).gap).deger);
    if (n !== null) return n;
  }
  return null;
};

/** Karnenin hâli; `plan` (sunucunun `ZamanaYaymaSonucu`) yoksa `null` — bölüm çizilmez. */
export const p06Karnesi = (k: HamNesne, ucretOrani: number | null): P06Karne | null => {
  const s = k.plan;
  if (!nesneMi(s) || !nesneMi(s.planlar)) return null;
  const karar = nesne(s.plan);
  const sembol = metinAl(karar.sembol) ?? '';
  const [a, b] = [nesne(s.planlar.now), nesne(s.planlar.spread)];
  // S-P06 d1: önde olan defterden (`defterFarki`); alanı olmayan eski karnede pilot kaydı `plan.onde`.
  const onde = nesneMi(k.defterFarki) ? metinAl(k.defterFarki.onde) : metinAl(s.onde);
  const ondeAdi = planAdi(onde);
  const gap = farkP1x(k.cumle);
  const fark = ondeAdi !== null ? (gap === null ? BOS : pnl(gap)) : tf('sk.train.ikiplan.berabere', gap === null ? BOS : para(gap));
  const parca = sayi(karar.parca);
  const aralikM = metinAl(karar.aralik);
  const tutar = sayi(karar.tutar);
  const bitis = sayi(s.bitisFiyati);
  const q = adetHanesi(sembol);
  const duz = (m: string | null): Hucre => ({ metin: m ?? BOS, rol: 'metin' });
  const yonluUsd = (x: number | null): Hucre => (x === null ? { metin: BOS, rol: 'soluk' } : { metin: usdPnl(x), rol: yonRolu(x) });
  const yonluP1x = (p: number | null): Hucre => (p === null ? { metin: BOS, rol: 'soluk' } : { metin: pnl(p), rol: pnlRolu(p) });
  const ile = <T>(v: T | null, f: (x: T) => string): string | null => (v === null ? null : f(v));
  const satir = (anahtar: string, f: (p: Nesne) => Hucre): TabloSatiri => ({ etiket: t(anahtar), simdi: f(a), parcali: f(b) });
  const ust: TabloSatiri[] = [
    satir('sk.train.ikiplan.ortUcret', p => duz(ile(sayi(p.ort), x => fiyatHane(x, 2)))),
    { etiket: kisaAd(sembol), simdi: duz(ile(sayi(a.adet), x => adetMetni(x, q))), parcali: duz(ile(sayi(b.adet), x => adetMetni(x, q))) },
    satir('sk.train.ikiplan.sonDeger', p => duz(ile(sayi(p.sonDeger), usd))),
    satir('sk.train.ikiplan.brut', p => yonluP1x(tamSayi(p.brutP1x))),
    { etiket: ucretEtiketi(ucretOrani), simdi: duz(ile(tamSayi(a.ucretP1x), eksiP1x)), parcali: duz(ile(tamSayi(b.ucretP1x), eksiP1x)) },
    satir('sk.train.ikiplan.net', p => yonluP1x(tamSayi(p.netP1x))),
    satir('sk.train.ikiplan.basaBasHareketi', p => duz(ile(sayi(nesne(p.basabas).yuzde), x => yuzdeMetni(x, dil(), 2)))),
    satir('sk.train.ikiplan.basaBasDolar', p => duz(ile(sayi(nesne(p.basabas).fark), usdPnl))),
  ];
  const alt2: TabloSatiri[] = [
    satir('sk.train.ikiplan.enKotu', p => yonluUsd(sayi(p.enKotu))),
    satir('sk.train.ikiplan.enIyi', p => yonluUsd(sayi(p.enIyi))),
    satir('sk.train.ikiplan.genislik', p => duz(ile(sayi(p.genislik), usd))),
    satir('sk.train.ikiplan.diptenUzak', p => duz(ile(sayi(p.diptenUzakYuzde), x => yuzdeMetni(x, dil(), 2)))),
  ];
  const [dip, tepe, yuzde] = [sayi(s.dip), sayi(s.tepe), sayi(s.dipTepeYuzde)];
  const dipTepe = dip !== null && tepe !== null
    ? `${kaba(dip)} – ${kaba(tepe)} · ${yuzde === null ? BOS : yuzdeMetni(yuzde, dil(), 2).replace('+', '')}`
    : BOS;
  const secim = metinAl(karar.secim);
  const secimAdi = planAdi(secim);
  return {
    rozet: `${kisaAd(sembol)} · ${parca === null ? BOS : sayiMetni(parca, dil(), { min: 0, max: 0 })} × ${aralikM === null ? BOS : kisaAralik(aralikM, dil())}`,
    ondeEtiketi: ondeAdi !== null ? t('sk.train.ikiplan.ondeBitis') : t('sk.train.ikiplan.bitis'),
    onde: ondeAdi !== null ? { metin: ondeAdi, rol: onde === 'now' ? 'simdi' : 'parcali' } : null,
    fark,
    alt: tf('sk.train.ikiplan.tutarBitis', tutar === null ? BOS : fiyatHane(tutar, 0), bitis === null ? BOS : fiyatHane(bitis, 2)),
    ust,
    alt2,
    dipTepeEtiketi: t('sk.train.ikiplan.dipTepe'),
    dipTepe,
    secim: secimAdi ?? BOS,
    secimAnahtari: secimAdi !== null ? (secim as PlanAnahtari) : null,
  };
};
