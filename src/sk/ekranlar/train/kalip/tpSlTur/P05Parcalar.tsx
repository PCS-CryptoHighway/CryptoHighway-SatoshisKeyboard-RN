/**
 * TRAIN · `tp-sl-tur` P05 kipinin parçaları (R-2) — iOS `SKP05Parcalari.swift` (21609578, Brif 546) eşi.
 *
 *  · SAF SUNUM (`p05Sunum`, React'sız): iOS `SKP05Sunum` (P05-SAF:BAS…SON) birebir — ölçer (sunucunun `oran`ı ÷ 1,5;
 *    eşik işareti %66,7; eşikte amber; null = OFFLINE «—») · rozet (OFFLINE önce · CALM · MOVE ▲/▼ · IN TRADE · LET GO) ·
 *    kilitli tuş (OFFLINE · PAUSED · WAITING FOR A MOVE · ENDS IN · REPLAY IN) · canlı iz (START · FLAG · YOU/NOW, ×1,12
 *    pay, tepeye çivili ölçek) · K4 statik iz (pct/flagPct) · tur tekrarı isteği (başlangıç mumu − 4 mum, son kapanmış mumla
 *    sınır, limit 1000) · tekrar çizgileri · çıkış rolü · mum konumu (pilot `xAt`) · tekrar notu (503/boş = «henüz mum yok»).
 *    Test `__tests__/p05.test.tsx` iOS nöbetinin KENDİ tablosuyla (`sk_p05_sunum_546_guard.py` GIRDI → BEKLENEN) çivili.
 *  · GÖRÜNÜMLER: ölçerler (`SkOlcekCubugu`, «LAST CLOSE», canlı geçiş yok) · hareket izi · kilitli tuş · giriş gecikmesi
 *    satırları (iOS `SKTrainGirisGecikmesiSatirlari`) · tur tekrarı (140 pt, `GET /market/klines?startTime=`, native SVG —
 *    ekranda tek WebView, M3-MIMARI §6) · P05 karnesi (iOS `SKP05Karnesi`).
 * HESAP YOK (§3.11 · KARAR 61 · KARAR 146): fiyat, ATR katı, yüzde, oran sunucunun; burada yalnız ÖLÇEK ve zaman çevirisi.
 * SES: bu parçalar ses çalmaz (tur sesleri oynatıcının geçiş sesi).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { carpanMetni, sayiMetni, seciliParaDili, yuzdeSabit } from '../../../../sayi/sayi';
import { piyasaServisi } from '../../../../piyasa/servis';
import { t, tf } from '../../dil';
import { aralik as aralikMetni, kalanSure, para, pnl, pnlRolu, pnlYonu } from '../../bicim';
import { gecen, kisaAd } from '../../defter/sunum';
import { aralikSaniye, notSinifla, NOT_ANAHTARI } from '../../grafik/sunum';
import { SkOlcekCubugu } from '../../parcalar/SkOlcekCubugu';
import { KarneSatiri } from '../../karne/TrainKarne';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import type { HamNesne, Tur } from '../../tipler';
import type { TpSlGorunurDurum } from '../../sozlesme/sunucu';

// ═══ SAF SUNUM (iOS `SKP05Sunum`) ═══════════════════════════════════════════

export type P05Rol = 'veri' | 'amber' | 'soluk' | 'zarar' | 'metin';
/** Sunucunun tur fazı (`TpSlGorunurDurum.faz`); `null` = süren tur yok (bekleme). */
export type Faz = 'isaret' | 'pozisyon' | 'birak';
export const faz = (ham: string | null | undefined): Faz | null => (ham === 'isaret' || ham === 'pozisyon' || ham === 'birak' ? ham : null);

const sonlu = (x: number | null | undefined): x is number => typeof x === 'number' && Number.isFinite(x);
const kenet = (x: number): number => Math.min(1, Math.max(0, x));

// ── Ölçer (5.1) ──
/** Pilot `w = r / (TH × 1,5)`: sunucunun `oran`ı (= hareketAtr ÷ TH) çubuğun 1,5 katlık ölçeğine. */
export const OLCER_TAVANI = 1.5;
/** Eşik işareti: oran 1 (= TH) → %66,7 (pilot `tm = 100 / 1,5`). */
export const ESIK_ISARETI = 1 / OLCER_TAVANI;

export type OlcerGirdisi = { sembol: string; hareketAtr: number; oran: number; esikteMi: boolean; ust: boolean };
export type Olcer = { sembol: string; dolgu: number | null; rol: P05Rol; hareketAtr: number | null; ust: boolean };

/** Ölçer satırları: dersin `SYMS` sırasıyla; `satirlar` null (OFFLINE) ya da sembol yoksa boş satır. */
export const olcerler = (semboller: readonly string[], satirlar: readonly OlcerGirdisi[] | null): Olcer[] =>
  semboller.map(s => {
    const r = satirlar?.find(x => x.sembol === s);
    if (!r || !Number.isFinite(r.oran) || !Number.isFinite(r.hareketAtr)) return { sembol: s, dolgu: null, rol: 'veri', hareketAtr: null, ust: false };
    return { sembol: s, dolgu: kenet(r.oran / OLCER_TAVANI), rol: r.esikteMi ? 'amber' : 'veri', hareketAtr: r.hareketAtr, ust: r.ust };
  });

// ── Rozet (5.2) ──
export type Rozet =
  | { tur: 'yok' } | { tur: 'cevrimdisi' } | { tur: 'sakin' } | { tur: 'hareket'; long: boolean; sembol: string }
  | { tur: 'islemde' } | { tur: 'birakildi' };
export const rozetRolu = (r: Rozet): P05Rol =>
  r.tur === 'cevrimdisi' || r.tur === 'hareket' ? 'amber' : r.tur === 'islemde' ? 'veri' : 'soluk';

/** OFFLINE: beklemede sunucunun ölçeri null · süren turda turun canlı hâli null (taze fiyat yok). */
export const cevrimdisi = (f: Faz | null, olcerVar: boolean, canliVar: boolean): boolean => (f === null ? !olcerVar : !canliVar);

/** Pilot `renderF2` rozeti: OFFLINE önce; tur yok → CALM; işaret → MOVE ▲ SEMBOL; pozisyon → IN TRADE; bırakış → LET GO. */
export const rozet = (seferAcik: boolean, f: Faz | null, cd: boolean, long: boolean, sembol: string): Rozet => {
  if (!seferAcik) return { tur: 'yok' };
  if (cd) return { tur: 'cevrimdisi' };
  switch (f) {
    case null: return { tur: 'sakin' };
    case 'isaret': return { tur: 'hareket', long, sembol };
    case 'pozisyon': return { tur: 'islemde' };
    case 'birak': return { tur: 'birakildi' };
  }
};

// ── Kilitli tuş (5.6) ──
export type Tus =
  | { tur: 'karar' } | { tur: 'cevrimdisi' } | { tur: 'hareketBekleniyor' }
  | { tur: 'bitis'; ms: number | null } | { tur: 'geriGosterim'; ms: number | null };

/** Pilot `kilitHTML` + `renderF2` tuşu: OFFLINE her fazda kilit (pilot «OFFLINE · PAUSED»). */
export const tus = (seferAcik: boolean, f: Faz | null, cd: boolean, bitisMs: number | null): Tus | null => {
  if (!seferAcik) return null;
  if (cd) return { tur: 'cevrimdisi' };
  switch (f) {
    case null: return { tur: 'hareketBekleniyor' };
    case 'isaret': return { tur: 'karar' };
    case 'pozisyon': return { tur: 'bitis', ms: bitisMs };
    case 'birak': return { tur: 'geriGosterim', ms: bitisMs };
  }
};

// ── Hareket izi (5.4 · 5.9) ──
export type IzTuru = 'bas' | 'isaret' | 'simdi' | 'sen' | 'zirve';
export type IzEtiketi = { tur: 'yok' } | { tur: 'atr'; deger: number } | { tur: 'yuzde'; deger: number };
export type IzIsareti = { tur: IzTuru; konum: number; etiket: IzEtiketi };
export type Iz = { dolgu: number | null; isaretler: IzIsareti[] };
export const izRolu = (k: IzTuru): P05Rol => (k === 'bas' ? 'amber' : k === 'isaret' ? 'soluk' : 'veri');

/** Pilot `izHTML` sağ payı (`top × 1,12`). */
export const IZ_PAYI = 1.12;
const YOK: IzEtiketi = { tur: 'yok' };
const atrEtiketi = (a: number | null): IzEtiketi => (a === null ? YOK : { tur: 'atr', deger: a });

/**
 * Canlı iz: START (0) · FLAG · karar varsa YOU, yoksa NOW. Konum = başlangıca uzaklık ÷ en uzak × 1,12. Ölçek hareketin
 * TEPESİNE çivili (pilot `bestSoFar`; iOS denetim 546 D1): sunucunun `enIyiP`si varsa o, yoksa şimdiki fiyat.
 */
export const canliIz = (o: {
  long: boolean; origin: number; flagP: number; simdi: number | null; decP: number | null; enIyiP?: number | null;
  isaretteAtr: number | null; simdiAtr: number | null;
}): Iz | null => {
  const y = o.long ? 1 : -1;
  const fl = y * (o.flagP - o.origin);
  const now = o.simdi === null ? null : y * (o.simdi - o.origin);
  const dec = o.decP === null ? null : y * (o.decP - o.origin);
  const tepe = o.enIyiP === null || o.enIyiP === undefined ? null : y * (o.enIyiP - o.origin);
  const ust = Math.max(fl, tepe ?? now ?? 0, now ?? 0, dec ?? 0) * IZ_PAYI;
  if (!Number.isFinite(ust) || !(ust > 0)) return null;
  const x = (v: number) => kenet(v / ust);
  const i: IzIsareti[] = [
    { tur: 'bas', konum: 0, etiket: YOK },
    { tur: 'isaret', konum: x(fl), etiket: atrEtiketi(o.isaretteAtr) },
  ];
  if (dec !== null) i.push({ tur: 'sen', konum: x(dec), etiket: YOK });
  else if (now !== null) i.push({ tur: 'simdi', konum: x(now), etiket: atrEtiketi(o.simdiAtr) });
  return { dolgu: now === null ? null : x(now), isaretler: i };
};

/** Yüzde ölçeğinin tavanı (sunucunun `pct`/`flagPct`i 0…100; iz konumu 0…1). Para değil, ölçek. */
export const YUZDE_TAVANI = 100;
/** K4 statik iz: sunucunun `pct` (hareketteki yer) · `flagPct`; zirve %100. `pct` yoksa iz yok. */
export const statikIz = (pct: number | null, flagPct: number | null): Iz | null => {
  if (!sonlu(pct)) return null;
  const p = Math.min(YUZDE_TAVANI, Math.max(0, pct));
  const i: IzIsareti[] = [{ tur: 'bas', konum: 0, etiket: YOK }];
  if (sonlu(flagPct)) i.push({ tur: 'isaret', konum: kenet(flagPct / YUZDE_TAVANI), etiket: YOK });
  i.push({ tur: 'sen', konum: p / YUZDE_TAVANI, etiket: { tur: 'yuzde', deger: p } });
  i.push({ tur: 'zirve', konum: 1, etiket: YOK });
  return { dolgu: p / YUZDE_TAVANI, isaretler: i };
};

// ── Tur tekrarı (5.7) ──
/** Pilot: hareketin başından 4 mum önce. */
export const REPLAY_ON_MUM = 4;
/** Server `/market/klines` limit tavanı (`KLINE_LIMIT_UST`). */
export const KLINE_TAVANI = 1000;
export type ReplayIstegi = { baslangicMs: number; limit: number };

/** startTime = başlangıç mumunun açılışı − 4 mum; son KAPANMIŞ mumun açılışıyla sınırlı (Server 541 K5). limit = çıkış mumuna dek. */
export const replayIstegi = (originT: number, exitT: number, aralikMs: number, simdiMs: number): ReplayIstegi | null => {
  if (!(aralikMs > 0) || !Number.isFinite(originT) || !Number.isFinite(exitT) || !Number.isFinite(simdiMs) || !(exitT >= originT)) return null;
  const bas = Math.floor(originT / aralikMs) * aralikMs - REPLAY_ON_MUM * aralikMs;
  const sonKapanmis = Math.floor(simdiMs / aralikMs) * aralikMs - aralikMs;
  const s = Math.max(0, Math.min(bas, sonKapanmis));
  const n = Math.floor((exitT - s) / aralikMs) + 1;
  return { baslangicMs: Math.trunc(s), limit: Math.min(KLINE_TAVANI, Math.max(1, n)) };
};

/** Çıkıştan sonra açılan mum tekrarda yok (pilot «kapanışa kadar»). */
export const replayMumu = (acilisMs: number, exitT: number): boolean => acilisMs <= exitT;

export type ReplayNotu = 'mumYok' | 'sinirli' | 'istekReddi' | 'ulasilamadi';
/** 503 ya da boş dizi: «henüz mum yok». 429: sınırlı. Öteki 4xx: istek reddi. 5xx · ağ: ulaşılamadı. */
export const replayNotu = (bos: boolean, durum: number | null): ReplayNotu | null => {
  if (durum !== null) {
    if (durum === 503) return 'mumYok';
    if (durum === 429) return 'sinirli';
    return durum >= 400 && durum <= 499 ? 'istekReddi' : 'ulasilamadi';
  }
  return bos ? 'mumYok' : null;
};
/** Tekrar notunun satırı — terminal hata sınıfının anahtarı (iOS `metinAnahtari`; RN grafiğinin `NOT_ANAHTARI`). */
export const REPLAY_NOTU_ANAHTARI: Readonly<Record<ReplayNotu, string>> = {
  mumYok: 'sk.m3.piyasa.grafik.bos',
  sinirli: NOT_ANAHTARI.sinirli,
  istekReddi: NOT_ANAHTARI.istekReddi,
  ulasilamadi: NOT_ANAHTARI.ulasilamadi,
};

export type ReplayBasligi = 'bas' | 'giris' | 'tp' | 'birak';
/** 0 düz · 1 kesik · 2 noktalı (Train rol tablosu). */
export type ReplayCizgisi = { baslik: ReplayBasligi; fiyat: number; rol: P05Rol; stil: 0 | 1 | 2 };

/** START her modda (soluk kesik) · enter → IN + TP · pass → PASS. */
export const replayCizgileri = (mode: string, origin: number, decP: number | null, tp: number | null): ReplayCizgisi[] => {
  const c: ReplayCizgisi[] = [{ baslik: 'bas', fiyat: origin, rol: 'soluk', stil: 1 }];
  if (mode === 'enter') {
    if (decP !== null) c.push({ baslik: 'giris', fiyat: decP, rol: 'veri', stil: 0 });
    if (tp !== null) c.push({ baslik: 'tp', fiyat: tp, rol: 'amber', stil: 1 });
  } else if (mode === 'pass' && decP !== null) {
    c.push({ baslik: 'birak', fiyat: decP, rol: 'soluk', stil: 2 });
  }
  return c;
};

/**
 * Çıkış noktası (X198 rol kuralı, iOS `SKP05Sunum.cikisRolu`): renk BASILAN net'ten. `netYon` = defterin bastığı net'in yönü
 * (`pnlYonu`, sente yuvarlanmış; çağıran verir). Girildi: −1 → zarar · 0 («$0.00») → soluk · +1 → veri. Bırakıldı/kaçtı ya da net yok → veri.
 */
export const cikisRolu = (mode: string, netYon: number | null): P05Rol => {
  if (mode !== 'enter' || netYon === null) return 'veri';
  return netYon < 0 ? 'zarar' : netYon === 0 ? 'soluk' : 'veri';
};

/** Pilot `xAt`: zamanın mum birimindeki yeri (0…n). Mum yoksa `null`; ilk mumdan önce 0, sondan sonra n. */
export const mumKonumu = (tAn: number, acilislarMs: readonly number[], aralikMs: number): number | null => {
  if (acilislarMs.length === 0 || !(aralikMs > 0)) return null;
  const i = acilislarMs.findIndex(a => tAn >= a && tAn < a + aralikMs);
  if (i >= 0) return i + (tAn - acilislarMs[i]) / aralikMs;
  return tAn < acilislarMs[0] ? 0 : acilislarMs.length;
};

// ═══ GÖRÜNÜMLER ═════════════════════════════════════════════════════════════

const dil = () => seciliParaDili();
const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol | P05Rol, alfa?: number) => r(rol as SkRol, '', alfa);
};
/** ATR katı (KARAR 62 c): EN `2.5x ATR` · TR `2,5x ATR`. */
const atrMetni = (x: number, hane: { min: number; max: number }) => `${carpanMetni(x, dil(), hane)} ATR`;
const tamSayi = (n: number) => sayiMetni(n, dil(), { min: 0, max: 0 });

/** Rozetin görünümü (iOS `SKP05Sunum.Rozet.gorunum`); `yok` → rozet yok. */
export const rozetMetni = (r: Rozet): string | null => {
  switch (r.tur) {
    case 'yok': return null;
    case 'cevrimdisi': return t('sk.rozet.cevrimdisi');
    case 'sakin': return t('sk.train.p05.rozet.sakin');
    case 'hareket': return `${t('sk.train.p05.rozet.hareket')} ${r.long ? '▲' : '▼'} ${kisaAd(r.sembol)}`;
    case 'islemde': return t('sk.train.p05.rozet.islemde');
    case 'birakildi': return t('sk.train.p05.rozet.birakildi');
  }
};
export const P05RozetGorunumu: React.FC<{ rozet: Rozet }> = ({ rozet: r }) => {
  const m = rozetMetni(r);
  return m === null ? null : <SkRozet testID="p05-rozet" metin={m} rol={rozetRolu(r)} nokta={r.tur === 'cevrimdisi' || r.tur === 'hareket'} />;
};

/** Kilitli tuşun metni (iOS `SKP05KilitliTus`); geri sayım sunucunun anından. `karar` → metin yok (tuşlar). */
export const kilitliTusMetni = (k: Tus, simdiMs = Date.now()): string | null => {
  switch (k.tur) {
    case 'karar': return null;
    case 'cevrimdisi': return t('sk.train.p05.tus.offline');
    case 'hareketBekleniyor': return t('sk.train.p05.tus.bekleniyor');
    case 'bitis': return tf('sk.train.p05.tus.bitis', k.ms === null ? '—' : kalanSure(k.ms - simdiMs));
    case 'geriGosterim': return tf('sk.train.p05.tus.geriGosterim', k.ms === null ? '—' : kalanSure(k.ms - simdiMs));
  }
};

/** Pilot `<button class="tus" disabled>`: kilitli tuş, metin hâli (5.6). Sayaçlı hâlde yalnız bu satır saniyede bir tıkar. */
export const P05KilitliTus: React.FC<{ tus: Tus }> = ({ tus: k }) => {
  const renk = useRenk();
  const sayacli = (k.tur === 'bitis' || k.tur === 'geriGosterim') && k.ms !== null;
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    if (!sayacli) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sayacli]);
  const m = kilitliTusMetni(k, simdi);
  if (m === null) return null;
  // iOS: kilit rengi soluk; sayaçlı hâlde `SKTrainRolSunum.geriSayimRengi` (son dakika amber, öncesi metin).
  const kalan = sayacli ? (k as { ms: number }).ms - simdi : null;
  const rol: P05Rol = kalan === null ? 'soluk' : kalan <= 60_000 ? 'amber' : 'metin';
  return <SkAksiyonTusu testID="p05-kilitli-tus" etiket={m} renk={renk(rol)} acik={false} asgariYukseklik={44} basildi={() => {}} />;
};

/** 5.1 · ölçerler: başlık «MOST MOVING · 15M» + «LAST CLOSE»; değer son KAPANMIŞ mumun (Server 542 K2), canlı geçiş yok. */
export const P05Olcerleri: React.FC<{ olcerler: Olcer[]; aralik: string | null }> = ({ olcerler: o, aralik }) => {
  const renk = useRenk();
  return (
    <View testID="p05-olcerler" style={styles.dikey6}>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir style={styles.kucul}>{tf('sk.train.p05.enHareketli', aralik ? aralikMetni(aralik) : '—')}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p05.sonKapanis')}</SkYazi>
      </View>
      {o.map(x => (
        <View key={x.sembol} style={styles.satir} testID={`p05-olcer-${kisaAd(x.sembol)}`}>
          <SkYazi rol="satirMetni" renk={renk(x.ust ? 'metin' : 'soluk')} tekSatir style={styles.olcerAdi}>{kisaAd(x.sembol)}</SkYazi>
          <View style={styles.esnek}>
            <SkOlcekCubugu oran={x.dolgu} rol={x.rol === 'amber' ? 'amber' : 'veri'} boyut="orta" esik={ESIK_ISARETI} gecis={false} />
          </View>
          <SkYazi rol="satirMetni" renk={renk(x.ust ? 'metin' : 'soluk')} tekSatir style={styles.olcerDegeri}>
            {x.hareketAtr === null ? '—' : carpanMetni(x.hareketAtr, dil(), { min: 1, max: 1 })}
          </SkYazi>
        </View>
      ))}
    </View>
  );
};

/** İz etiketinin metni (iOS `SKP05Izi.etiket`): ad + sunucunun ATR katı (`1.5x`) ya da yüzdesi (işaretsiz, 0 hane). */
export const izEtiketMetni = (i: IzIsareti): string => {
  const ad = {
    bas: t('sk.train.p05.iz.bas'), isaret: t('sk.train.p05.iz.isaret'), simdi: t('sk.train.p05.iz.simdi'),
    sen: t('sk.m3.piyasa.sen'), zirve: t('sk.train.p05.iz.zirve'),
  }[i.tur];
  if (i.etiket.tur === 'atr') return `${ad} ${carpanMetni(i.etiket.deger, dil(), { min: 1, max: 1 })}`;
  if (i.etiket.tur === 'yuzde') return `${ad} ${yuzdeSabit(i.etiket.deger, dil(), 0)}`;
  return ad;
};

/**
 * İz etiketinin yeri (iOS `alignmentGuide`): START sola, son işaret (NOW konum > 0,8 / PEAK) sağa, ötekiler işaretin altında
 * ortalı; kendi genişliğini ölçer, iz dışına taşmaz. İşaret (FLAG) etiketi üstte, ötekiler altta.
 */
const IzEtiketi: React.FC<{ isaret: IzIsareti; genislik: number; children: React.ReactNode }> = ({ isaret: i, genislik: w, children }) => {
  const [e, setE] = React.useState(0);
  const x = w * i.konum;
  const sag = i.tur === 'zirve' || (i.tur === 'simdi' && i.konum > 0.8);
  const sol = i.tur === 'bas' ? 0 : sag ? x - e : x - e / 2;
  return (
    <View onLayout={ev => setE(ev.nativeEvent.layout.width)} style={[styles.izEtiket, i.tur === 'isaret' ? styles.izEtiketUst : styles.izEtiketAlt, { left: Math.max(0, Math.min(sol, w - e)) }]}>
      {children}
    </View>
  );
};

/** Pilot `.iz` 46 pt · hat 18 pt'de 4 pt · işaret 12 pt'de 16 pt. */
const IZ_YUKSEKLIGI = 46;

/** 5.4 · 5.9 · hareket izi: hat + veri %45 dolgu + işaretler; etiketler soluk (aynı rol aynı görünüm). */
export const P05Izi: React.FC<{ iz: Iz }> = ({ iz }) => {
  const renk = useRenk();
  const [w, setW] = React.useState(0);
  return (
    <View testID="p05-iz" style={styles.iz} onLayout={e => setW(e.nativeEvent.layout.width)} accessible>
      <View style={[styles.izHat, { width: w, backgroundColor: renk('cizgi', 0.4), borderColor: renk('cizgi') }]} />
      {iz.dolgu !== null ? <View style={[styles.izHat, { width: w * iz.dolgu, backgroundColor: renk('veri', 0.45) }, styles.izDolgu]} /> : null}
      {w > 0 ? iz.isaretler.map((i, k) => {
        const kalin = i.tur === 'simdi' || i.tur === 'sen' ? 3 : 2;
        const x = w * i.konum;
        return (
          <React.Fragment key={`${i.tur}-${k}`}>
            <View style={[styles.izIsaret, { width: kalin, left: Math.min(Math.max(0, x - kalin / 2), w - kalin), backgroundColor: renk(izRolu(i.tur)) }]} />
            <IzEtiketi isaret={i} genislik={w}>
              <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{izEtiketMetni(i)}</SkYazi>
            </IzEtiketi>
          </React.Fragment>
        );
      }) : null}
    </View>
  );
};

type SimdiGirersen = NonNullable<NonNullable<TpSlGorunurDurum['canli']>['simdiGirersen']>;

/** P05 GİRİŞ GECİKMESİ — şimdi girersen (sunucunun `p05Kaydi` ölçüsü). `null` → OFFLINE (iOS `SKTrainGirisGecikmesiSatirlari`). */
export const GirisGecikmesiSatirlari: React.FC<{ simdi: SimdiGirersen | null }> = ({ simdi: s }) => {
  const renk = useRenk();
  return (
    <View testID="p05-gecikme" style={styles.dikey4}>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p05.gecikme')}</SkYazi>
        <View style={styles.esnek} />
        {s ? <SkYazi rol="satirMetni" renk={renk(s.chase ? 'amber' : 'metin')} tekSatir>{gecen(s.delayS)}</SkYazi> : null}
      </View>
      {s ? (
        <>
          <KarneSatiri etiket={t('sk.train.p05.stopIsarette')} deger={atrMetni(s.stopIsaretteAtr, { min: 0, max: 2 })} rol="metin" />
          <KarneSatiri etiket={t('sk.train.p05.stopSimdi')} deger={atrMetni(s.stopATR, { min: 0, max: 2 })} rol={s.chase ? 'amber' : 'metin'} />
          <KarneSatiri etiket={t('sk.train.p05.riskSimdi')} deger={para(s.riskP1x)} rol="metin" />
          <KarneSatiri etiket={tf('sk.train.etiket.ucret', para(s.ucretP1x))} rol="metin" />
        </>
      ) : (
        <SkYuzeyDurumu metin={t('sk.terminal.grafik.canliYok')} />
      )}
    </View>
  );
};

// ── Tur tekrarı (5.7 · 5.9) ──

export type TekrarMumu = { acilisMs: number; open: number; high: number; low: number; close: number };
const sayiAl = (k: HamNesne | null | undefined, ad: string): number | null => {
  const v = k?.[ad];
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};
const metinAl = (k: HamNesne | null | undefined, ad: string): string => (typeof k?.[ad] === 'string' ? (k[ad] as string) : '');

/** Tekrarın yükü (iOS `SKP05Tekrar.yukle`): istek kurulamıyorsa not YOK, grafik boş kalır (denetim 546 K4). */
export const tekrarYukle = async (
  tur: Pick<Tur, 'sembol' | 'sonuc'>, aralik: string | null, simdiMs: number,
  klines: typeof piyasaServisi.klines = piyasaServisi.klines,
): Promise<{ mumlar: TekrarMumu[]; not: ReplayNotu | null }> => {
  const s = tur.sonuc;
  const sn = aralik ? aralikSaniye(aralik) : null;
  const originT = sayiAl(s, 'originT');
  const exitT = sayiAl(s, 'exitT');
  const istek = aralik && sn !== null && originT !== null && exitT !== null ? replayIstegi(originT, exitT, sn * 1000, simdiMs) : null;
  if (!aralik || !istek || exitT === null) return { mumlar: [], not: null };
  try {
    const ham = await klines(kisaAd(tur.sembol), aralik, istek.limit, istek.baslangicMs);
    const m = ham.filter(x => replayMumu(x.openTime, exitT)).map(x => ({ acilisMs: x.openTime, open: x.open, high: x.high, low: x.low, close: x.close }));
    return { mumlar: m, not: replayNotu(m.length === 0, null) };
  } catch (e) {
    const durum = (e as { durum?: unknown } | null)?.durum;
    if (typeof durum === 'number') return { mumlar: [], not: replayNotu(true, durum) };
    // Ağ / oturum: grafiğin hata sınıfı (iOS `.ulasilamadi`; hesap yoksa aynı dürüst satır).
    return { mumlar: [], not: notSinifla(e) === 'sinirli' ? 'sinirli' : 'ulasilamadi' };
  }
};

const KESIK: Readonly<Record<0 | 1 | 2, string | undefined>> = { 0: undefined, 1: '4,3', 2: '2,3' };
const replayBasligi = (b: ReplayBasligi): string =>
  b === 'bas' ? t('sk.train.p05.iz.bas') : b === 'giris' ? t('sk.m3.piyasa.grafik.giris') : b === 'tp' ? t('sk.terminal.tp') : t('sk.train.p05.birak');
const TEKRAR_YUKSEKLIGI = 140;

/** Native mum çizimi (tek WebView kuralı): yükselen veri · düşen zarar, yatay çizgiler (rol tablosu), işaret dikeyi amber kesik ·
 *  karar dikeyi veri kesik + nokta, çıkış noktası. Kare saati yok. */
export const P05TekrarGrafigi: React.FC<{
  mumlar: TekrarMumu[]; aralikMs: number; cizgiler: ReplayCizgisi[]; flagT: number | null; decT: number | null; decP: number | null;
  exitT: number | null; exitP: number | null; cikis: P05Rol;
}> = ({ mumlar, aralikMs, cizgiler, flagT, decT, decP, exitT, exitP, cikis }) => {
  const renk = useRenk();
  const [w, setW] = React.useState(0);
  const h0 = TEKRAR_YUKSEKLIGI;
  const fiyatlar = [...mumlar.flatMap(m => [m.high, m.low]), ...cizgiler.map(c => c.fiyat), ...(exitP === null ? [] : [exitP])];
  let en = Math.min(...fiyatlar);
  let ust = Math.max(...fiyatlar);
  const cizilir = w > 8 && fiyatlar.length > 0 && Number.isFinite(en) && Number.isFinite(ust);
  if (cizilir && ust - en < Math.max(Math.abs(ust), 1e-9) * 1e-6) { ust += 1; en -= 1; }
  const pay = 6;
  const h = h0 - pay * 2;
  const adim = w / Math.max(mumlar.length, 1);
  const y = (f: number) => pay + (h * (ust - f)) / (ust - en);
  const acilislar = mumlar.map(m => m.acilisMs);
  const x = (tAn: number | null) => {
    const k = tAn === null ? null : mumKonumu(tAn, acilislar, aralikMs);
    return k === null ? null : k * adim;
  };
  const xf = x(flagT);
  const xd = x(decT);
  const xe = x(exitT);
  return (
    <View testID="p05-tekrar-grafigi" style={{ height: h0 }} onLayout={e => setW(e.nativeEvent.layout.width)} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {cizilir ? (
        <Svg width={w} height={h0}>
          {mumlar.map((m, i) => {
            const cx = adim * (i + 0.5);
            const r = renk(m.close >= m.open ? 'veri' : 'zarar');
            const ustY = y(Math.max(m.open, m.close));
            const gw = Math.max(1.5, adim * 0.62);
            return (
              <React.Fragment key={m.acilisMs}>
                <Line x1={cx} y1={y(m.high)} x2={cx} y2={y(m.low)} stroke={r} strokeWidth={1} />
                <Rect x={cx - gw / 2} y={ustY} width={gw} height={Math.max(1, y(Math.min(m.open, m.close)) - ustY)} fill={r} />
              </React.Fragment>
            );
          })}
          {cizgiler.map(c => {
            const yc = y(c.fiyat);
            const sag = c.baslik === 'tp' || c.baslik === 'birak';
            const ustte = yc < 16;
            return (
              <React.Fragment key={c.baslik}>
                <Line x1={0} y1={yc} x2={w} y2={yc} stroke={renk(c.rol)} strokeWidth={1} strokeDasharray={KESIK[c.stil]} />
                {/* Üst kenara yakın çizginin başlığı altına; START/ENTRY solda, TP/PASS sağda (iOS denetim 546 K3). */}
                <SvgText x={sag ? w - 4 : 4} y={ustte ? yc + 11 : yc - 3} fill={renk(c.rol)} fontSize={10} fontWeight="bold" textAnchor={sag ? 'end' : 'start'}>
                  {replayBasligi(c.baslik)}
                </SvgText>
              </React.Fragment>
            );
          })}
          {xf !== null ? <Line x1={xf} y1={0} x2={xf} y2={h0} stroke={renk('amber')} strokeWidth={1} strokeDasharray="3,3" /> : null}
          {xd !== null ? <Line x1={xd} y1={0} x2={xd} y2={h0} stroke={renk('veri')} strokeWidth={1} strokeDasharray="3,3" /> : null}
          {xd !== null && decP !== null ? <Circle cx={xd} cy={y(decP)} r={3.5} fill={renk('veri')} /> : null}
          {xe !== null && exitP !== null ? <Circle cx={Math.min(xe, w - 2)} cy={y(exitP)} r={3.5} fill={renk(cikis)} /> : null}
        </Svg>
      ) : null}
    </View>
  );
};

/** K4: son kapanan P05 turunun tekrarı (140 pt native mum) + «nereden girdin» izi (iOS `SKP05Tekrar`). */
export const P05Tekrar: React.FC<{ tur: Tur; aralik: string | null }> = ({ tur, aralik }) => {
  const renk = useRenk();
  const [yuk, setYuk] = React.useState<{ id: string; mumlar: TekrarMumu[]; not: ReplayNotu | null } | null>(null);
  React.useEffect(() => {
    let canli = true;
    tekrarYukle(tur, aralik, Date.now()).then(s => { if (canli) setYuk({ id: tur.id, ...s }); });
    return () => { canli = false; };
    // Tur kimliği değişince yeniden (iOS `.task(id: tur.id)`).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tur.id, aralik]);
  const s = tur.sonuc;
  const mode = metinAl(s, 'mode');
  const yukari = (sayiAl(s, 'dir') ?? 1) > 0;
  const iz = mode === 'enter' || mode === 'pass' ? statikIz(sayiAl(s, 'pct'), sayiAl(s, 'flagPct')) : null;
  const sn = aralik ? aralikSaniye(aralik) : null;
  const y = yuk?.id === tur.id ? yuk : null;
  return (
    <SkYuzeyKarti testID="p05-tekrar" baslik={t('sk.train.p05.tekrar')} yogun>
      <View style={styles.dikey8}>
        <SkYazi rol="satir" renk={renk('metin')} tekSatir>{`${kisaAd(tur.sembol)} ${yukari ? '▲' : '▼'}`}</SkYazi>
        {y && y.mumlar.length > 0 ? (
          <P05TekrarGrafigi
            mumlar={y.mumlar} aralikMs={sn !== null ? sn * 1000 : 1}
            cizgiler={replayCizgileri(mode, sayiAl(s, 'origin') ?? 0, sayiAl(s, 'decP'), sayiAl(s, 'tp'))}
            flagT={sayiAl(s, 'flagT')} decT={sayiAl(s, 'decT')} decP={sayiAl(s, 'decP')} exitT={sayiAl(s, 'exitT')} exitP={sayiAl(s, 'exitP')}
            cikis={cikisRolu(mode, tur.netP1x === null || tur.netP1x === undefined ? null : pnlYonu(tur.netP1x))}
          />
        ) : y?.not ? (
          <SkYuzeyDurumu testID="p05-tekrar-notu" metin={t(REPLAY_NOTU_ANAHTARI[y.not])} />
        ) : (
          <View style={{ height: TEKRAR_YUKSEKLIGI }} />
        )}
        {iz ? (
          <>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t(mode === 'enter' ? 'sk.train.p05.nereden' : 'sk.train.p05.nerede')}</SkYazi>
            <P05Izi iz={iz} />
          </>
        ) : null}
      </View>
    </SkYuzeyKarti>
  );
};

/** K4 boş hâli (pilot P05-T030:630): kapanmış tur yokken kart yerinde, defterin boş hâliyle aynı söz (`sk.m3.durum.bos`). */
export const P05TekrarBos: React.FC = () => (
  <SkYuzeyKarti testID="p05-tekrar-bos" baslik={t('sk.train.p05.tekrar')} yogun>
    <SkYuzeyDurumu metin={t('sk.m3.durum.bos')} />
  </SkYuzeyKarti>
);

// ── Karne (iOS `SKKalipKarnesi` › `SKP05Karnesi`, pilot P05-T030:680–716) ──

const nesneAl = (k: HamNesne | null | undefined, ad: string): HamNesne | null => {
  const v = k?.[ad];
  return typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as HamNesne) : null;
};
const ortPnl = (p: number | null): string => (p === null ? '—' : pnl(p));
const ortRol = (p: number | null): SkRol => (p === null ? 'soluk' : pnlRolu(p));
const kbAtr = (x: number | null): string => (x === null ? '—' : atrMetni(x, { min: 1, max: 1 }));

/** Karne sayıları (saf; test pilot sırasını sınar): başlık · satırlar · YAKIN / KOVALAMA tablosu. */
export const p05KarneSatirlari = (k: HamNesne) => {
  const n = sayiAl(k, 'n') ?? 0;
  const var_ = n > 0;
  const b = nesneAl(k, 'basaBas');
  const bp = sayiAl(b, 'p');
  const satirlar: Array<{ etiket: string; deger?: string; rol: SkRol }> = [
    { etiket: t('sk.train.p05.giris'), deger: tamSayi(n), rol: 'metin' },
    { etiket: t('sk.train.p05.isaretOtesiOrt'), deger: var_ ? kbAtr(sayiAl(k, 'past')) : '—', rol: 'veri' },
    { etiket: t('sk.train.p05.gecikmeOrt'), deger: var_ && sayiAl(k, 'delay') !== null ? gecen(sayiAl(k, 'delay')!) : '—', rol: 'metin' },
    { etiket: t('sk.train.p05.stopOrt'), deger: var_ ? kbAtr(sayiAl(k, 'stop')) : '—', rol: 'metin' },
    { etiket: t('sk.train.etiket.brutKisa'), deger: var_ ? ortPnl(sayiAl(k, 'brutP1x')) : '—', rol: ortRol(sayiAl(k, 'brutP1x')) },
    { etiket: tf('sk.train.etiket.ucret', var_ && sayiAl(k, 'ucretP1x') !== null ? para(sayiAl(k, 'ucretP1x')!) : '—'), rol: 'metin' },
    { etiket: t('sk.train.etiket.netKisa'), deger: var_ ? ortPnl(sayiAl(k, 'netP1x')) : '—', rol: ortRol(sayiAl(k, 'netP1x')) },
    { etiket: t('sk.train.etiket.basaBasOrt'), deger: bp === null ? '—' : `${yuzdeSabit(bp, dil(), 2)} · ${kbAtr(sayiAl(b, 'x'))}`, rol: 'metin' },
  ];
  const e = nesneAl(k, 'early') ?? {};
  const l = nesneAl(k, 'late') ?? {};
  const dolu = (g: HamNesne, f: (g: HamNesne) => string) => ((sayiAl(g, 'n') ?? 0) > 0 ? f(g) : '—');
  const r = (g: HamNesne) => { const v = sayiAl(g, 'R'); return v === null ? '—' : `${sayiMetni(v, dil(), { min: 2, max: 2 })}R`; };
  const stop = (g: HamNesne) => carpanMetni(sayiAl(g, 'stop') ?? NaN, dil(), { min: 1, max: 1 });
  const tablo: Array<{ hucreler: [string, string, string]; roller: [SkRol, SkRol, SkRol] }> = [
    { hucreler: ['', t('sk.train.p05.yakin'), t('sk.train.p05.kovalama')], roller: ['soluk', 'soluk', 'soluk'] },
    { hucreler: [t('sk.train.p05.giris'), tamSayi(sayiAl(e, 'n') ?? 0), tamSayi(sayiAl(l, 'n') ?? 0)], roller: ['soluk', 'metin', 'metin'] },
    { hucreler: [t('sk.train.p05.yesil'), dolu(e, g => tamSayi(sayiAl(g, 'win') ?? NaN)), dolu(l, g => tamSayi(sayiAl(g, 'win') ?? NaN))], roller: ['soluk', 'kazanc', 'kazanc'] },
    { hucreler: [t('sk.train.p05.netROrt'), dolu(e, r), dolu(l, r)], roller: ['soluk', 'metin', 'metin'] },
    { hucreler: [t('sk.train.p05.stopAtrOrt'), dolu(e, stop), dolu(l, stop)], roller: ['soluk', 'metin', 'metin'] },
  ];
  return { baslik: t('sk.train.p05.sayilar'), satirlar, tablo };
};

export const P05Karnesi: React.FC<KalipKarnesiProps> = ({ karne }) => {
  const renk = useRenk();
  const k = p05KarneSatirlari(karne);
  return (
    <View testID="p05-karne" style={styles.dikey4}>
      <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{k.baslik}</SkYazi>
      {k.satirlar.map(s => <KarneSatiri key={s.etiket} {...s} />)}
      <View style={[styles.dikey4, styles.tablo]}>
        {k.tablo.map((s, i) => (
          <View key={i} style={styles.satir}>
            {s.hucreler.map((h, j) => (
              <SkYazi key={j} rol={i === 0 ? 'etiket' : 'satirMetni'} renk={renk(s.roller[j])} tekSatir style={j === 0 ? styles.tabloIlk : styles.tabloHucre}>{h}</SkYazi>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dikey4: { gap: 4 },
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  kucul: { flexShrink: 1 },
  olcerAdi: { width: 34 },
  olcerDegeri: { width: 48, textAlign: 'right', fontVariant: ['tabular-nums'] },
  iz: { height: IZ_YUKSEKLIGI, marginHorizontal: 4 },
  izHat: { position: 'absolute', left: 0, top: 18, height: 4, borderRadius: 2, borderWidth: 1 },
  izIsaret: { position: 'absolute', top: 12, height: 16 },
  izEtiket: { position: 'absolute' },
  izEtiketUst: { top: -2 },
  izEtiketAlt: { top: 30 },
  izDolgu: { borderWidth: 0 },
  tablo: { paddingTop: 4 },
  tabloIlk: { flex: 1.4, flexShrink: 1 },
  tabloHucre: { flex: 1, flexShrink: 1, textAlign: 'right' },
});
