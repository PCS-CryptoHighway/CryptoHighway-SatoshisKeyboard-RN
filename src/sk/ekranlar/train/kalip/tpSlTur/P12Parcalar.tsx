/**
 * TRAIN · P12 «Loss mirror» parçaları (R-12) — iOS `SKP12Parcalari` (P12A-SAF: kare 2–3 · `SKP12OnizlemeSatirlari` · `SKP12Bileti`
 * · `SKP12KapananBilet` · `SKP12KararCifti` · `SKP12SonTurKarti`) + `SKP12Karnesi` (P12-SAF: ayna + tur defteri, kare 4–5).
 * Pilot P12-T067. Web W-12 (`patterns/tp-sl-tur/P12Parts.tsx`) yöntem emsali.
 *
 * HESAP YOK (KARAR 61): her sayı sunucunun (önizlemenin planı, süren turun `gorunurDurum`u ve canlı K/Z'si, kapanan turun
 * `sonuc`u, karne `p12Karne` — `kalan` ve `sonTur` dahil). iOS'un adlı gösterim istisnaları: ayna çubukları (süre / büyüğü) ·
 * ms → sn · TUTMA sunucunun giriş anından · «sonrası» iki sunucu anının farkı · ÜCRET % ders sabitinin yüzde birimi.
 * Renk BASILAN değerden (X198): sente yuvarlanınca «$0.00» basan tutar yön rengi almaz.
 * Not: P11 ile paylaşılan küçük kurallar (açık satır `n + 1`, satır/süre sınırı, saran satır, işaretli $ hücresi) R-11 dalı
 * bu tabanda olmadığı için burada; iki dilim inince tek eve (ortak.tsx) toplanabilir.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { carpanMetni, farkDolar, oranMetni, sayiDizesiMetni, seciliParaDili } from '../../../../sayi/sayi';
import { fx } from '../../../../fx/fx';
import { cogulTf, t, tf } from '../../dil';
import { para, pnl, pnlRolu } from '../../bicim';
import { gecen, oranYuzdesi } from '../../defter/sunum';
import { KarneSatiri } from '../../karne/TrainKarne';
import { KarakterSatiri } from '../../karne/OgretmenCumlesi';
import { gorunurOku } from '../../tipler/tp-sl-tur';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import type { P12OnizlemeDto, TpSlGorunurDurum } from '../../sozlesme/sunucu';
import type { HamNesne, Tur } from '../../tipler';
import type { TrainHatasi } from '../../servis';
import { gecenSaniye } from './P01Parcalar';
import { fiyatMetni, tamSayi } from './ortak';

// ═══ Saf katman (React yok) ═══════════════════════════════════════════════════

export const BOS = '—';
export type P12Rol = 'metin' | 'soluk' | 'veri' | 'zarar' | 'vurgu' | 'amber';
export type Hucre = { metin: string; rol: P12Rol };
export const BOS_HUCRE: Hucre = { metin: BOS, rol: 'soluk' };
/** Defter bundan fazla satır çizmez (iOS `azamiSatir`). */
export const AZAMI_SATIR = 100;
/** iOS `azamiSure` (sn; ~31 yıl). */
export const AZAMI_SURE = 1_000_000_000;

const dil = () => seciliParaDili();
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const dize = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const nesne = (v: unknown): HamNesne => (v && typeof v === 'object' && !Array.isArray(v) ? (v as HamNesne) : {});

/** Train'in tek seviye tablosu (TP amber · SL zarar); tanınmayan `null`. */
const SEVIYE_ROLU: Readonly<Record<string, P12Rol>> = { TP: 'amber', SL: 'zarar' };
const seviyeRolu = (s: string | null): P12Rol | null => (s !== null && Object.prototype.hasOwnProperty.call(SEVIYE_ROLU, s) ? SEVIYE_ROLU[s] : null);

/** Fiyat (iOS `SKP12Bicim.fiyat`): yoksa «—». */
export const fiyatYazisi = (f: number | null | undefined): string => (f == null || !Number.isFinite(f) ? BOS : fiyatMetni(f));
/** İşaretli $ (P1X) + rol BASILAN metinden: sente yuvarlanınca sıfır → işaretsiz «$0.00» soluk (iOS `SKTrainPara.renk`). */
export const paraHucresi = (p1x: number | null): Hucre => {
  if (p1x === null) return BOS_HUCRE;
  const rol = pnlRolu(p1x);
  return { metin: rol === 'soluk' ? para(0) : pnl(p1x), rol };
};
/** Ücret kayıp yönünde (iOS `SKP12Bicim.ucret`, pilot `sg(-fee)`): EN «-$0.49». */
export const ucretEksi = (p1x: number): string => paraHucresi(-p1x).metin;
/** Süre (sn → pilot `mmss`, aşağı; saat üstü h:mm:ss), sınırlı. */
export const saat = (sn: number): string => gecen(Math.min(Math.max(sn, 0), AZAMI_SURE));
/** Ders `FEE` oranı yüzde (iOS `SKSayi.bps` hane 0…`hane`): EN 0.1% · TR %0,1. */
export const ucretYuzdesi = (oran: number | null, hane: number): string => (oran === null ? BOS : oranMetni(oranYuzdesi(oran), dil(), hane));
/** Kapanış yolu (pilot `WAY`): TP · SL · HAND/ELLE; tanınmayan «—». */
export const yolSozu = (res: string | null): string => (res === 'TP' || res === 'SL' ? res : res === 'HAND' ? t('sk.train.p12.elle') : BOS);

// ── Kare 2 · tur öncesi (iOS `SKP12OnizlemeSatirlari`) ─────────────────────────

export type OnizlemeSatirlari = { stop: Hucre; tp: Hucre; risk: Hucre; ucretEtiketi: string; ucret: Hucre; atrEtiketi: string; atr: Hucre };
export const onizlemeSatirlari = (o: P12OnizlemeDto | null, fee: number | null, atrN: number | null): OnizlemeSatirlari => {
  const p = o?.plan ?? null;
  return {
    stop: { metin: fiyatYazisi(p?.sl), rol: p ? 'zarar' : 'soluk' },
    tp: { metin: fiyatYazisi(p?.tp), rol: p ? 'amber' : 'soluk' },
    risk: p ? paraHucresi(p.stopNetP1x) : BOS_HUCRE,
    ucretEtiketi: tf('sk.train.p12.ucretYuzde', ucretYuzdesi(fee, 1)),
    ucret: p ? { metin: `TP ${ucretEksi(p.ucretTpP1x)} · SL ${ucretEksi(p.ucretSlP1x)}`, rol: 'zarar' } : BOS_HUCRE,
    atrEtiketi: tf('sk.train.p02.kural.atr', atrN === null ? BOS : tamSayi(atrN)),
    // ATR bir fiyat farkıdır: referans fiyatın hanesiyle (iOS `SKSayi.fark`, KARAR 154).
    atr: o?.atr ? { metin: farkDolar(o.atr.deger, o.canli?.fiyat ?? p?.giris ?? null, dil()), rol: 'metin' } : BOS_HUCRE,
  };
};
export type OnizlemeHali = 'bekleniyor' | 'canli' | 'fiyatYok';
/** Tuş tablosunun girdisi (iOS `p12OnizlemeHali`): canlı yok → OFFLINE · ATR ya da plan yok → LOADING · canlı. */
export const p12CevapHali = (o: P12OnizlemeDto): OnizlemeHali => (o.canli === null ? 'fiyatYok' : o.atr === null || o.plan === null ? 'bekleniyor' : 'canli');
/** Önizlemenin altındaki satır (iOS `p12OnizlemeDurumu`): canlı yok → OFFLINE · plan var → «START …» · yoksa yok. */
export const onizlemeNotu = (o: P12OnizlemeDto | null): 'fiyatYok' | 'baslat' | null => (o ? (o.canli === null ? 'fiyatYok' : o.plan ? 'baslat' : null) : null);

// ── Kare 3 · açık tur (P12A-SAF, iOS `SKP12Sunum`) ─────────────────────────────

export type AcikHal = 'acik' | 'kapaniyor' | 'kayitOkunuyor' | 'cevrimdisi';
/** 409 OFFLINE cevabı önce · sunucunun canlısı yok → besleme canlıysa kayıttan okunuyor, değilse OFFLINE · istek → kapanıyor. */
export const acikHal = (o: { kapatIstegiMs: number | null; canliVar: boolean; beslemeCanli: boolean; offlineCevap: boolean }): AcikHal => {
  if (o.offlineCevap) return 'cevrimdisi';
  if (!o.canliVar) return o.beslemeCanli ? 'kayitOkunuyor' : 'cevrimdisi';
  return o.kapatIstegiMs === null ? 'acik' : 'kapaniyor';
};
/** ŞİMDİ KAPAT ve TUT TEK kilidi paylaşır (pilot `canHand`): süren tur · açık · meşgul değil. */
export const ciftAcik = (acikTur: boolean, hal: AcikHal, mesgul: boolean): boolean => acikTur && hal === 'acik' && !mesgul;
export type KararCevabi = 'kabul' | 'yenile' | 'cevrimdisi' | 'hata';
/** Karar cevabı (iOS `kararCevabi`): 409 ROUND_CLOSED yenileme sinyali, satır yok · 409 MARKET_OFFLINE OFFLINE · öteki hata. */
export const kararCevabi = (h: TrainHatasi | null): KararCevabi =>
  h === null ? 'kabul' : h.tur === 'turKapali' ? 'yenile' : h.tur === 'fiyatYok' ? 'cevrimdisi' : 'hata';
const NOT: Readonly<Record<AcikHal, string>> = { acik: 'sk.train.p12.kararNotu', kapaniyor: 'sk.train.p12.kapaniyor', kayitOkunuyor: 'sk.train.p12.kayitOkunuyor', cevrimdisi: 'sk.train.p12.turBekler' };

export type AcikBilet = { giris: string; tp: string; sl: string; buyukluk: string; tutma: string; ucret: string | null; yol: string; net: Hucre; not: string; notRolu: P12Rol };
/** iOS `SKP12Bileti`: donuk bilet + CANLI SONUÇ · NET (yalnız açık / kapanıyor hâlinde sunucunun netinden). */
export const acikBilet = (g: TpSlGorunurDurum | null, dolum: Tur['dolumlar'][number] | null, hal: AcikHal, simdiMs: number): AcikBilet => {
  const net = hal === 'acik' || hal === 'kapaniyor' ? g?.canli?.acik?.netP1x ?? null : null;
  return {
    giris: fiyatYazisi(g?.giris),
    tp: fiyatYazisi(g?.tp),
    sl: fiyatYazisi(g?.sl),
    buyukluk: dolum ? sayiDizesiMetni(dolum.adet, dil()) : BOS,
    tutma: g?.girisMs == null ? BOS : saat(gecenSaniye(g.girisMs, simdiMs)),
    ucret: dolum ? para(dolum.ucretP1x) : null,
    yol: t(hal === 'kapaniyor' ? 'sk.train.p12.yol.kapaniyor' : 'sk.train.p12.yol.acik'),
    net: paraHucresi(net),
    not: t(NOT[hal]),
    notRolu: hal === 'kapaniyor' ? 'vurgu' : 'soluk',
  };
};

export type KapananBilet = { rozet: string; rozetRolu: P12Rol; giris: string; tp: string; sl: string; buyukluk: string; tutma: string; yol: string; net: Hucre; not: string };
/** iOS `SKP12KapananBilet` (pilot `tk = S.last`): sunucunun `sonuc`u + turun neti; rozet HAND → «ELLE KAPANDI», TP/SL adı. */
export const kapananBilet = (sonuc: HamNesne, netP1x: number, dolum: Tur['dolumlar'][number] | null): KapananBilet => {
  const res = dize(sonuc.res);
  const sure = sayi(sonuc.sureS);
  const brut = sayi(sonuc.brutP1x);
  const ucret = sayi(sonuc.ucretP1x);
  const n = paraHucresi(netP1x);
  return {
    rozet: res === 'HAND' ? t('sk.train.p12.elleKapandi') : yolSozu(res),
    rozetRolu: n.rol,
    giris: fiyatYazisi(sayi(sonuc.entry)),
    tp: fiyatYazisi(sayi(sonuc.tp)),
    sl: fiyatYazisi(sayi(sonuc.sl)),
    buyukluk: dolum ? sayiDizesiMetni(dolum.adet, dil()) : BOS,
    tutma: sure === null ? BOS : saat(Math.floor(sure)),
    yol: yolSozu(res),
    net: n,
    not: tf('sk.train.p12.kapandi', fiyatYazisi(sayi(sonuc.cikis)), brut === null ? BOS : paraHucresi(Math.trunc(brut)).metin, ucret === null ? BOS : ucretEksi(Math.trunc(ucret))),
  };
};

/** Son biten tur (iOS `p12SonucSatiri`): VOID → satır sırası (kapanan + 1, VOID sıra harcamaz) · KAPANDI → o tur. */
export const sonBiten = (turlar: readonly Tur[]): { void: number } | { tur: Tur } | null => {
  const biten = turlar.filter(x => x.kalip === 'tp-sl-tur' && x.durum !== 'ACIK' && x.durum !== 'BEKLIYOR').sort((a, b) => a.sira - b.sira);
  const kapanan = biten.filter(x => x.durum === 'KAPANDI');
  const son = biten[biten.length - 1];
  if (son?.durum === 'VOID') return { void: kapanan.length + 1 };
  const k = kapanan[kapanan.length - 1];
  return k && k.sonuc && k.netP1x !== null ? { tur: k } : null;
};

// «Son tur, sonrası» (iOS `SKP12Sunum.sonTur`): karnenin `sonTur`u (yalnız HAND) + o turun `t1`i.
export type SonTur =
  | { tur: 'yok' }
  | { tur: 'izleniyor'; i: number; cikis: number; tp: number; sl: number }
  | { tur: 'vardi'; i: number; cikis: number; seviye: string; sureSn: number | null }
  | { tur: 'okunamadi'; i: number };
/** İki sunucu anı (ms → sn, aşağı); biri yok ya da ters sıra → `null` («—»). */
export const sonraSuresi = (sonraMs: number | null, t1Ms: number | null): number | null =>
  sonraMs === null || t1Ms === null || sonraMs < t1Ms ? null : Math.floor((sonraMs - t1Ms) / 1000);
export const sonTur = (s: HamNesne | null, t1Ms: number | null): SonTur => {
  const i = sayi(s?.i);
  if (dize(s?.res) !== 'HAND' || i === null || i < 1) return { tur: 'yok' };
  const n = Math.trunc(i);
  const cikis = sayi(s?.cikis);
  const tp = sayi(s?.tp);
  const sl = sayi(s?.sl);
  const sonra = s?.sonra;
  if (sonra == null) return cikis !== null && tp !== null && sl !== null ? { tur: 'izleniyor', i: n, cikis, tp, sl } : { tur: 'yok' };
  if (sonra === 'VOID') return { tur: 'okunamadi', i: n };
  if (sonra === 'TP' || sonra === 'SL') return cikis === null ? { tur: 'yok' } : { tur: 'vardi', i: n, cikis, seviye: sonra, sureSn: sonraSuresi(sayi(s?.sonraMs), t1Ms) };
  return { tur: 'yok' }; // tanınmayan değer (KARAR 149): uydurma söz yok
};
export const sonTurSatiri = (s: SonTur): Hucre => {
  switch (s.tur) {
    case 'yok': return { metin: t('sk.train.p12.elleYok'), rol: 'soluk' };
    case 'izleniyor': return { metin: tf('sk.train.p12.izleniyor', tamSayi(s.i), fiyatYazisi(s.cikis), fiyatYazisi(s.tp), fiyatYazisi(s.sl)), rol: 'veri' };
    case 'vardi': return { metin: tf('sk.train.p12.sonraVardi', tamSayi(s.i), fiyatYazisi(s.cikis), s.seviye, s.sureSn === null ? BOS : saat(s.sureSn)), rol: seviyeRolu(s.seviye) ?? 'soluk' };
    case 'okunamadi': return { metin: tf('sk.train.p12.sonraOkunamadi', tamSayi(s.i)), rol: 'vurgu' };
  }
};
/** Son HAND kapanışın `sonuc.t1`i (iOS `p12SonTur`). */
export const elleT1 = (turlar: readonly Tur[]): number | null => {
  const h = turlar.filter(x => x.kalip === 'tp-sl-tur' && x.durum === 'KAPANDI' && x.sonuc?.res === 'HAND').sort((a, b) => a.sira - b.sira);
  return sayi(h[h.length - 1]?.sonuc?.t1);
};

// ── Karne (iOS `SKP12KarneSunum`, P12-SAF) ─────────────────────────────────────

export type Ayna = {
  rozet: string; tutmaKazanc: Hucre; tutmaKayip: Hucre; kazancSayisi: string; kayipSayisi: string; cubuk: [number, number];
  oran: Hucre; elle: Hucre; elleKazancTp: Hucre; elleKayipSl: Hucre; net: Hucre; ucretEtiketi: string; ucret: Hucre;
};
const turSayisi = (x: number | null): string =>
  x === null || x < 0 || x > AZAMI_SURE || !Number.isInteger(x) ? BOS : cogulTf('sk.train.p12.turSayisi', x, tamSayi(x));
// Pilot `fillCard` `wt`/`ls`: isabet / çözülen + « · k …» (izleniyor) + « · v VOID»; elle kapanışı olmayan taraf «—».
const sonraSayisi = (n: number | null, isabet: number | null, bitti: number | null, izleniyor: number | null, voidS: number | null): Hucre => {
  if (isabet === null || bitti === null) return BOS_HUCRE;
  const var_ = n !== null ? n > 0 : [bitti, izleniyor ?? 0, voidS ?? 0].some(x => x > 0);
  if (!var_) return BOS_HUCRE;
  let s = `${tamSayi(isabet)} / ${tamSayi(bitti)}`;
  if (izleniyor !== null && izleniyor > 0) s += ` · ${tamSayi(izleniyor)} …`;
  if (voidS !== null && voidS > 0) s += ` · ${tamSayi(voidS)} ${t('sk.train.p12.void')}`;
  return { metin: s, rol: 'metin' };
};
/** Karnenin ÜCRET satırının rolü (yön rengi değil): ödenmiş ve basılan tutar sıfır değil → zarar; değilse metin (X198). */
export const UCRET_ROLU: Readonly<Record<'odendi' | 'sifir', P12Rol>> = { odendi: 'zarar', sifir: 'metin' };
export const ucretHucresi = (ucretP1x: number): Hucre => {
  const h = paraHucresi(-ucretP1x);
  return { metin: h.metin, rol: UCRET_ROLU[ucretP1x > 0 && h.rol !== 'soluk' ? 'odendi' : 'sifir'] };
};
export const ayna = (k: HamNesne | null, hedef: number | null, ucretOrani: number | null): Ayna => {
  const z = k ?? {};
  const n = sayi(z.n);
  const oyn = (n ?? 0) > 0;
  const hw = oyn ? sayi(z.hw) : null;
  const hl = oyn ? sayi(z.hl) : null;
  const ust = Math.max(hw ?? 0, hl ?? 0);
  // Gösterim istisnası (I-P12b): çubuk = süre / büyüğü; yoksa boş.
  const cubuk = (x: number | null): number => (x === null || !(ust > 0) || !(x > 0) ? 0 : Math.min(x / ust, 1));
  const sure = (x: number | null): Hucre => (x === null ? BOS_HUCRE : { metin: saat(Math.floor(Math.max(x, 0) / 1000)), rol: 'metin' });
  const ucret = sayi(z.ucretP1x);
  const elle = sayi(z.h);
  const oran = sayi(z.oran);
  return {
    rozet: n === null ? BOS : hedef === null ? tamSayi(n) : `${tamSayi(n)} / ${tamSayi(hedef)}`,
    tutmaKazanc: sure(hw),
    tutmaKayip: sure(hl),
    kazancSayisi: oyn ? turSayisi(sayi(z.w)) : BOS,
    kayipSayisi: oyn ? turSayisi(sayi(z.l)) : BOS,
    cubuk: [cubuk(hw), cubuk(hl)],
    // Pilot `kat(r)` → KARAR 62 c çarpan (ASCII x), tek hane: EN 2.1x · TR 2,1x.
    oran: oyn && oran !== null ? { metin: carpanMetni(oran, dil(), { min: 1, max: 1 }), rol: 'vurgu' } : BOS_HUCRE,
    elle: oyn && elle !== null ? { metin: `${tamSayi(elle)} / ${tamSayi(n ?? 0)}`, rol: 'metin' } : BOS_HUCRE,
    elleKazancTp: oyn ? sonraSayisi(sayi(z.hwN), sayi(z.hwTp), sayi(z.hwBitti), sayi(z.hwIzleniyor), sayi(z.hwVoid)) : BOS_HUCRE,
    elleKayipSl: oyn ? sonraSayisi(sayi(z.hlN), sayi(z.hlSl), sayi(z.hlBitti), sayi(z.hlIzleniyor), sayi(z.hlVoid)) : BOS_HUCRE,
    net: oyn ? paraHucresi(sayi(z.netP1x)) : BOS_HUCRE,
    ucretEtiketi: tf('sk.train.p12.ucretYuzde', ucretYuzdesi(ucretOrani, 2)),
    ucret: oyn && ucret !== null ? ucretHucresi(ucret) : BOS_HUCRE,
  };
};

export type DefterSatiri = { hucreler: Hucre[]; acik: boolean };
/** ⇥: TP amber · SL zarar · HAND «ELLE» veri (seviye değil) · tanınmayan «—». */
export const cikisHucresi = (res: string | null): Hucre => {
  if (res === null) return BOS_HUCRE;
  if (res === 'HAND') return { metin: t('sk.train.p12.elle'), rol: 'veri' };
  const r = seviyeRolu(res);
  return r ? { metin: res, rol: r } : BOS_HUCRE;
};
/** SONRA (d1 K4, `res` ile okunur): HAND değil «—» · HAND ∧ null «…» · TP amber · SL zarar · VOID soluk · tanınmayan «—». */
export const sonraHucresi = (res: string | null, sonra: unknown): Hucre => {
  if (res !== 'HAND') return BOS_HUCRE;
  if (sonra == null) return { metin: '…', rol: 'soluk' };
  if (sonra === 'VOID') return { metin: t('sk.train.p12.void'), rol: 'soluk' };
  const r = typeof sonra === 'string' ? seviyeRolu(sonra) : null;
  return r ? { metin: sonra as string, rol: r } : BOS_HUCRE;
};
/** Süren turun defter satırı: sunucunun kapanan sayısı `n` + 1 (iOS P11 `acikSirasi` kuralı; VOID sıra harcar, satır harcamaz). */
export const acikSirasi = (n: number | null, kapanan: number, hedef: number | null): number | null => {
  const k = n !== null && n >= 0 && Number.isInteger(n) && n < AZAMI_SATIR ? n : kapanan;
  const sira = k + 1;
  if (hedef !== null && sira > Math.min(hedef, AZAMI_SATIR)) return null;
  return sira <= AZAMI_SATIR ? sira : null;
};
export const acikGecen = (girisMs: number, simdiMs: number): number => Math.min(gecenSaniye(girisMs, simdiMs), AZAMI_SURE);
export const defter = (k: HamNesne | null, o: { hedef: number | null; acik: boolean; girisMs: number | null; simdiMs: number }): { satirlar: DefterSatiri[]; altSatir: string | null } => {
  const z = k ?? {};
  const n = sayi(z.n);
  const turlar = new Map<number, HamNesne>();
  for (const v of Array.isArray(z.turlar) ? z.turlar : []) {
    const r = nesne(v);
    const i = sayi(r.i);
    if (i !== null && i >= 1 && i <= AZAMI_SATIR && Number.isInteger(i) && !turlar.has(i)) turlar.set(i, r);
  }
  const acikNo = o.acik ? acikSirasi(n, turlar.size, o.hedef) : null;
  const say = o.hedef !== null ? Math.min(Math.max(o.hedef, 0), AZAMI_SATIR) : Math.max(0, ...turlar.keys(), acikNo ?? 0);
  const satirlar: DefterSatiri[] = Array.from({ length: say }, (_, j) => {
    const i = j + 1;
    const no: Hucre = { metin: tamSayi(i), rol: 'soluk' };
    const r = turlar.get(i);
    if (r) {
      const res = dize(r.res);
      const s = sayi(r.sureS);
      return { acik: false, hucreler: [no, cikisHucresi(res), s === null ? BOS_HUCRE : { metin: saat(Math.floor(s)), rol: 'metin' }, paraHucresi(sayi(r.netP1x)), sonraHucresi(res, r.sonra)] };
    }
    if (acikNo === i) {
      return { acik: true, hucreler: [no, { metin: t('sk.train.p12.defter.acik'), rol: 'veri' }, o.girisMs === null ? BOS_HUCRE : { metin: gecen(acikGecen(o.girisMs, o.simdiMs)), rol: 'soluk' }, { metin: '…', rol: 'soluk' }, BOS_HUCRE] };
    }
    return { acik: false, hucreler: [no, ...Array<Hucre>(4).fill(BOS_HUCRE)] };
  });
  // Pilot :608 — sayı sunucunun `kalan`ı (istemci çıkarmaz) + « VOID: n».
  const p: string[] = [];
  const kalan = sayi(z.kalan);
  if (kalan !== null && kalan > 0 && kalan < AZAMI_SATIR && Number.isInteger(kalan)) p.push(cogulTf('sk.train.p12.kalan', kalan, tamSayi(kalan)));
  const v = sayi(z.void);
  if (v !== null && v > 0) p.push(tf('sk.train.p12.voidSayisi', tamSayi(v)));
  return { satirlar, altSatir: p.length ? p.join(' ') : null };
};
/** S2 · bekleme satırı (KARAR 141 `.karakter`): yalnız sefer sürerken ve sunucunun cümlesi yokken; iki satır (P01 sözleri). */
export const bekleme = (o: { seferAcik: boolean; karne: HamNesne | null; bitenTur: number; hedef: number | null }): [string, string] | null => {
  const dolu = Array.isArray(o.karne?.cumle) && (o.karne!.cumle as unknown[]).length > 0;
  if (!o.seferAcik || dolu || o.hedef === null) return null;
  const h = tamSayi(o.hedef);
  return [tf('sk.train.p01.karakter.bekliyor', h), tf('sk.train.p01.karakter.sayac', tamSayi(o.bitenTur), h)];
};
export const defterBasligi = (): string[] => ['#', '⇥', t('sk.train.p12.tutma'), t('sk.train.etiket.netKisa'), t('sk.train.p12.sutun.sonra')];
/** Defterin açık turu (ACIK): sunucunun giriş anı. */
export const acikGiris = (turlar: readonly Tur[]): { acik: boolean; girisMs: number | null } => {
  const r = [...turlar].reverse().find(x => x.kalip === 'tp-sl-tur' && x.durum === 'ACIK');
  return r ? { acik: true, girisMs: gorunurOku(r.gorunurDurum)?.girisMs ?? null } : { acik: false, girisMs: null };
};

// ═══ Görünümler ═══════════════════════════════════════════════════════════════

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol | P12Rol, alfa?: number) => r(rol as SkRol, '', alfa);
};

/** Saran dürüst satır (iOS `SKYuzeyDurumu` sarar; ortak `SkYuzeyDurumu` tek satır küçültür). */
export const P12DurumSatiri: React.FC<{ metin: string; rol?: P12Rol; testID?: string }> = ({ metin, rol = 'soluk', testID }) => {
  const renk = useRenk();
  return <SkYazi testID={testID} rol="satirMetni" renk={renk(rol)}>{metin}</SkYazi>;
};

const Satir: React.FC<{ etiket: string; h: Hucre; testID?: string }> = ({ etiket, h, testID }) => (
  <View testID={testID}><KarneSatiri etiket={etiket} deger={h.metin} rol={h.rol} /></View>
);

/** Kare 2 · tur öncesi satırlar (iOS `SKP12OnizlemeSatirlari`). */
export const P12OnizlemeSatirlari: React.FC<{ satirlar: OnizlemeSatirlari }> = ({ satirlar: p }) => (
  <View testID="p12-onizleme" style={styles.dikey4}>
    <Satir etiket={t('sk.train.p12.stopAtr')} h={p.stop} />
    <Satir etiket={t('sk.train.p12.karAl')} h={p.tp} />
    <Satir etiket={t('sk.train.p12.riskSl')} h={p.risk} />
    <Satir etiket={p.ucretEtiketi} h={p.ucret} />
    <Satir etiket={p.atrEtiketi} h={p.atr} />
  </View>
);

const SonucBasligi: React.FC<{ yol: string }> = ({ yol }) => {
  const renk = useRenk();
  return (
    <View style={styles.satir}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p12.canliSonuc')}</SkYazi>
      <View style={styles.esnek} />
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{yol}</SkYazi>
    </View>
  );
};

/** Kare 3 · açık turun bileti + CANLI SONUÇ · NET (bilet donuk; TUTMA saniyede bir). */
export const P12AcikBileti: React.FC<{ bilet: AcikBilet }> = ({ bilet: b }) => {
  const renk = useRenk();
  return (
    <View testID="p12-bilet" style={styles.dikey4}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p12.bilet')}</SkYazi>
      <KarneSatiri etiket={t('sk.train.p12.girisLong')} deger={b.giris} rol="veri" />
      <KarneSatiri etiket={t('sk.train.p12.karAl')} deger={b.tp} rol="amber" />
      <KarneSatiri etiket={t('sk.train.p12.zararDurdur')} deger={b.sl} rol="zarar" />
      <KarneSatiri etiket={t('sk.train.p12.buyukluk')} deger={b.buyukluk} rol="metin" />
      <View testID="p12-tutma"><KarneSatiri etiket={t('sk.train.p12.tutma')} deger={b.tutma} rol="metin" /></View>
      {b.ucret !== null ? <KarneSatiri etiket={tf('sk.train.etiket.ucret', b.ucret)} rol="metin" /> : null}
      <SonucBasligi yol={b.yol} />
      <SkYazi testID="p12-net" rol="buyukDeger" renk={renk(b.net.rol)} mono tekSatir>{b.net.metin}</SkYazi>
      <P12DurumSatiri testID="p12-not" metin={b.not} rol={b.notRolu} />
    </View>
  );
};

/** Kare 3 · son kapanan turun bileti (iOS `SKP12KapananBilet`). */
export const P12KapananBileti: React.FC<{ bilet: KapananBilet }> = ({ bilet: b }) => {
  const renk = useRenk();
  return (
    <View testID="p12-kapanan" style={styles.dikey4}>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p12.bilet')}</SkYazi>
        <View style={styles.esnek} />
        <SkRozet metin={b.rozet} rol={b.rozetRolu} />
      </View>
      <KarneSatiri etiket={t('sk.train.p12.girisLong')} deger={b.giris} rol="veri" />
      <KarneSatiri etiket={t('sk.train.p12.karAl')} deger={b.tp} rol="amber" />
      <KarneSatiri etiket={t('sk.train.p12.zararDurdur')} deger={b.sl} rol="zarar" />
      <KarneSatiri etiket={t('sk.train.p12.buyukluk')} deger={b.buyukluk} rol="metin" />
      <KarneSatiri etiket={t('sk.train.p12.tutma')} deger={b.tutma} rol="metin" />
      <SonucBasligi yol={b.yol} />
      <SkYazi rol="buyukDeger" renk={renk(b.net.rol)} mono tekSatir>{b.net.metin}</SkYazi>
      <P12DurumSatiri metin={b.not} />
    </View>
  );
};

/**
 * ŞİMDİ KAPAT / TUT — AYNI bileşen iki kez (pilot D5-b: aynı sınıf, aynı boy, aynı rol, tek kilit); TUT istek yollamaz.
 * Basış sesi iki tuşta aynı (iOS `SKTrainRolSunum.basisSesi` = `action` · `light`); RN oynatıcısının `kararVer`i basışta ses
 * çalmadığından ikisini de kalıp çalar (KalipSinyal emsali).
 */
export const P12KararCifti: React.FC<{ acik: boolean; kapat: () => void; tut: () => void }> = ({ acik, kapat, tut }) => {
  const renk = useRenk();
  const ortak = (testID: string, etiket: string, vo: string, eylem: () => void) => (
    <View style={styles.esnek}>
      <SkAksiyonTusu testID={testID} etiket={etiket} accessibilityLabel={vo} renk={renk('veri')} asgariYukseklik={44} acik={acik}
        basildi={() => { fx.eylem('action', 'light'); eylem(); }} />
    </View>
  );
  return (
    <View testID="p12-cift" style={styles.satir}>
      {ortak('p12-kapat', t('sk.train.p12.kapat'), t('sk.train.p12.kapat.a11y'), kapat)}
      {ortak('p12-tut', t('sk.train.p12.tut'), t('sk.train.p12.tut.a11y'), tut)}
    </View>
  );
};

/** «Son tur, sonrası» (iOS `SKP12SonTurKarti`): başlık + saran tek satır. */
export const P12SonTurKarti: React.FC<{ satir: Hucre }> = ({ satir }) => {
  const renk = useRenk();
  return (
    <View testID="p12-son-tur" style={styles.dikey4} accessible accessibilityLabel={`${t('sk.train.p12.sonTur')} ${satir.metin}`}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p12.sonTur')}</SkYazi>
      <P12DurumSatiri metin={satir.metin} rol={satir.rol} />
    </View>
  );
};

// ── Karne bölümü (iOS `SKKalipKarnesi` › `SKP12Karnesi`): ayna + defter ─────────

const Taraf: React.FC<{ testID: string; etiket: string; h: Hucre; cubuk: number; dolgu: P12Rol; turlar: string }> = ({ testID, etiket, h, cubuk, dolgu, turlar }) => {
  const renk = useRenk();
  return (
    <View testID={testID} style={styles.taraf} accessible accessibilityLabel={`${etiket} ${h.metin} ${turlar}`}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
      <SkYazi rol="buyukDeger" renk={renk(h.rol)} mono tekSatir>{h.metin}</SkYazi>
      {/* Çubuk oranı flex payı (dolu : boş) — yüzde hesabı yok. */}
      <View style={[styles.ray, { backgroundColor: renk('cizgi') }]}>
        <View testID={`${testID}-cubuk`} style={[styles.dolgu, { flex: cubuk, backgroundColor: renk(dolgu) }]} />
        <View style={{ flex: 1 - cubuk }} />
      </View>
      <SkYazi rol="satirMetni" renk={renk('soluk')} tekSatir>{turlar}</SkYazi>
    </View>
  );
};

// Pilot `.dft` `16px 44px 54px 1fr 44px`, gap 6; TUTMA · NET · SONRA sağa.
const DEFTER_GENISLIK: ReadonlyArray<number | null> = [16, 44, 54, null, 44];
const DEFTER_SAGA: ReadonlySet<number> = new Set([2, 3, 4]);
const DefterSatiriGorunumu: React.FC<{ hucreler: Hucre[]; baslik?: boolean; testID?: string }> = ({ hucreler, baslik, testID }) => {
  const renk = useRenk();
  return (
    <View testID={testID} style={styles.defter} accessible accessibilityLabel={hucreler.map(h => h.metin).join(' ')}>
      {hucreler.map((h, i) => {
        const w = DEFTER_GENISLIK[i];
        return (
          <View key={i} style={w === null ? styles.esnek : { width: w }}>
            <SkYazi rol={baslik ? 'etiket' : 'satirMetni'} renk={renk(h.rol)} mono={!baslik} tekSatir style={DEFTER_SAGA.has(i) ? styles.sag : undefined}>{h.metin}</SkYazi>
          </View>
        );
      })}
    </View>
  );
};

export const P12KarneGovdesi: React.FC<{ a: Ayna; d: { satirlar: DefterSatiri[]; altSatir: string | null }; bekleme: [string, string] | null }> = ({ a, d, bekleme: b }) => {
  const renk = useRenk();
  return (
    <View testID="p12-karne" style={styles.dikey8}>
      <View style={styles.satir}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p12.ayna')}</SkYazi>
        <View style={styles.esnek} />
        <SkRozet metin={a.rozet} rol="soluk" />
      </View>
      <View style={styles.iki}>
        <Taraf testID="p12-ayna-kazanc" etiket={t('sk.train.p12.tutmaKazanc')} h={a.tutmaKazanc} cubuk={a.cubuk[0]} dolgu="veri" turlar={a.kazancSayisi} />
        <Taraf testID="p12-ayna-kayip" etiket={t('sk.train.p12.tutmaKayip')} h={a.tutmaKayip} cubuk={a.cubuk[1]} dolgu="zarar" turlar={a.kayipSayisi} />
      </View>
      <View style={styles.dikey4}>
        <Satir testID="p12-k-oran" etiket={t('sk.train.p12.oran')} h={a.oran} />
        <Satir testID="p12-k-elle" etiket={t('sk.train.p12.elleKapanan')} h={a.elle} />
        <Satir testID="p12-k-tp" etiket={t('sk.train.p12.elleKazancTp')} h={a.elleKazancTp} />
        <Satir testID="p12-k-sl" etiket={t('sk.train.p12.elleKayipSl')} h={a.elleKayipSl} />
        <Satir testID="p12-k-net" etiket={t('sk.train.p12.netSonuc')} h={a.net} />
        <Satir testID="p12-k-ucret" etiket={a.ucretEtiketi} h={a.ucret} />
      </View>
      <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />
      <View style={styles.dikey4}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p12.defter')}</SkYazi>
        <DefterSatiriGorunumu hucreler={defterBasligi().map(x => ({ metin: x, rol: 'soluk' }))} baslik />
        {d.satirlar.map((s, i) => <DefterSatiriGorunumu key={i} testID={s.acik ? 'p12-defter-acik' : 'p12-defter-satir'} hucreler={s.hucreler} />)}
        {d.altSatir !== null ? <P12DurumSatiri testID="p12-defter-alt" metin={d.altSatir} /> : null}
      </View>
      {b ? <KarakterSatiri metin={b[0]} ikinci={b[1]} /> : null}
    </View>
  );
};

/** Karne bölümü: süren turun geçen süresi saniyede bir; süren tur yoksa sayaç yok. */
export const P12Karnesi: React.FC<KalipKarnesiProps> = ({ ders, sefer, karne }) => {
  const fee = ders.sabitler?.FEE?.deger;
  const acik = acikGiris(sefer.turlar);
  const sayar = acik.acik && acik.girisMs !== null;
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    if (!sayar) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sayar]);
  return (
    <P12KarneGovdesi
      a={ayna(karne, sefer.hedefTur, typeof fee === 'number' && Number.isFinite(fee) ? fee : null)}
      d={defter(karne, { hedef: sefer.hedefTur, acik: acik.acik, girisMs: acik.girisMs, simdiMs: simdi })}
      bekleme={bekleme({ seferAcik: sefer.durum === 'ACIK', karne, bitenTur: sefer.bitenTur, hedef: sefer.hedefTur })}
    />
  );
};

const styles = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iki: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  taraf: { flex: 1, minWidth: 0, gap: 4 },
  ray: { height: 8, borderRadius: 4, overflow: 'hidden', flexDirection: 'row' },
  dolgu: { height: 8, borderRadius: 4 },
  defter: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  esnek: { flex: 1, minWidth: 0 },
  sag: { textAlign: 'right' },
  dikey4: { gap: 4 },
  dikey8: { gap: 8 },
  cizgi: { height: StyleSheet.hairlineWidth },
});
