/**
 * TRAIN · P01 görsel çekirdeği (R-1) — iOS `SKP01Parcalari.swift` (Brif 547) + `SKTrainCanliSatirlari` + `SKP01Karnesi`
 * + `SKTpSlOlay` + `SKTrainRolSunum` çizgi tablosu.
 *
 * Saf sunum (`p01Sunum`, React'sız; test iOS nöbeti `sk_p01_sunum_547_guard.py` GIRDI → BEKLENEN tablosunu birebir koşar):
 *  · 10 tur izi (1.1): sefer uzunluğu sunucunun `hedefTur`u; kazanç (net > 0) veri dolu · kayıp (net ≤ 0) zarar dolu · açık
 *    tur veri çerçeve + %30 dolgu + nabız · boş çizgi çerçeve. Yalnız KAPANDI turlar iz doldurur (VOID izde yok).
 *  · Bilet çubuğu (1.6): SL─giriş─TP; fiyatlar sunucunun; konum yerleşimdir (ölçek, para değil). SL < giriş < TP tutmazsa
 *    çubuk yok (uydurma yok).
 *  · Tuş hâlleri (1.5): START ROUND n · ROUND n OPEN · m:ss · CAMPAIGN DONE · OFFLINE / CONNECTING; n = `bitenTur + 1`.
 * HESAP YOK (KARAR 61 · 146): fiyat, net, tur sayısı sunucunun. SES: bu parçalar çalmaz (tur aç/kapanış oynatıcıda).
 */
import React from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';
import { SkRozet, SkYuzeyDurumu, SkAksiyonTusu } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { carpanMetni, fiyatDolar, sayiMetni, seciliParaDili } from '../../../../sayi/sayi';
import { t, tf } from '../../dil';
import { buyukHarf } from '../../../../harf/harf';
import { para, pnl, pnlRolu } from '../../bicim';
import { basaBasMetni, gecen } from '../../defter/sunum';
import { KarneSatiri } from '../../karne/TrainKarne';
import { cumleMetni, type CumleSatiri } from '../../karne/OgretmenCumlesi';
import type { TrainCizgisi } from '../../grafik/kopru';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import type { TpSlGorunurDurum } from '../../sozlesme/sunucu';
import type { HamNesne, Tur } from '../../tipler';

// ═══ Saf sunum (iOS `SKP01Sunum`, P01-SAF:BAS…SON) ═══════════════════════════

export type P01Rol = 'veri' | 'zarar' | 'amber' | 'metin' | 'soluk' | 'cizgi';
export type Iz = 'bos' | 'kazanc' | 'kayip' | 'acik';
export type IzGorunumu = { dolgu: P01Rol | null; dolguOpakligi: number; cerceve: P01Rol };
export type Bilet = { slPayi: number; giris: number; fiyat: number | null };
export type OnizlemeHali = 'bekleniyor' | 'canli' | 'fiyatYok' | 'sinirli' | 'ulasilamadi' | 'kalici';
export type Tus =
  | { tur: 'baslat'; sira: number }
  | { tur: 'acik'; sira: number; girisMs: number | null }
  | { tur: 'seferBitti' }
  | { tur: 'cevrimdisi' }
  | { tur: 'baglaniyor' }
  | { tur: 'kapali'; sira: number };

/** Pilot `color-mix(var(--data) 30%, transparent)`. */
export const ACIK_DOLGU = 0.3;
/** Pilot `@keyframes nabiz{50%{opacity:.25}}` — nabız dibi (1 → 0,25 → 1). */
export const NABIZ_EN_AZ = 0.25;
/** iOS `SKCanliRozeti.trainNabizPeriyodu` (sn) — oynatıcı başlığındaki LIVE rozetinin periyodu. */
export const NABIZ_PERIYODU_SN = 1.4;
/** iOS `SKKalipTpSlTur.onizlemeAraligi` (sn): önizleme her istekte Server'da mum çeker, 20/dk sınırının altında. */
export const ONIZLEME_ARALIGI_SN = 5;

/** Sefer uzunluğu `n`; kapanan turların netleri SIRAYLA; süren tur var mı. Açık tur ilk boş yere; `n`i aşan kapanış yok. */
export const turIzi = (n: number, kapananNetler: readonly number[], acikVar: boolean): Iz[] => {
  if (n <= 0) return [];
  return Array.from({ length: n }, (_, i) => {
    if (i < kapananNetler.length) return kapananNetler[i] > 0 ? 'kazanc' : 'kayip';
    return acikVar && i === kapananNetler.length ? 'acik' : 'bos';
  });
};

export const izGorunumu = (iz: Iz): IzGorunumu => {
  switch (iz) {
    case 'bos': return { dolgu: null, dolguOpakligi: 0, cerceve: 'cizgi' };
    case 'kazanc': return { dolgu: 'veri', dolguOpakligi: 1, cerceve: 'veri' };
    case 'kayip': return { dolgu: 'zarar', dolguOpakligi: 1, cerceve: 'zarar' };
    case 'acik': return { dolgu: 'veri', dolguOpakligi: ACIK_DOLGU, cerceve: 'veri' };
  }
};

const sonlu = (x: number | null | undefined): x is number => typeof x === 'number' && Number.isFinite(x);

/** P01 long: SL < giriş < TP (sunucunun fiyatları); tutmazsa `null`. Fiyat işareti 0…1'e kırpılır. */
export const bilet = (giris: number | null | undefined, tp: number | null | undefined, sl: number | null | undefined, fiyat: number | null | undefined): Bilet | null => {
  if (!sonlu(giris) || !sonlu(tp) || !sonlu(sl) || !(sl < giris) || !(giris < tp)) return null;
  const w = tp - sl;
  const g = (giris - sl) / w;
  const f = sonlu(fiyat) ? Math.min(1, Math.max(0, (fiyat - sl) / w)) : null;
  return { slPayi: g, giris: g, fiyat: f };
};

export const basilirMi = (t0: Tus): boolean => t0.tur === 'baslat';

/** Pilot `draw()` :646-649 sırası: açık tur · sefer bitti · bağlantı hâli · başlat. */
export const tus = (o: { seferAcik: boolean; bitenTur: number; hedefTur: number | null; acikTur: boolean; girisMs: number | null; onizleme: OnizlemeHali }): Tus => {
  const sira = o.bitenTur + 1;
  if (o.acikTur) return { tur: 'acik', sira, girisMs: o.girisMs };
  if (!o.seferAcik) return { tur: 'seferBitti' };
  if (o.hedefTur !== null && o.bitenTur >= o.hedefTur) return { tur: 'seferBitti' };
  switch (o.onizleme) {
    case 'bekleniyor': return { tur: 'baglaniyor' };
    case 'fiyatYok':
    case 'ulasilamadi': return { tur: 'cevrimdisi' };
    case 'kalici': return { tur: 'kapali', sira };
    case 'canli':
    case 'sinirli': return { tur: 'baslat', sira };
  }
};

/** Geçen süre (sn, aşağı yuvarlanır; negatif 0) — sunucunun giriş anından cihaz saatine. */
export const gecenSaniye = (girisMs: number, simdiMs: number): number => {
  const s = (simdiMs - girisMs) / 1000;
  return Number.isFinite(s) && s > 0 ? Math.floor(s) : 0;
};

/** İki kat aynı ızgara adımı mı (sunucunun yankısıyla seçimi karşılaştırma; fiyat hesabı değil). */
export const ayniKat = (a: number, b: number, adim: number): boolean => Math.abs(a - b) < adim / 1000;

/** Önizleme hâli: cevap varsa `canli`/`atr` null → fiyatYok; yoksa hatanın sınıfı (iOS `onizlemeHataHali`). */
export const onizlemeHali = (cevapVar: boolean, canliVeAtr: boolean, hataTuru: string | null): OnizlemeHali => {
  if (cevapVar) return canliVeAtr ? 'canli' : 'fiyatYok';
  if (hataTuru === null) return 'bekleniyor';
  if (hataTuru === 'sinirli') return 'sinirli';
  if (['modulKapali', 'hesapGerekli', 'bulunamadi', 'seferKapali', 'istekReddi'].includes(hataTuru)) return 'kalici';
  return 'ulasilamadi';
};

// ── Çizgi rolleri (iOS `SKTrainRolSunum`: ENTRY düz veri · TP kesik amber · SL noktalı zarar) ──
export type Seviye = 'giris' | 'tp' | 'sl';
export const SEVIYE_ROLU: Readonly<Record<Seviye, P01Rol>> = { giris: 'veri', tp: 'amber', sl: 'zarar' };
const SEVIYE_STILI = { giris: 'duz', tp: 'kesik', sl: 'noktali' } as const;
const SEVIYE_KIMLIGI = { giris: 'train.entry', tp: 'train.tp', sl: 'train.sl' } as const;
export const seviyeBasligi = (s: Seviye): string => (s === 'giris' ? t('sk.m3.piyasa.grafik.giris') : s === 'tp' ? 'TP' : 'SL');
export type SeviyeCizgisi = { id: string; fiyat: number; rol: P01Rol; stil: 'duz' | 'kesik' | 'noktali'; seviye: Seviye };
export const seviyeCizgisi = (s: Seviye, fiyat: number): SeviyeCizgisi => ({ id: SEVIYE_KIMLIGI[s], fiyat, rol: SEVIYE_ROLU[s], stil: SEVIYE_STILI[s], seviye: s });
export const grafikCizgisi = (c: SeviyeCizgisi, renk: (r: P01Rol) => string): TrainCizgisi => ({ id: c.id, fiyat: c.fiyat, renk: renk(c.rol), stil: c.stil, baslik: seviyeBasligi(c.seviye) });

// ── X56 tur olayı tostu (iOS `SKTpSlOlay`; KARAR 143 «yalnız taze olay») ──
export type OlayIzi = { turId: string; olay: CumleSatiri | null };
export const olayIzleri = (turlar: readonly Pick<Tur, 'id' | 'kalip' | 'gorunurDurum'>[], oku: (v: unknown) => TpSlGorunurDurum | null): OlayIzi[] =>
  turlar.filter(x => x.kalip === 'tp-sl-tur').map(x => ({ turId: x.id, olay: oku(x.gorunurDurum)?.olay ?? null }));
/** İlk okuma (`eski` null) tost çıkarmaz; olayı yeni doğan EN SON tur. */
export const tazeOlay = (eski: readonly OlayIzi[] | null, yeni: readonly OlayIzi[]): OlayIzi | null => {
  if (!eski) return null;
  const onceki = new Map(eski.map(x => [x.turId, x.olay !== null]));
  for (let i = yeni.length - 1; i >= 0; i--) if (yeni[i].olay !== null && onceki.get(yeni[i].turId) !== true) return yeni[i];
  return null;
};
export const tostKimligi = (iz: OlayIzi): string => `${iz.turId}·${iz.olay?.anahtar ?? ''}`;

// ═══ Biçim (birim çevirisi; hesap yok) ═══════════════════════════════════════

const dil = () => seciliParaDili();
/** ATR katı — EN «1.25x ATR» · TR «1,25x ATR» (KARAR 62). */
export const katMetni = (k: number): string => `${carpanMetni(k, dil())} ATR`;
export const fiyatMetni = (f: number): string => fiyatDolar(f, dil());
export const tamSayi = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });
/** R:R — `1 : 2.00` (iOS `SKTrainPlanSatirlari.rr`, hane 2). */
export const rrMetni = (x: number): string => `1 : ${sayiMetni(x, dil(), { min: 2, max: 2 })}`;

export const tusMetni = (t0: Tus, simdiMs = Date.now()): string => {
  switch (t0.tur) {
    case 'baslat':
    case 'kapali': return tf('sk.train.p01.tus.baslat', tamSayi(t0.sira));
    case 'acik': return tf('sk.train.p01.tus.acik', tamSayi(t0.sira), t0.girisMs === null ? '—' : gecen(gecenSaniye(t0.girisMs, simdiMs)));
    case 'seferBitti': return t('sk.train.p01.tus.bitti');
    case 'cevrimdisi': return t('sk.rozet.cevrimdisi');
    case 'baglaniyor': return t('sk.rozet.baglaniyor');
  }
};

// ═══ Görünümler ═════════════════════════════════════════════════════════════

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

/** Hareketi azalt açıksa nabız yok (iOS `AmbientGate`). */
const useAzHareket = (): boolean => {
  const [az, setAz] = React.useState(false);
  React.useEffect(() => {
    let canli = true;
    AccessibilityInfo.isReduceMotionEnabled().then(v => { if (canli) setAz(v); }).catch(() => undefined);
    const a = AccessibilityInfo.addEventListener('reduceMotionChanged', setAz);
    return () => { canli = false; a.remove(); };
  }, []);
  return az;
};

const CAP = 14;

/** Açık daire: 1,4 sn periyot, duvar saati fazı (iOS `AmbientNabizEsi`); kapalıyken tam opak. */
const AcikDaire: React.FC<{ nabiz: boolean }> = ({ nabiz }) => {
  const renk = useRenk();
  const az = useAzHareket();
  const op = React.useRef(new Animated.Value(1)).current;
  React.useEffect(() => {
    if (!nabiz || az) { op.setValue(1); return; }
    const yarim = (NABIZ_PERIYODU_SN * 1000) / 2;
    const faz = Date.now() % (NABIZ_PERIYODU_SN * 1000);
    let dongu: Animated.CompositeAnimation | null = null;
    const id = setTimeout(() => {
      dongu = Animated.loop(Animated.sequence([
        Animated.timing(op, { toValue: NABIZ_EN_AZ, duration: yarim, useNativeDriver: true }),
        Animated.timing(op, { toValue: 1, duration: yarim, useNativeDriver: true }),
      ]));
      dongu.start();
    }, NABIZ_PERIYODU_SN * 1000 - faz);
    return () => { clearTimeout(id); dongu?.stop(); };
  }, [nabiz, az, op]);
  return (
    <Animated.View testID="p01-iz-acik" style={[styles.daire, { opacity: op, borderColor: renk('veri'), backgroundColor: renk('veri', ACIK_DOLGU) }]} />
  );
};

/** 1.1 · Sefer izi: `n` daire, 6 pt aralık. */
export const P01TurIzi: React.FC<{ izler: Iz[]; nabiz: boolean }> = ({ izler, nabiz }) => {
  const renk = useRenk();
  const biten = izler.filter(x => x === 'kazanc' || x === 'kayip').length;
  return (
    <View testID="p01-tur-izi" accessible accessibilityLabel={tf('sk.train.durum.turSayaci', tamSayi(biten), tamSayi(izler.length))} style={styles.iz}>
      {izler.map((iz, i) => {
        if (iz === 'acik') return <AcikDaire key={i} nabiz={nabiz} />;
        const g = izGorunumu(iz);
        const dolgu = g.dolgu ? renk(g.dolgu, g.dolguOpakligi) : renk('cizgi', 0);
        return <View key={i} testID={`p01-iz-${iz}`} style={[styles.daire, { borderColor: renk(g.cerceve), backgroundColor: dolgu }]} />;
      })}
    </View>
  );
};

const BILET_YUKSEKLIK = 14;
const TASMA = 4;

/** 1.6 · Bilet çubuğu: SL payı zarar %35 · TP payı amber %35 · giriş işareti veri 2 pt · fiyat işareti metin 3 pt. */
export const P01BiletCubugu: React.FC<{ bilet: Bilet }> = ({ bilet: b }) => {
  const renk = useRenk();
  // Konum yerleşimdir (ölçülen genişlik × oran); fiyat hesabı değil.
  const [w, setW] = React.useState(0);
  const isaret = (oran: number, genislik: number, r: P01Rol, id: string) => (
    <View testID={id} style={[styles.isaret, { left: oran * w - genislik / 2, width: genislik, backgroundColor: renk(r) }]} />
  );
  return (
    <View testID="p01-bilet" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.bilet}>
      <View style={styles.biletAlan} onLayout={e => setW(e.nativeEvent.layout.width)}>
        <View style={styles.biletCubuk}>
          <View style={{ flex: b.slPayi, backgroundColor: renk(SEVIYE_ROLU.sl, 0.35) }} />
          <View style={{ flex: 1 - b.slPayi, backgroundColor: renk(SEVIYE_ROLU.tp, 0.35) }} />
        </View>
        {isaret(b.giris, 2, SEVIYE_ROLU.giris, 'p01-bilet-giris')}
        {b.fiyat !== null ? isaret(b.fiyat, 3, 'metin', 'p01-bilet-fiyat') : null}
      </View>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>SL</SkYazi>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.m3.piyasa.grafik.giris')}</SkYazi>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>TP</SkYazi>
      </View>
    </View>
  );
};

/** 1.5 · P01 tuşu: metin saf tablodan; süren turda geçen süre saniyede bir (sunucunun giriş anından). */
export const P01Tusu: React.FC<{ tus: Tus; mesgul: boolean; bas: () => void }> = ({ tus: t0, mesgul, bas }) => {
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  const sayar = t0.tur === 'acik' && t0.girisMs !== null;
  React.useEffect(() => {
    if (!sayar) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sayar]);
  return <SkAksiyonTusu testID="p01-tus" etiket={tusMetni(t0, simdi)} renk={renk('veri')} asgariYukseklik={44} acik={basilirMi(t0) && !mesgul} basildi={bas} />;
};

/** iOS `SKTrainPlanSatirlari`: R:R brüt · net · başa baş hareketi. */
export const PlanSatirlari: React.FC<{ rrBrut: number; rrNet: number | null; basaBas: { d: number; p: number; x: number | null } }> = ({ rrBrut, rrNet, basaBas }) => (
  <View testID="p01-plan" style={styles.dikey}>
    <KarneSatiri etiket={t('sk.train.p01.rr')} deger={rrMetni(rrBrut)} rol="metin" />
    <KarneSatiri etiket={t('sk.train.p01.rrNet')} deger={rrNet === null ? '—' : rrMetni(rrNet)} rol="metin" />
    <KarneSatiri etiket={buyukHarf(t('sk.terminal.karne.basaBas'), 'dil')} deger={basaBasMetni(basaBas.d, basaBas.p, basaBas.x)} rol="veri" />
  </View>
);

/** iOS `SKTrainCanliYok`. */
export const CanliYok: React.FC = () => <SkYuzeyDurumu metin={t('sk.terminal.grafik.canliYok')} />;

/** iOS `SKTrainCanliSonucSatirlari`: sunucunun açık sonucu (brüt · ücret · net · R); yoksa OFFLINE. */
export const CanliSonucSatirlari: React.FC<{ acik: NonNullable<TpSlGorunurDurum['canli']>['acik'] | null | undefined }> = ({ acik }) => {
  const renk = useRenk();
  return (
    <View testID="p01-canli-sonuc" style={styles.dikey}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.etiket.canliSonuc')}</SkYazi>
      {acik ? (
        <>
          <KarneSatiri etiket={t('sk.train.etiket.brut')} deger={pnl(acik.brutP1x)} rol={pnlRolu(acik.brutP1x)} />
          <KarneSatiri etiket={tf('sk.train.etiket.ucret', para(acik.ucretP1x))} rol="metin" />
          <KarneSatiri etiket={t('sk.train.etiket.net')} deger={pnl(acik.netP1x)} rol={pnlRolu(acik.netP1x)} />
          {acik.R !== null ? <KarneSatiri etiket="R" deger={sayiMetni(acik.R, dil(), { min: 2, max: 2 }, true)} rol={acik.R > 0 ? 'kazanc' : acik.R < 0 ? 'zarar' : 'metin'} /> : null}
        </>
      ) : <CanliYok />}
    </View>
  );
};

/** Yön rozeti (iOS `yonRozeti`, dolgu). */
export const YonRozeti: React.FC<{ long: boolean }> = ({ long }) => (
  <SkRozet metin={long ? t('sk.terminal.long') : t('sk.terminal.short')} rol={long ? 'veri' : 'zarar'} bicim="dolgu" />
);

/** Tost metni: sunucunun cümlesi katalogdan; şablon yoksa tost yok. */
export const olayMetni = (iz: OlayIzi, sablonlar: Readonly<Record<string, string>>): string | null => (iz.olay ? cumleMetni(iz.olay, sablonlar) : null);

// ── P01 karne bölümü (iOS `SKP01Karnesi`; pilot sırası) ──

const n = (k: HamNesne | null | undefined, ad: string): number | null => {
  const v = k?.[ad];
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};
const ortPnl = (p: number | null): string => (p === null ? '—' : pnl(p));
const ortRol = (p: number | null): SkRol => (p === null ? 'soluk' : pnlRolu(p));

export const P01Karnesi: React.FC<KalipKarnesiProps> = ({ karne: k }) => {
  const renk = useRenk();
  const say = n(k, 'n') ?? 0;
  const be = k.beAvg && typeof k.beAvg === 'object' ? (k.beAvg as HamNesne) : null;
  const beD = n(be, 'd');
  const beP = n(be, 'p');
  const beX = n(be, 'x');
  const atr = n(k, 'atrAvg');
  const rr = n(k, 'rr');
  const rrN = n(k, 'rrN');
  const al = n(k, 'al');
  return (
    <View testID="p01-karne" style={styles.dikey}>
      <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p01.defter')}</SkYazi>
      <KarneSatiri etiket={t('sk.train.p01.kazanilanTur')} deger={say > 0 ? `${n(k, 'w') === null ? '—' : tamSayi(n(k, 'w')!)} / ${tamSayi(say)}` : '—'} rol="metin" />
      <KarneSatiri etiket={t('sk.train.etiket.brut')} deger={say > 0 ? ortPnl(n(k, 'brutP1x')) : '—'} rol={ortRol(n(k, 'brutP1x'))} />
      <KarneSatiri etiket={tf('sk.train.etiket.ucret', say > 0 && n(k, 'ucretP1x') !== null ? para(n(k, 'ucretP1x')!) : '—')} rol="metin" />
      <KarneSatiri etiket={t('sk.train.etiket.basaBasOrt')} deger={beD !== null && beP !== null ? basaBasMetni(beD, beP, null) : '—'} rol="metin" />
      <KarneSatiri etiket={t('sk.train.p01.basaBasAtr')} deger={beX === null ? '—' : `${carpanMetni(beX, dil(), { min: 2, max: 2 })} ATR`} rol="veri" />
      <KarneSatiri etiket={t('sk.train.p01.girisAtrOrt')} deger={say > 0 && atr !== null ? fiyatMetni(atr) : '—'} rol="veri" />
      <KarneSatiri etiket={t('sk.train.p01.tpOrt')} deger={ortPnl(n(k, 'aw'))} rol={ortRol(n(k, 'aw'))} />
      <KarneSatiri etiket={t('sk.train.p01.slOrt')} deger={ortPnl(al)} rol={al === null ? 'soluk' : 'zarar'} />
      <KarneSatiri etiket={t('sk.train.p01.rrOrt')} deger={rr === null ? '—' : `${rrMetni(rr)} · NET ${rrN === null ? '—' : rrMetni(rrN)}`} rol="metin" />
    </View>
  );
};

const styles = StyleSheet.create({
  iz: { flexDirection: 'row', gap: 6 },
  daire: { width: CAP, height: CAP, borderRadius: CAP / 2, borderWidth: 1 },
  bilet: { gap: 4 },
  biletAlan: { height: BILET_YUKSEKLIK + 2 * TASMA, justifyContent: 'center' },
  biletCubuk: { height: BILET_YUKSEKLIK, flexDirection: 'row', borderRadius: 4, overflow: 'hidden' },
  isaret: { position: 'absolute', top: 0, bottom: 0 },
  satir: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  dikey: { gap: 4 },
});
