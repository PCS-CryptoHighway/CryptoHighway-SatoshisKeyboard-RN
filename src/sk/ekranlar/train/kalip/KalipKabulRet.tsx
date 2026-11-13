/**
 * TRAIN · kalıp `kabul-ret` (P17 «Accepted or rejected») (R-17) — iOS `SKKalipKabulRet.swift` eşi (I-P17a).
 *
 * Server `kalip/kabul-ret.ts` (pilot `P17-T110-kabul-ret.html`): oyuncu canlı BTC 1sa grafiğinde fiyatın son 5 günde uğradığı
 * bir seviyeyi işaretler (sürükle ya da dokun). Taslak kartı sunucunun ÖNİZLEMESİNDEN gelir (`GET /sefer/:id/onizleme?a&b&dokunus`:
 * kıstırılmış aralık, taraf, boy, ret nedeni); oyuncu okumasını seçer — KABUL ya da RET → tek istek `POST /sefer/:id/tur
 * {cizim: {a, b, dokunus}, okuma}` (2. ve 3. bölge aynı uç). YENİDEN yereldir. Bölgeyi sunucu kilitler, 72 sa izler ve gerçek
 * kayıtla puanlar: BEKLİYOR · PUANLANIYOR · DÖNDÜ · GEÇTİ · TEPKİSİZ · SINANMADI · VOID; okumanın doğruluğu `dogru`. Tur = 3 bölge.
 *
 * HESAP YOK (KARAR 61): istemcinin ürettiği tek şey çizimin iki ham fiyatı (grafik motorunun kendi ölçeği, P04 deseni).
 * Taslağın aralığı/tarafı/boyu/reddi önizlemenin; bant, durum, uzaklık, eşikler, sayaçlar, ATR (N1) — sunucunun.
 * İSTEK: sefer durumunu oynatıcının ritmi getirir; bu görünüm yalnız ÖNİZLEMEYİ sorar — açılışta, 15 sn'de bir, taslak
 * bırakılınca ve kilitten/YENİDEN'den sonra hemen; yalnız sefer açık + `baglam.etkin` iken (Blok 527). Taslak varken sorgu
 * taslağın ham üçlüsünü taşır. KARAR 97: sunucu cevap verdiyse (429 · 5xx) OFFLINE değil — önizleme düşer, kilit kapalı kalır.
 * SES (535-a): KABUL/RET basışı `action`·light, kabul edilen kilit `tradeOpen`·medium bir kez, ret `error` — üçü oynatıcının
 * `turAc`ında. Olay geri bildirimi P04 kuralı (`bolge/sunum.yeniOlaylar` · `KalipBolge.cal`); tost cümlesi sunucunun `olay`ı
 * + «Okuman doğru/yanlış» kuyruğu (`dogru`dan).
 * GRAFİK: tek `TrainGrafigi` + 1SA/4SA seçici; çizim yalnız dersin `IV` aralığında, 4SA bakış içindir. Sembol TABAN adıyla
 * (X199: Server `/market/klines` ham «BTCUSDT»ye 400 döndürür; iOS `temizle`).
 */
import React from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, PanResponder, StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';
import { useTema } from '../../../tema/useTema';
import { fiyatDolar, sayiMetni, seciliParaDili } from '../../../sayi/sayi';
import { useWebSocket } from '../../../../providers/WebSocketProvider/WebSocketProvider';
import { t, tf } from '../dil';
import { dersBilgiKimligi, kalanSure } from '../bicim';
import { dersle, hataMetni, kararReddiMi, onizlemeRitmi, type TrainHatasi } from '../servis';
import { turBittiMi, type Sefer, type Tur } from '../tipler';
import { gorunurOku, onizlemeEtiketle } from '../tipler/kabul-ret';
import { TrainGrafigi } from '../grafik/TrainGrafigi';
import { aralik as grafikAraligi, aralikSaniye, MUM_SAYISI } from '../grafik/sunum';
import { TrainGrafikCevirici, type TrainBandi, type TrainCizgisi, type TrainNoktasi } from '../grafik/kopru';
import { kisaAd } from '../defter/sunum';
import { SkOlcekCubugu } from '../parcalar/SkOlcekCubugu';
import { SkSegmentSecici } from '../parcalar/SkSegmentSecici';
import { TrainToast, type TrainToastIcerigi } from '../parcalar/TrainToast';
import { KarneSatiri } from '../karne/TrainKarne';
import { cumleMetni } from '../karne/OgretmenCumlesi';
import { geriSayimRolu } from './tpSlTur/ortak';
import { cal } from './KalipBolge';
import type { KalipBaglami } from './kayit';
import * as B from '../bolge/sunum';
import * as S from './kabulRet/sunum';
import { P17DegmeSatirlari, P17OkumaSatirlari } from './kabulRet/P17Parcalar';

const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
type Sabitli = { sabitler: Readonly<Record<string, { deger: unknown } | undefined>> };
const sabitSayi = (d: Sabitli, k: string): number | null => sayi(d.sabitler[k]?.deger);
const sabitMetin = (d: Sabitli, k: string): string | null => {
  const v = d.sabitler[k]?.deger;
  return typeof v === 'string' ? v : null;
};
const dil = () => seciliParaDili();
const tam = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });
const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

// ── Seferden okunan (saf) ────────────────────────────────────────────────

/** Süren P17 turu (3 bölgesi dolmamış ya da puanlanıyor) — en son. */
export const surenTur = (turlar: readonly Tur[]): Tur | null =>
  [...turlar].reverse().find(x => x.kalip === 'kabul-ret' && !turBittiMi(x.durum)) ?? null;
export const gorunur = (x: Pick<Tur, 'gorunurDurum'> | null): S.Gorunur | null => (x ? gorunurOku(x.gorunurDurum) : null);
/** Seferin bütün P17 bölgeleri (süren + önceki turlar). */
export const tumBolgeler = (sefer: Pick<Sefer, 'turlar'>): S.Bolge[] =>
  sefer.turlar.filter(x => x.kalip === 'kabul-ret').flatMap(x => S.bolgeler(gorunur(x)));
/** Seferin bütün P17 bölgelerinin izi — tur kapanışı da farka girer (P04 çift ses kuralı). */
export const izler = (sefer: Pick<Sefer, 'turlar'>): B.Iz[] =>
  sefer.turlar.filter(x => x.kalip === 'kabul-ret').flatMap(x =>
    (gorunur(x)?.bolgeler ?? []).map(z => ({ id: z.id, turId: x.id, st: z.st as B.BolgeDurumu, touchT: z.touchT, resT: z.resT, turBitti: turBittiMi(x.durum) })));
/** Ham bölge (olay cümlesi, `bitisMs`). */
const hamBolge = (sefer: Pick<Sefer, 'turlar'>, id: string) =>
  sefer.turlar.filter(x => x.kalip === 'kabul-ret').flatMap(x => gorunur(x)?.bolgeler ?? []).find(z => z.id === id) ?? null;

/** Grafik katmanları (iOS `bantlar` · `cizgiler` · `degmeNoktalari`): taslak bandı yalnız taslak + önizleme taslağı varken. */
export const p17Katmanlari = (o: {
  tum: readonly S.Bolge[]; taslak: S.Onizleme['taslak'] | null; aralikSn: number | null; simdiMs: number;
  renk: (r: 'veri' | 'zarar' | 'soluk' | 'amber') => string;
}): { bantlar: TrainBandi[]; cizgiler: TrainCizgisi[]; noktalar: TrainNoktasi[] } => {
  const bas = B.pencereBasMs(o.simdiMs, o.aralikSn, MUM_SAYISI);
  const sunum = S.bantlar(o.tum, bas);
  if (o.taslak) sunum.push(S.taslakBandi(o.taslak.y0, o.taslak.y1));
  const ad = (id: string) => { const z = o.tum.find(x => x.id === id); return z ? S.ad(z.side, z.n) : ''; };
  const bantlar: TrainBandi[] = sunum.map(b => ({
    id: b.id, ust: b.ust, alt: b.alt, renk: o.renk(S.bantRengi(b.rol)), dolguOpakligi: b.dolgu, etiket: b.rol === 'taslak' ? '?' : ad(b.id) || null,
  }));
  const cizgiler: TrainCizgisi[] = sunum.filter(b => b.rol !== 'taslak').flatMap(b => [
    { id: `train.p17.${b.id}.ust`, fiyat: b.ust, renk: o.renk(S.bantRengi(b.rol)), stil: 'duz' as const, baslik: ad(b.id) },
    { id: `train.p17.${b.id}.alt`, fiyat: b.alt, renk: o.renk(S.bantRengi(b.rol)), stil: 'duz' as const, baslik: '' },
  ]);
  for (const z of o.tum) {
    if (z.st === 'eval') cizgiler.push({ id: `train.p17.${z.id}.esik`, fiyat: z.tutmaEsigi, renk: o.renk('veri'), stil: 'kesik', baslik: t('sk.train.p17.donmeEsigi') });
  }
  const noktalar: TrainNoktasi[] = o.tum.flatMap(z => {
    if (z.touchT === null || z.touchP === null) return [];
    const an = B.degmeMumu(z.touchT, o.aralikSn, bas);
    return an === null ? [] : [{ id: `train.p17.${z.id}.degme`, zamanSn: an, fiyat: z.touchP, renk: o.renk('amber') }];
  });
  return { bantlar, cizgiler, noktalar };
};

/** Soru (taslak geçerli) ya da ret nedeninin sözü (FIYATA_YAKIN tutucusu ders sabiti `MINGAP`); bilinmeyen ret genel 400 satırı. */
export const retSatiri = (ret: string | null, mingap: number | null): string => {
  if (ret === null) return t('sk.train.p17.taslak.soru');
  const a = S.retAnahtari(ret);
  if (!a) return hataMetni({ tur: 'gecersizKarar' });
  if (ret === 'FIYATA_YAKIN') return mingap === null ? hataMetni({ tur: 'gecersizKarar' }) : tf(a, sayiMetni(mingap, dil(), { min: 0, max: 2 }));
  return t(a);
};
/** Kilit nedeninin satırı; HAZIR_DEGIL tutucusu sunucunun `kilitMum`u (yoksa «—»); tanınmayan neden «—». */
export const kilitSatiri = (neden: string, kilitMum: number | null | undefined): string => {
  const a = S.kilitAnahtari(neden);
  if (!a) return '—';
  return neden === 'HAZIR_DEGIL' ? tf(a, typeof kilitMum === 'number' ? tam(kilitMum) : '—') : t(a);
};

// ── Görünüm ──────────────────────────────────────────────────────────────

export const KalipKabulRet: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => <P17Govdesi baglam={baglam} />;

/**
 * `vitrinTaslagi` yalnız kare iskelesi ve testler içindir (iOS DEBUG `SKP17Vitrini.taslak`): taslak hâllerinde fikstürün ham
 * sürüklemesi bırakılmış sayılır; önizleme yine `baglam.onizleme`den.
 */
export const P17Govdesi: React.FC<{ baglam: KalipBaglami; vitrinTaslagi?: S.Taslak }> = ({ baglam, vitrinTaslagi }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const { isConnected } = useWebSocket();
  const [mesgul, setMesgul] = React.useState(false);
  const [cizimHatasi, setCizimHatasi] = React.useState<TrainHatasi | null>(null);
  const [surukleme, setSurukleme] = React.useState<{ bas: number; son: number } | null>(null);
  const [taslak, setTaslak] = React.useState<S.Taslak | null>(vitrinTaslagi ?? null);
  const [onizleme, setOnizleme] = React.useState<S.Onizleme | null>(null);
  const [okunamadi, setOkunamadi] = React.useState(false);
  const [tik, setTik] = React.useState(0);
  const [toast, setToast] = React.useState<TrainToastIcerigi | null>(null);
  const [vurus, setVurus] = React.useState<{ id: string; an: number } | null>(null);
  const [aralikSecimi, setAralikSecimi] = React.useState<string | null>(null);
  const [simdi, setSimdi] = React.useState(Date.now());
  const cevirici = React.useMemo(() => new TrainGrafikCevirici(), []);
  const oncekiIz = React.useRef<B.Iz[] | null>(null);
  const taslakRef = React.useRef(taslak);
  taslakRef.current = taslak;

  const seferAcik = sefer.durum === 'ACIK';
  const suren = surenTur(sefer.turlar);
  const g = gorunur(suren);
  const tum = tumBolgeler(sefer);
  const liste = S.liste(tum);
  const canliFiyat = g?.canli?.fiyat ?? onizleme?.canli?.fiyat ?? null;
  const cevrimdisi = baglam.okumaHatasi !== null || !isConnected || okunamadi || onizleme?.neden === 'OFFLINE';
  const sembol = sabitMetin(ders, 'SYM');
  const iv = grafikAraligi(sabitMetin(ders, 'IV'));
  const iv4 = grafikAraligi(sabitMetin(ders, 'IV4'));
  const aralik = aralikSecimi ?? iv;
  const cizimAraliginda = iv !== null && aralik === iv;
  const kilitli = seferAcik && S.cizimKilitli(cevrimdisi, onizleme?.kilitAcik ?? null, cizimAraliginda);
  const aralikSn = aralik === null ? null : aralikSaniye(aralik);
  const katman = p17Katmanlari({ tum, taslak: taslak ? onizleme?.taslak ?? null : null, aralikSn, simdiMs: simdi, renk: r => renk(r) });
  const panel = S.panel({
    okumaDustu: baglam.okumaHatasi !== null, grafikCevrimdisi: !isConnected || okunamadi, onizlemeVar: onizleme !== null,
    onizlemeNeden: onizleme?.neden ?? null, kayitBekleniyor: g?.kayitBekleniyor ?? false, taslakVar: taslak !== null,
    serbest: g?.sayac.serbest ?? onizleme?.serbest ?? null,
  });
  const etkin = seferAcik && baglam.etkin;

  // Sefer değişince yerel durum düşer (açılışta değil: ritim zaten ilk okumayı atar — çift istek yok).
  const seferRef = React.useRef(sefer.id);
  React.useEffect(() => {
    if (seferRef.current === sefer.id) return;
    seferRef.current = sefer.id;
    setMesgul(false);
    setCizimHatasi(null);
    setTaslak(vitrinTaslagi ?? null);
    setToast(null);
    setVurus(null);
    oncekiIz.current = null;
    setTik(x => x + 1);
  }, [sefer.id]); // eslint-disable-line react-hooks/exhaustive-deps -- yalnız sefer değişince
  // Pencere başı her dakika yenilenir (gösterim).
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  // KARAR 143 «yalnız taze olay»: arka plana geçiş = yeniden açılış; arada biriken olaylar sessizce listeye işlenir.
  React.useEffect(() => {
    const a = AppState.addEventListener('change', s => { if (s !== 'active') oncekiIz.current = null; });
    return () => a.remove();
  }, []);
  // Önizleme ritmi (iOS `onizlemeDongusu`, P09 emsali): 15 sn; taslak varken sorgu taslağın ham üçlüsü.
  React.useEffect(() => {
    if (!etkin) return undefined;
    return onizlemeRitmi<S.Onizleme>({
      sor: () => baglam.onizleme(v => onizlemeEtiketle(ders.id, v)?.veri ?? null, S.onizlemeSorgusu(taslakRef.current)),
      yaz: s => {
        if (s.veri) { setOnizleme(s.veri); setOkunamadi(false); return; }
        setOnizleme(null);
        setOkunamadi(s.hata.tur === 'ulasilamadi');
      },
      bekle: () => S.ONIZLEME_RITMI_MS,
    });
  }, [etkin, sefer.id, tik]); // eslint-disable-line react-hooks/exhaustive-deps -- ritim yalnız bu üçünde yeniden kurulur
  // Olay geri bildirimi (iOS `olaylariSoyle`).
  const iz = izler(sefer);
  const izAnahtari = JSON.stringify(iz);
  React.useEffect(() => {
    const olaylar = B.yeniOlaylar(oncekiIz.current, iz);
    oncekiIz.current = iz;
    const son = B.toastOlayi(olaylar);
    if (!son) return;
    const z = hamBolge(sefer, son.bolgeId);
    const metin = z?.olay ? cumleMetni(z.olay, ders.sonucCumleleri ?? {}) : null;
    if (z && metin) {
      const k = S.kuyrukAnahtari(z.dogru);
      setToast({ id: `${z.id}·${son.olay}`, metin: k ? `${metin} ${t(k)}` : metin });
    }
    setVurus({ id: son.bolgeId, an: Date.now() });
    const c = B.calinacak(olaylar);
    if (c) cal(c);
  }, [izAnahtari]); // eslint-disable-line react-hooks/exhaustive-deps -- yalnız sunucunun izi değişince

  /** Parmak kalktı: iki uç grafik ölçeğinden fiyata çevrilir, taslak kurulur, önizleme taslakla sorulur. İstek YOK. */
  const birak = async (s: { bas: number; son: number }) => {
    const dokunus = Math.abs(s.son - s.bas) < S.DOKUNUS_PAYI;
    const a = await cevirici.fiyatSor(s.bas);
    if (a === null || !(a > 0)) return;
    let b = a;
    if (!dokunus) {
      const x = await cevirici.fiyatSor(s.son);
      if (x === null || !(x > 0)) return;
      b = x;
    }
    setCizimHatasi(null);
    setTaslak({ a, b, dokunus });
    setTik(x => x + 1);
  };
  /** Okuma seçildi → `POST /sefer/:id/tur` (gövde TEK kurucudan). Kabul edilince taslak düşer, önizleme yeniden sorulur. */
  const oku = async (okuma: 'KABUL' | 'RET') => {
    const x = taslakRef.current;
    const govde = x ? S.karar(x, okuma) : null;
    if (mesgul || !govde) return;
    setMesgul(true);
    try {
      const h = await baglam.turAc(govde);
      setCizimHatasi(h ? dersle(h, ders) : null);
      if (!h) setTaslak(null);
    } finally {
      setMesgul(false);
      setTik(x2 => x2 + 1);
    }
  };
  /** YENİDEN: yerel; istek yok. */
  const yeniden = () => {
    setTaslak(null);
    setCizimHatasi(null);
    setTik(x => x + 1);
  };

  const birakRef = React.useRef(birak);
  birakRef.current = birak;
  const kapali = React.useRef({ mesgul, kilitli });
  kapali.current = { mesgul, kilitli };
  const surRef = React.useRef(surukleme);
  surRef.current = surukleme;
  const panelYanit = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !kapali.current.mesgul && !kapali.current.kilitli,
    onMoveShouldSetPanResponder: () => !kapali.current.mesgul && !kapali.current.kilitli,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: e => { const y = e.nativeEvent.locationY; setSurukleme({ bas: y, son: y }); },
    onPanResponderMove: (_, s) => { const dy = s.dy; setSurukleme(x => (x ? { bas: x.bas, son: x.bas + dy } : x)); },
    onPanResponderRelease: (_, s) => {
      const dy = s.dy;
      const x = surRef.current;
      setSurukleme(null);
      if (!x) return;
      birakRef.current({ bas: x.bas, son: x.bas + dy }).catch(() => undefined);
    },
    onPanResponderTerminate: () => setSurukleme(null),
  }), []);

  const rozet = !seferAcik ? undefined
    : suren === null ? <SkRozet testID="p17-rozet-bekliyor" metin={t('sk.train.durum.bekliyor')} rol="soluk" />
      : <SkRozet testID="p17-rozet-acik" metin={t('sk.train.durum.acik')} rol="veri" nokta />;
  const atr = S.atrBaslik(g?.atr, onizleme?.atr);
  const odakBolge = S.odak(tum);
  const k = sabitSayi(ders, 'K');

  return (
    <View testID="kalip-p17" style={styles.dikey12}>
      <View style={styles.fiyatSatiri}>
        <SkYazi testID="p17-fiyat" rol="buyukDeger" renk={renk(cevrimdisi ? 'soluk' : 'veri')} mono tekSatir>
          {cevrimdisi || canliFiyat === null ? '—' : fiyatDolar(canliFiyat, dil())}
        </SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p17-atr" rol="etiket" renk={renk('soluk')} mono tekSatir>{tf('sk.train.p17.atrBaslik', S.atrBaslikMetni(atr, dil()))}</SkYazi>
      </View>
      {iv && iv4 ? (
        <SkSegmentSecici
          testID="p17-aralik"
          ogeler={[{ deger: iv, ad: t('sk.train.p09.segment.1h') }, { deger: iv4, ad: t('sk.train.p17.segment.4h') }]}
          secili={aralik}
          sec={setAralikSecimi}
        />
      ) : null}
      {sembol ? (
        <View>
          <TrainGrafigi sembol={kisaAd(sembol)} aralik={aralik} cizgiler={katman.cizgiler} bantlar={katman.bantlar} noktalar={katman.noktalar} cevirici={cevirici} />
          <CizimKatmani panel={panelYanit} surukleme={surukleme} kilitli={kilitli} kilitOrtusu={seferAcik && cevrimdisi} canliFiyat={canliFiyat} cevirici={cevirici} />
          <View pointerEvents="none" style={styles.tostKap}>
            <TrainToast testID="p17-toast" icerik={toast} kapandi={id => setToast(x => (x?.id === id ? null : x))} />
          </View>
        </View>
      ) : null}
      <SkYuzeyKarti testID="p17-kart" bilgi={dersBilgiKimligi(ders.id)} rozet={rozet}>
        <View style={styles.dikey12}>
          {baglam.okumaHatasi === null && tum.some(z => S.aktif(z.st)) ? (
            <SkYazi testID="p17-izliyor" rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p04.izliyor')}</SkYazi>
          ) : null}
          {seferAcik ? (
            <PanelGovdesi
              panel={panel} onizleme={onizleme} mesgul={mesgul} cevrimdisi={cevrimdisi} mingap={sabitSayi(ders, 'MINGAP')} maxz={sabitSayi(ders, 'MAXZ')}
              oku={o => { oku(o).catch(() => undefined); }} yeniden={yeniden}
            />
          ) : null}
          {liste.length === 0 ? <BosListe /> : null}
          {liste.map(z => (
            <VurusKenari key={z.id} vurus={vurus && vurus.id === z.id ? vurus.an : null} bitti={() => setVurus(v => (v?.id === z.id ? null : v))}>
              <BolgeSatirlari
                z={z} olay={(() => { const h = hamBolge(sefer, z.id); return h?.olay ? cumleMetni(h.olay, ders.sonucCumleleri ?? {}) : null; })()}
                bitisMs={hamBolge(sefer, z.id)?.bitisMs ?? null} far={sabitSayi(ders, 'FAR')} away={sabitSayi(ders, 'AWAY')}
              />
            </VurusKenari>
          ))}
          {cizimHatasi ? <SkYuzeyDurumu testID="p17-hata" metin={hataMetni(cizimHatasi)} renk={renk(kararReddiMi(cizimHatasi) ? 'zarar' : 'soluk')} /> : null}
        </View>
      </SkYuzeyKarti>
      <OdakKarti z={odakBolge} k={k} far={sabitSayi(ders, 'FAR')} away={sabitSayi(ders, 'AWAY')} />
    </View>
  );
};

/** Grafiğin üstünde dokunuş yüzeyi: sürüklerken amber kesik taslak + «DESTEK?»; çevrimdışıyken örtü + tek satır (pilot `gOrtu`). */
const CizimKatmani: React.FC<{
  panel: ReturnType<typeof PanResponder.create>; surukleme: { bas: number; son: number } | null; kilitli: boolean; kilitOrtusu: boolean;
  canliFiyat: number | null; cevirici: TrainGrafikCevirici;
}> = ({ panel, surukleme, kilitli, kilitOrtusu, canliFiyat, cevirici }) => {
  const renk = useRenk();
  const tema = useTema();
  const ust = surukleme ? Math.min(surukleme.bas, surukleme.son) : 0;
  const boy = surukleme ? Math.max(2, Math.abs(surukleme.son - surukleme.bas)) : 0;
  const taraf = surukleme ? B.taslakTarafiFiyat(cevirici.fiyat((surukleme.bas + surukleme.son) / 2), canliFiyat) : null;
  return (
    <View
      testID="p17-cizim"
      style={StyleSheet.absoluteFill}
      accessible
      accessibilityLabel={kilitli ? t('sk.train.p17.kilit.OFFLINE') : t('sk.train.p17.ciz')}
      {...panel.panHandlers}
    >
      {surukleme ? (
        <>
          <View
            testID="p17-taslak"
            pointerEvents="none"
            style={[styles.taslak, { top: ust, height: boy, backgroundColor: renk('amber', S.DOLGU.taslak), borderColor: renk('amber') }]}
          />
          {taraf ? (
            <SkYazi testID="p17-taslak-taraf" rol="rozet" renk={renk('amber')} tekSatir style={[styles.tarafEtiketi, { top: Math.max(0, ust - 14) }]}>
              {S.tarafMetni(taraf) + '?'}
            </SkYazi>
          ) : null}
        </>
      ) : null}
      {kilitOrtusu ? (
        <View testID="p17-kilit" pointerEvents="none" style={[StyleSheet.absoluteFill, styles.ortu, { backgroundColor: tema.renk.ortu(0.5) }]}>
          <SkYazi rol="satirMetni" renk={renk('metin')} style={styles.ortala}>{t('sk.train.p17.kilit.OFFLINE')}</SkYazi>
        </View>
      ) : null}
    </View>
  );
};

/** Panel (pilot `renderPanel` :554-566): ÇEVRİMDIŞI · kayıt · taslak kartı · bağlanıyor · kilit · boş ipucu. */
export const PanelGovdesi: React.FC<{
  panel: S.Panel; onizleme: S.Onizleme | null; mesgul: boolean; cevrimdisi: boolean; mingap: number | null; maxz: number | null;
  oku: (o: 'KABUL' | 'RET') => void; yeniden: () => void;
}> = ({ panel, onizleme, mesgul, cevrimdisi, mingap, maxz, oku, yeniden }) => {
  const renk = useRenk();
  switch (panel.tur) {
    case 'cevrimdisi':
      return <SkYazi testID="p17-panel-cevrimdisi" rol="satirMetni" renk={renk('amber')}>{t('sk.train.p17.kilit.offlineKorunur')}</SkYazi>;
    case 'kayit':
      return <SkYazi testID="p17-panel-kayit" rol="satirMetni" renk={renk('amber')}>{t('sk.train.p17.kayitBekleniyor')}</SkYazi>;
    case 'taslak':
      return <TaslakKarti onizleme={onizleme} mesgul={mesgul} cevrimdisi={cevrimdisi} mingap={mingap} oku={oku} yeniden={yeniden} />;
    case 'yukleniyor':
      return <SkYazi testID="p17-panel-baglaniyor" rol="satirMetni" renk={renk('soluk')} tekSatir>{t('sk.train.p17.baglaniyor')}</SkYazi>;
    case 'kilit':
      return <SkYazi testID="p17-panel-kilit" rol="satirMetni" renk={renk('soluk')}>{kilitSatiri(panel.neden, onizleme?.kilitMum)}</SkYazi>;
    case 'bos':
      return (
        <View testID="p17-panel-bos" style={styles.dikey6}>
          <SkYazi rol="satirMetni" renk={renk('metin')}>{t('sk.train.p17.ciz')}</SkYazi>
          <SkYazi rol="etiket" renk={renk('soluk')} mono tekSatir>
            {tf('sk.train.p17.yuva', panel.serbest === null ? '—' : tam(panel.serbest), maxz === null ? '—' : tam(maxz))}
          </SkYazi>
        </View>
      );
  }
};

/** Taslak kartı (pilot :558-563): taraf rozeti + kıstırılmış aralık + «x ATR yükseklik» + soru ya da ret + KABUL · RET · YENİDEN. */
export const TaslakKarti: React.FC<{
  onizleme: S.Onizleme | null; mesgul: boolean; cevrimdisi: boolean; mingap: number | null; oku: (o: 'KABUL' | 'RET') => void; yeniden: () => void;
}> = ({ onizleme, mesgul, cevrimdisi, mingap, oku, yeniden }) => {
  const renk = useRenk();
  const x = onizleme?.taslak ?? null;
  const ret = x?.ret == null ? null : String(x.ret);
  const acik = S.tusAcik(onizleme?.kilitAcik ?? false, ret, mesgul, cevrimdisi);
  return (
    <View testID="p17-taslak-karti" style={styles.dikey8}>
      <View style={styles.satir}>
        {x ? <SkRozet testID="p17-taslak-yan" metin={S.tarafMetni(String(x.side))} rol={S.tarafRolu(String(x.side))} bicim="dolgu" /> : null}
        <SkYazi testID="p17-taslak-aralik" rol="satir" renk={renk('metin')} mono tekSatir>{x ? S.aralik(x.y0, x.y1, dil()) : '—'}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p17-taslak-boy" rol="etiket" renk={renk('soluk')} mono tekSatir>{tf('sk.train.p17.yukseklik', x ? S.yukseklik(x.wAtr, dil()) : '—')}</SkYazi>
      </View>
      <SkYazi testID="p17-taslak-ret" rol="satirMetni" renk={renk(ret === null ? 'metin' : 'zarar')}>{retSatiri(ret, mingap)}</SkYazi>
      <SkAksiyonTusu testID="p17-tus-KABUL" etiket={t('sk.train.p17.okuma.KABUL')} acik={acik} asgariYukseklik={44} basildi={() => oku('KABUL')} />
      <SkAksiyonTusu testID="p17-tus-RET" etiket={t('sk.train.p17.okuma.RET')} acik={acik} asgariYukseklik={44} basildi={() => oku('RET')} />
      <SkAksiyonTusu testID="p17-tus-YENIDEN" etiket={t('sk.train.p17.yeniden')} renk={renk('soluk')} acik={!mesgul} asgariYukseklik={44} basildi={yeniden} />
    </View>
  );
};

/** Pilot `.bos` (:582): kesikli çerçeve, P04 ortak başlığı + P17 satırı. */
const BosListe: React.FC = () => {
  const renk = useRenk();
  return (
    <View testID="p17-bos" style={[styles.bos, { borderColor: renk('cizgi') }]}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p04.bos.baslik')}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('soluk')} style={styles.ortala}>{t('sk.train.p17.bos.metin')}</SkYazi>
    </View>
  );
};

/** Hareketi azalt (iOS `accessibilityReduceMotion`). */
const useAzHareket = (): boolean => {
  const [az, setAz] = React.useState(false);
  React.useEffect(() => {
    let canli = true;
    AccessibilityInfo.isReduceMotionEnabled?.().then(v => { if (canli) setAz(!!v); }).catch(() => undefined);
    const a = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setAz);
    return () => { canli = false; a?.remove(); };
  }, []);
  return az;
};

/** Bölge satırının kenarı (P04 `.zr` kuralı): olay anında amber iki vuruş (1,2 s × 2); Reduce Motion → tek geçiş. */
const VurusKenari: React.FC<{ vurus: number | null; bitti: () => void; children: React.ReactNode }> = ({ vurus, bitti, children }) => {
  const renk = useRenk();
  const az = useAzHareket();
  const amber = React.useRef(new Animated.Value(0)).current;
  const bittiRef = React.useRef(bitti);
  bittiRef.current = bitti;
  React.useEffect(() => {
    if (vurus === null) { amber.setValue(0); return undefined; }
    const sure = B.VURUS_SURESI * 1000;
    let anim: Animated.CompositeAnimation | null = null;
    if (B.vurusKipi(true, az) === 'ikiVurus') {
      const tek = () => Animated.sequence([
        Animated.timing(amber, { toValue: 1, duration: 0, useNativeDriver: false }),
        Animated.timing(amber, { toValue: 0, duration: sure, easing: Easing.out(Easing.quad), useNativeDriver: false }),
      ]);
      anim = Animated.sequence(Array.from({ length: B.VURUS_TEKRARI }, tek));
      anim.start();
    } else amber.setValue(1);
    const z = setTimeout(() => { amber.setValue(0); bittiRef.current(); }, sure * B.VURUS_TEKRARI);
    return () => { clearTimeout(z); anim?.stop(); };
  }, [vurus, az, amber]);
  return (
    <View testID="p17-bolge" style={[styles.zr, { borderColor: renk('cizgi') }]}>
      <Animated.View testID={vurus === null ? undefined : 'p17-vurus'} pointerEvents="none" style={[StyleSheet.absoluteFill, styles.zrKenar, { borderColor: renk('amber'), opacity: amber }]} />
      {children}
    </View>
  );
};

/** Bir bölge (pilot `renderList` :580-588): ad · okuma · durum · aralık · bekleyende uzaklık + geri sayım · puanlananda MUM + ölçek. */
export const BolgeSatirlari: React.FC<{ z: S.Bolge; olay: string | null; bitisMs: number | null; far: number | null; away: number | null }> = ({ z, olay, bitisMs, far, away }) => {
  const renk = useRenk();
  const d = dil();
  const aktif = S.aktif(z.st);
  const n = z.st === 'eval' ? S.mum(z.st, z.closes, z.puanMumu) : null;
  const kuyruk = S.kuyrukAnahtari(z.dogru);
  return (
    <View style={styles.dikey6}>
      <View style={styles.satir}>
        <SkRozet testID="p17-ad" metin={S.ad(z.side, z.n)} rol={aktif ? S.tarafRolu(z.side) : 'soluk'} bicim="dolgu" />
        <SkYazi testID="p17-satir-okuma" rol="satir" renk={renk('metin')} tekSatir>{S.okumaMetni(z.okuma)}</SkYazi>
        <View style={styles.esnek} />
        <SkRozet testID={`p17-durum-${z.st}`} metin={S.durumMetni(z.st)} rol={S.durumRolu(z.st)} nokta={aktif} />
      </View>
      <KarneSatiri etiket={tf('sk.train.p04.bolge', S.ad(z.side, z.n))} deger={S.aralik(z.y0, z.y1, d)} rol={S.tarafRolu(z.side)} />
      {z.st === 'wait' ? (
        <>
          <KarneSatiri etiket={t('sk.train.p04.uzaklik')} deger={S.uzaklik(z.uzaklikAtr, z.uzaklikFiyat, d)} rol="veri" />
          <SkOlcekCubugu testID="p17-satir-yakinlik" oran={B.yakinlik(z.uzaklikAtr, far)} rol="veri" boyut="orta" />
          {bitisMs !== null ? <KalanSure bitisMs={bitisMs} /> : null}
        </>
      ) : null}
      {z.st === 'eval' ? (
        <>
          {n !== null ? <SkYazi testID="p17-puan" rol="etiket" renk={renk('soluk')} mono tekSatir>{tf('sk.train.p03.puan', tam(n), tam(z.puanMumu))}</SkYazi> : null}
          <SkOlcekCubugu testID="p17-satir-uzaklasma" oran={B.uzaklasma(z.bestAtr, away)} rol="amber" boyut="orta" />
        </>
      ) : null}
      {olay ? <SkYazi testID="p17-olay" rol="satirMetni" renk={renk('metin')}>{olay}</SkYazi> : null}
      {z.dogru !== null && kuyruk ? <SkYazi testID="p17-kuyruk" rol="satirMetni" renk={renk(S.dogruRolu(z.dogru))}>{t(kuyruk)}</SkYazi> : null}
    </View>
  );
};

/** SINANMADI'ya geri sayım — sunucunun `bitisMs`i; yalnız gösterim (P04 satırı, aynı anahtar). */
const KalanSure: React.FC<{ bitisMs: number }> = ({ bitisMs }) => {
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [bitisMs]);
  const kalan = bitisMs - simdi;
  return (
    <SkYazi testID="p17-kalan" rol="satirMetni" renk={renk(geriSayimRolu(kalan))} mono tekSatir>{tf('sk.train.p04.kalanSure', kalanSure(kalan))}</SkYazi>
  );
};

/** Kare 3 «Your read» (pilot `renderF3` :621-651): odak bölgenin okuma + değme satırları; bölge yoksa «—» satırlar + ipucu. */
export const OdakKarti: React.FC<{ z: S.Bolge | null; k: number | null; far: number | null; away: number | null }> = ({ z, k, far, away }) => {
  const renk = useRenk();
  const not = tf('sk.train.p17.donmeNotu', k === null ? '—' : tam(k));
  return (
    <SkYuzeyKarti
      testID="p17-odak"
      baslik={t('sk.train.p17.okumanBaslik')}
      rozet={z ? <SkRozet metin={S.durumMetni(z.st)} rol={S.durumRolu(z.st)} nokta={S.aktif(z.st)} /> : <SkRozet metin="—" rol="soluk" />}
    >
      <View style={styles.dikey8}>
        {z ? (
          <>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{`${S.ad(z.side, z.n)} · ${S.tarafMetni(z.side)}`}</SkYazi>
            <P17OkumaSatirlari bolge={z} />
            <P17DegmeSatirlari bolge={z} far={far} away={away} />
          </>
        ) : (
          <>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p17.bolgeYok')}</SkYazi>
            <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p17.okumaIpucu')}</SkYazi>
            <P17OkumaSatirlari bolge={null} />
            <KarneSatiri etiket={t('sk.train.p04.degdi')} deger="—" rol="soluk" />
            <KarneSatiri etiket={t('sk.train.p16.tablo.mum')} deger="—" rol="soluk" />
            <KarneSatiri etiket={t('sk.train.p17.donmeEsigi')} deger="—" rol="soluk" />
            <KarneSatiri etiket={t('sk.train.p17.gecmeKapanisi')} deger="—" rol="soluk" />
          </>
        )}
        <SkYazi testID="p17-donme-notu" rol="satirMetni" renk={renk('soluk')}>{not}</SkYazi>
      </View>
    </SkYuzeyKarti>
  );
};

const styles = StyleSheet.create({
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  dikey12: { gap: 12 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fiyatSatiri: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  esnek: { flex: 1 },
  tostKap: { position: 'absolute', top: 12, left: 0, right: 0 },
  taslak: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderBottomWidth: 1, borderStyle: 'dashed' },
  tarafEtiketi: { position: 'absolute', left: 4 },
  ortu: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  ortala: { textAlign: 'center' },
  bos: { alignItems: 'center', gap: 8, paddingVertical: 16, paddingHorizontal: 12, borderWidth: 1, borderStyle: 'dashed', borderRadius: 8 },
  zr: { borderWidth: 1, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10 },
  zrKenar: { borderWidth: 1, borderRadius: 8, margin: -1 },
});
