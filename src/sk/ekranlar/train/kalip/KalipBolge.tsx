/**
 * TRAIN · kalıp `bolge` (P04) (R-4) — iOS `SKKalipBolge.swift` eşi (8c359da5; dosya 730bf32d ile aynı).
 *
 * Server `kalip/bolge.ts` (pilot `P04-T013-destek-direnc.html`): oyuncu canlı BTC grafiğinde destek/direnç bölgesi çizer —
 * yukarı ya da aşağı sürükler (iki uç) ya da tek dokunur (sunucu TAPH ATR'lik bölge kurar). Tek istek
 * `POST /sefer/:id/tur {cizim: {a, b, dokunus}}`; bölgeyi sunucu kilitler, 24 saat izler ve gerçek mumla puanlar:
 * BEKLİYOR · PUANLANIYOR · TUTTU · KIRILDI · TEPKİSİZ · SINANMADI · VOID. Tur = 3 bölge; turu sunucu seçer.
 *
 * HESAP YOK (KARAR 61): istemcinin ürettiği tek şey çizimin iki fiyatı — dokunuşun y'si grafik motorunun KENDİ ölçeğiyle
 * fiyata çevrilir (`TrainGrafikCevirici.fiyatSor` = LWC `coordinateToPrice`). Bant, taraf, durum, dönüş, eşikler, geri
 * sayım (`bitisMs`), uzaklık, karne — hepsi sunucunun. Ret nedeni `details.neden` → `p04.ret.*` (`servis.hataMetni`).
 * İSTEK YOK: tek eylem `baglam.turAc`; bölge durumlarını oynatıcının sefer ritmi getirir. Geri sayım yalnız gösterim.
 * OLAY (KARAR 143, `bolge/sunum.yeniOlaylar`): tost (sunucunun `olay` cümlesi, 4,5 sn) + bölge satırında amber vuruş
 * (1,2 s × 2; Reduce Motion → tek geçiş) + katalog sesi. Açılışta eski olay çalmaz, ikinci okuma tekrar etmez, turu kapatan
 * okumada ses oynatıcının tur sesine bırakılır. Arka plana geçiş önceki izi düşürür (dönüş = yeniden açılış).
 * SES: çizim basışı / kabul / ret oynatıcının `turAc`ında; burada yalnız bölge olay sesi.
 */
import React from 'react';
import { Animated, AppState, Easing, PanResponder, StyleSheet, View, AccessibilityInfo } from 'react-native';
import { SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';
import { useTema } from '../../../tema/useTema';
import { carpanMetni, fiyatDolar, sayiMetni, seciliParaDili } from '../../../sayi/sayi';
import { fx } from '../../../fx/fx';
import { useWebSocket } from '../../../../providers/WebSocketProvider/WebSocketProvider';
import { t, tf } from '../dil';
import { bolgeOynanirMi, dersBilgiKimligi, guncelleSozu, kalanSure } from '../bicim';
import { dersle, hataMetni, kararReddiMi, type TrainHatasi } from '../servis';
import { turBittiMi, type Sefer, type Tur } from '../tipler';
import { gorunurOku } from '../tipler/bolge';
import { TrainGrafigi } from '../grafik/TrainGrafigi';
import { kisaAd } from '../defter/sunum';
import { aralik as grafikAraligi, aralikSaniye, MUM_SAYISI } from '../grafik/sunum';
import { TrainGrafikCevirici, type TrainBandi, type TrainCizgisi, type TrainNoktasi } from '../grafik/kopru';
import { SkOlcekCubugu } from '../parcalar/SkOlcekCubugu';
import { TrainToast, type TrainToastIcerigi } from '../parcalar/TrainToast';
import { KarneSatiri } from '../karne/TrainKarne';
import { KarakterSatiri, cumleMetni } from '../karne/OgretmenCumlesi';
import { CanliYok, geriSayimRolu } from './tpSlTur/ortak';
import type { KalipBaglami } from './kayit';
import * as B from '../bolge/sunum';

/** Bu ekran YALNIZ P04'ün (`bolge` kalıbını paylaşan başka ders bu build'de dürüst iskelet). Tek ev `bicim`. */
export { bolgeOynanirMi };

const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const sabitSayi = (d: { sabitler: Record<string, { deger: unknown } | undefined> }, k: string): number | null => sayi(d.sabitler[k]?.deger);
const sabitMetin = (d: { sabitler: Record<string, { deger: unknown } | undefined> }, k: string): string | null => {
  const v = d.sabitler[k]?.deger;
  return typeof v === 'string' ? v : null;
};
const dil = () => seciliParaDili();
const tam = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });
const iki = (n: number): string => sayiMetni(n, dil(), { min: 2, max: 2 });
const fiyat = (n: number): string => fiyatDolar(n, dil());
const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

// ── Seferden okunan (saf) ────────────────────────────────────────────────

/** Süren P04 turu (3 bölgesi dolmamış ya da puanlanıyor) — en son. */
export const surenTur = (turlar: readonly Tur[]): Tur | null =>
  [...turlar].reverse().find(x => x.kalip === 'bolge' && !turBittiMi(x.durum)) ?? null;
export const gorunur = (x: Pick<Tur, 'gorunurDurum'> | null) => (x ? gorunurOku(x.gorunurDurum) : null);
/** Süren turun bölgeleri — sunucunun `n` sırasıyla. */
export const acikBolgeler = (sefer: Pick<Sefer, 'turlar'>): B.Bolge[] => B.bolgeler(gorunur(surenTur(sefer.turlar)));
/** Bantların bölge listesi: seferin bütün P04 turları (önceki turların sonucu grafik penceresinde kalanlar dahil). */
export const tumBolgeler = (sefer: Pick<Sefer, 'turlar'>): B.Bolge[] =>
  sefer.turlar.filter(x => x.kalip === 'bolge').flatMap(x => B.bolgeler(gorunur(x)));
/** Seferin bütün P04 bölgelerinin izi — tur kapanışı da farka girer (çift ses kuralı). */
export const izler = (sefer: Pick<Sefer, 'turlar'>): B.Iz[] =>
  sefer.turlar.filter(x => x.kalip === 'bolge').flatMap(x =>
    B.bolgeler(gorunur(x)).map(z => ({ id: z.id, turId: x.id, st: z.st, touchT: z.touchT, resT: z.resT, turBitti: turBittiMi(x.durum) })));

/** Grafik katmanları: bant + kenar çizgileri + puanlananın tutma eşiği + değme noktaları (iOS `bantlar`/`cizgiler`/`degmeNoktalari`). */
export const p04Katmanlari = (o: {
  tum: readonly B.Bolge[]; acik: readonly B.Bolge[]; aralikSn: number | null; simdiMs: number; renk: (r: 'veri' | 'zarar' | 'soluk' | 'amber') => string;
}): { bantlar: TrainBandi[]; cizgiler: TrainCizgisi[]; noktalar: TrainNoktasi[] } => {
  const bas = B.pencereBasMs(o.simdiMs, o.aralikSn, MUM_SAYISI);
  const adlar = new Map<string, B.Bolge>();
  for (const z of o.tum) if (!adlar.has(z.id)) adlar.set(z.id, z);
  const sunum = B.bantlar(o.tum, bas);
  const ad = (id: string) => { const z = adlar.get(id); return z ? B.ad(z) : ''; };
  const bantlar: TrainBandi[] = sunum.map(b => ({ id: b.id, ust: b.ust, alt: b.alt, renk: o.renk(B.bantRengi(b.rol)), dolguOpakligi: b.dolgu, etiket: ad(b.id) || null }));
  const cizgiler: TrainCizgisi[] = sunum.flatMap(b => [
    { id: `train.bolge.${b.id}.ust`, fiyat: b.ust, renk: o.renk(B.bantRengi(b.rol)), stil: 'duz' as const, baslik: ad(b.id) },
    { id: `train.bolge.${b.id}.alt`, fiyat: b.alt, renk: o.renk(B.bantRengi(b.rol)), stil: 'duz' as const, baslik: '' },
  ]);
  for (const z of o.acik) {
    if (z.st === 'eval') cizgiler.push({ id: `train.bolge.${z.id}.esik`, fiyat: z.tutmaEsigi, renk: o.renk('veri'), stil: 'kesik', baslik: t('sk.train.p04.tutmaEsigi') });
  }
  const noktalar: TrainNoktasi[] = o.tum.flatMap(z => {
    if (z.touchT === null || z.touchP === null) return [];
    const an = B.degmeMumu(z.touchT, o.aralikSn, bas);
    return an === null ? [] : [{ id: `train.bolge.${z.id}.degme`, zamanSn: an, fiyat: z.touchP, renk: o.renk('amber') }];
  });
  return { bantlar, cizgiler, noktalar };
};

/** Olay sesinin TEK noktası (katalog; yeni dosya yok) — iOS `SKKalipBolge.cal`. */
export const cal = (o: B.Olay): void => {
  const s = B.ses(o);
  if (s.ses === 'tradeOpen') fx.eylem('tradeOpen', 'medium');
  else if (s.ses === 'win') fx.eylem('win', 'success');
  else if (s.ses === 'loss') fx.eylem('loss', 'uyari');
  else fx.sistem('dismiss', 'light');
};

export const durumMetni = (st: B.BolgeDurumu): string => t(B.DURUM_ANAHTARI[st]);
export const tarafMetni = (s: B.BolgeTarafi): string => t(B.TARAF_ANAHTARI[s]);

// ── Görünüm ──────────────────────────────────────────────────────────────

export const KalipBolge: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) =>
  // Kalıp kaydının yedeğiyle aynı satır ve kimlik (kayda döngüsel içe aktarım yok — tpSlTur emsali).
  bolgeOynanirMi(baglam.ders.id) ? <P04Govdesi baglam={baglam} /> : <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;

type Taslak = { bas: number; son: number };

const P04Govdesi: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const { isConnected } = useWebSocket();
  const [mesgul, setMesgul] = React.useState(false);
  const [cizimHatasi, setCizimHatasi] = React.useState<TrainHatasi | null>(null);
  const [taslak, setTaslak] = React.useState<Taslak | null>(null);
  const [gonderilen, setGonderilen] = React.useState<Taslak | null>(null);
  const [toast, setToast] = React.useState<TrainToastIcerigi | null>(null);
  const [vurus, setVurus] = React.useState<{ id: string; an: number } | null>(null);
  const cevirici = React.useMemo(() => new TrainGrafikCevirici(), []);
  const oncekiIz = React.useRef<B.Iz[] | null>(null);
  const [simdi, setSimdi] = React.useState(Date.now());

  const suren = surenTur(sefer.turlar);
  const g = gorunur(suren);
  const acik = B.bolgeler(g);
  const tum = tumBolgeler(sefer);
  const canliFiyat = g?.canli?.fiyat ?? null;
  const seferAcik = sefer.durum === 'ACIK';
  /** Pilot `canDraw` / `gOrtu`: süren turda taze fiyat yoksa ya da canlı akış bağlı değilse çizim kilitli (sefer açıkken). */
  const kilitli = seferAcik && B.cizimKilitli(suren === null || canliFiyat !== null, !isConnected);
  const sembol = sabitMetin(ders, 'SYM');
  const aralik = grafikAraligi(sabitMetin(ders, 'IV'));
  const aralikSn = aralik === null ? null : aralikSaniye(aralik);
  const katman = p04Katmanlari({ tum, acik, aralikSn, simdiMs: simdi, renk: r => renk(r) });
  const odakBolge = B.odak(acik);

  // Sefer değişince yerel durum düşer.
  React.useEffect(() => {
    setMesgul(false);
    setCizimHatasi(null);
    setGonderilen(null);
    setToast(null);
    setVurus(null);
    oncekiIz.current = null;
  }, [sefer.id]);
  // Pencere başı her dakika yenilenir (gösterim).
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  // Arka plana geçiş = yeniden açılış: önceki iz düşer, dönüşteki ilk okuma yalnız izi kurar.
  React.useEffect(() => {
    const a = AppState.addEventListener('change', s => { if (s !== 'active') oncekiIz.current = null; });
    return () => a.remove();
  }, []);
  // Olay geri bildirimi (iOS `olaylariSoyle`).
  const iz = izler(sefer);
  const izAnahtari = JSON.stringify(iz);
  React.useEffect(() => {
    const olaylar = B.yeniOlaylar(oncekiIz.current, iz);
    oncekiIz.current = iz;
    const son = B.toastOlayi(olaylar);
    if (!son) return;
    const z = tum.find(x => x.id === son.bolgeId);
    const metin = z?.olay ? cumleMetni(z.olay, ders.sonucCumleleri ?? {}) : null;
    if (metin) setToast({ id: `${son.bolgeId}·${son.olay}`, metin });
    setVurus({ id: son.bolgeId, an: Date.now() });
    const c = B.calinacak(olaylar);
    if (c) cal(c);
  }, [izAnahtari]); // eslint-disable-line react-hooks/exhaustive-deps -- yalnız sunucunun izi değişince

  const ciz = async (x: Taslak) => {
    if (mesgul || kilitli) return;
    setMesgul(true);
    try {
      const dokunus = B.dokunusMu(x.bas, x.son);
      const a = await cevirici.fiyatSor(x.bas);
      if (a === null || !(a > 0)) return;
      let b = a;
      if (!dokunus) {
        const s = await cevirici.fiyatSor(x.son);
        if (s === null || !(s > 0)) return;
        b = s;
      }
      const h = await baglam.turAc({ cizim: { a, b, dokunus } });
      setCizimHatasi(h ? dersle(h, ders) : null);
    } finally {
      setMesgul(false);
      setGonderilen(null);
    }
  };
  const taslakRef = React.useRef(taslak);
  taslakRef.current = taslak;
  const cizRef = React.useRef(ciz);
  cizRef.current = ciz;
  const kapali = React.useRef({ mesgul, kilitli });
  kapali.current = { mesgul, kilitli };
  const panel = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !kapali.current.mesgul && !kapali.current.kilitli,
    onMoveShouldSetPanResponder: () => !kapali.current.mesgul && !kapali.current.kilitli,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: e => { const y = e.nativeEvent.locationY; setTaslak({ bas: y, son: y }); },
    // `gestureState` değişken bir nesnedir ve bırakıştan hemen sonra sıfırlanır: `dy` güncelleyiciye girmeden okunur.
    onPanResponderMove: (_, s) => { const dy = s.dy; setTaslak(x => (x ? { bas: x.bas, son: x.bas + dy } : x)); },
    onPanResponderRelease: (_, s) => {
      const dy = s.dy;
      const x = taslakRef.current;
      setTaslak(null);
      if (!x) return;
      const son = { bas: x.bas, son: x.bas + dy };
      setGonderilen(son);
      cizRef.current(son).catch(() => undefined);
    },
    onPanResponderTerminate: () => setTaslak(null),
  }), []);

  const rozet = !seferAcik ? undefined
    : suren === null ? <SkRozet testID="p04-rozet-bekliyor" metin={t('sk.train.durum.bekliyor')} rol="soluk" />
      : <SkRozet testID="p04-rozet-acik" metin={t('sk.train.durum.acik')} rol="veri" nokta />;
  const karne = sefer.karne ?? sefer.araKarne ?? null;
  const cumle = (karne as { cumle?: unknown } | null)?.cumle;
  const sinanan = tum.filter(z => B.sinandiMi(z.st)).length;
  const taph = sabitSayi(ders, 'TAPH');

  return (
    <View testID="kalip-p04" style={styles.dikey12}>
      {sembol ? (
        <View>
          {/* X199 · iOS `SKKalipBolge.sembol` (`temizle`): ham «BTCUSDT» Server `/market/klines` enum'unda 400 — taban «BTC». */}
          <TrainGrafigi sembol={kisaAd(sembol)} aralik={aralik} cizgiler={katman.cizgiler} bantlar={katman.bantlar} noktalar={katman.noktalar} cevirici={cevirici} />
          <CizimKatmani
            panel={panel}
            taslak={taslak ?? gonderilen}
            kilitli={kilitli}
            canliFiyat={canliFiyat}
            cevirici={cevirici}
          />
          <View pointerEvents="none" style={styles.tostKap}>
            <TrainToast testID="p04-toast" icerik={toast} kapandi={id => setToast(x => (x?.id === id ? null : x))} />
          </View>
        </View>
      ) : null}
      {odakBolge ? <OdakKarti z={odakBolge} far={sabitSayi(ders, 'FAR')} away={sabitSayi(ders, 'AWAY')} /> : null}
      <SkYuzeyKarti testID="p04-kart" bilgi={dersBilgiKimligi(ders.id)} rozet={rozet}>
        <View style={styles.dikey12}>
          {baglam.okumaHatasi === null && acik.some(z => B.aktifMi(z.st)) ? (
            <SkYazi testID="p04-izliyor" rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p04.izliyor')}</SkYazi>
          ) : null}
          {acik.length === 0 && seferAcik ? <BosListe /> : null}
          {acik.map(z => (
            <VurusKenari key={z.id} vurus={vurus && vurus.id === z.id ? vurus.an : null} bitti={() => setVurus(v => (v?.id === z.id ? null : v))}>
              <BolgeSatirlari z={z} canliVar={g?.canli != null} sablonlar={ders.sonucCumleleri ?? {}} k={sabitSayi(ders, 'K')} far={sabitSayi(ders, 'FAR')} away={sabitSayi(ders, 'AWAY')} />
            </VurusKenari>
          ))}
          {seferAcik && !(Array.isArray(cumle) && cumle.length > 0) ? (
            <KarakterSatiri metin={tf('sk.train.p04.karakter.bekliyor', tam(sinanan))} />
          ) : null}
          {seferAcik ? (
            <>
              <SkYazi rol="satirMetni" renk={renk('metin')}>{t('sk.train.p04.ciz')}</SkYazi>
              {taph !== null ? <SkYazi rol="satirMetni" renk={renk('soluk')}>{tf('sk.train.p04.dokun', sayiMetni(taph, dil(), { min: 0, max: 2 }))}</SkYazi> : null}
            </>
          ) : null}
          {cizimHatasi ? <SkYuzeyDurumu testID="p04-hata" metin={hataMetni(cizimHatasi)} renk={renk(kararReddiMi(cizimHatasi) ? 'zarar' : 'soluk')} /> : null}
        </View>
      </SkYuzeyKarti>
    </View>
  );
};

/** Grafiğin üstünde dokunuş yüzeyi: sürüklerken amber kesik taslak + «DESTEK?», kilitliyken örtü + tek satır. */
const CizimKatmani: React.FC<{
  panel: ReturnType<typeof PanResponder.create>; taslak: Taslak | null; kilitli: boolean; canliFiyat: number | null; cevirici: TrainGrafikCevirici;
}> = ({ panel, taslak, kilitli, canliFiyat, cevirici }) => {
  const renk = useRenk();
  const tema = useTema();
  const ust = taslak ? Math.min(taslak.bas, taslak.son) : 0;
  const boy = taslak ? Math.max(2, Math.abs(taslak.son - taslak.bas)) : 0;
  const taraf = taslak ? B.taslakTarafiFiyat(cevirici.fiyat((taslak.bas + taslak.son) / 2), canliFiyat) : null;
  return (
    <View
      testID="p04-cizim"
      style={StyleSheet.absoluteFill}
      accessible
      accessibilityLabel={kilitli ? t('sk.train.p04.kilit') : t('sk.train.p04.ciz')}
      {...panel.panHandlers}
    >
      {taslak ? (
        <>
          <View
            testID="p04-taslak"
            pointerEvents="none"
            style={[styles.taslak, { top: ust, height: boy, backgroundColor: renk('amber', B.DOLGU_TASLAK), borderColor: renk('amber') }]}
          />
          {taraf ? (
            <SkYazi testID="p04-taslak-taraf" rol="rozet" renk={renk('amber')} tekSatir style={[styles.tarafEtiketi, { top: Math.max(0, ust - 14) }]}>
              {tarafMetni(taraf) + '?'}
            </SkYazi>
          ) : null}
        </>
      ) : null}
      {kilitli ? (
        <View testID="p04-kilit" pointerEvents="none" style={[StyleSheet.absoluteFill, styles.ortu, { backgroundColor: tema.renk.ortu(0.5) }]}>
          <SkYazi rol="satirMetni" renk={renk('metin')} style={styles.ortala}>{t('sk.train.p04.kilit')}</SkYazi>
        </View>
      ) : null}
    </View>
  );
};

/** Pilot `.bos`: kesikli çerçeve, başlık + tek satır. */
const BosListe: React.FC = () => {
  const renk = useRenk();
  return (
    <View testID="p04-bos" style={[styles.bos, { borderColor: renk('cizgi') }]}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p04.bos.baslik')}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('soluk')} style={styles.ortala}>{t('sk.train.p04.bos.metin')}</SkYazi>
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

/**
 * Pilot `.zr` kenarı (çizgi, köşe 8) — olay anında amber vuruş: iki vuruş, her biri amberden çizgiye (1−p)² (ease-out
 * quad); Reduce Motion → süre boyunca düz amber, sonra çizgi. iOS'un ayrı «hareket» düğmesi RN'de yok (bilinçli fark).
 */
const VurusKenari: React.FC<{ vurus: number | null; bitti: () => void; children: React.ReactNode }> = ({ vurus, bitti, children }) => {
  const renk = useRenk();
  const az = useAzHareket();
  const amber = React.useRef(new Animated.Value(0)).current;
  const bittiRef = React.useRef(bitti);
  bittiRef.current = bitti;
  React.useEffect(() => {
    if (vurus === null) { amber.setValue(0); return; }
    const kip = B.vurusKipi(true, az);
    const sure = B.VURUS_SURESI * 1000;
    let anim: Animated.CompositeAnimation | null = null;
    if (kip === 'ikiVurus') {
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
    <View testID="p04-bolge" style={[styles.zr, { borderColor: renk('cizgi') }]}>
      <Animated.View testID={vurus === null ? undefined : 'p04-vurus'} pointerEvents="none" style={[StyleSheet.absoluteFill, styles.zrKenar, { borderColor: renk('amber'), opacity: amber }]} />
      {children}
    </View>
  );
};

/** Bir bölge: ad · taraf · durum rozeti · bant · önceki dönüş · canlı satırlar · olay cümlesi · geri sayım ya da puanlama. */
export const BolgeSatirlari: React.FC<{
  z: B.Bolge; canliVar: boolean; sablonlar: Readonly<Record<string, string>>; k: number | null; far: number | null; away: number | null;
}> = ({ z, canliVar, sablonlar, k, far, away }) => {
  const renk = useRenk();
  const olayMetni = z.olay ? cumleMetni(z.olay, sablonlar) : null;
  return (
    <View style={styles.dikey6}>
      <View style={styles.satir}>
        <SkRozet testID="p04-ad" metin={B.ad(z)} rol={B.tarafRolu(z.side)} bicim="dolgu" />
        <SkYazi rol="satir" renk={renk('metin')} tekSatir>{tarafMetni(z.side)}</SkYazi>
        <View style={styles.esnek} />
        <SkRozet testID={`p04-durum-${z.st}`} metin={durumMetni(z.st)} rol={B.durumRolu(z.st) as SkRol} nokta={B.aktifMi(z.st)} />
      </View>
      <KarneSatiri etiket={tf('sk.train.p04.bolge', B.ad(z))} deger={`${fiyat(z.y0)} – ${fiyat(z.y1)}`} rol={B.tarafRolu(z.side)} />
      <SkYazi rol="etiket" renk={renk('soluk')} mono tekSatir>{tf('sk.train.p04.donus', tam(z.turns))}</SkYazi>
      {z.st === 'wait' ? (
        z.uzaklik ? (
          <>
            <KarneSatiri etiket={t('sk.train.p04.uzaklik')} deger={`${B.uzaklikDolari(z, dil())} · ${carpanMetni(z.uzaklik.atr, dil())} ATR`} rol="veri" />
            <SkOlcekCubugu testID="p04-yakinlik" oran={B.yakinlik(z.uzaklik.atr, far)} rol="veri" boyut="orta" />
          </>
        ) : !canliVar ? <CanliYok /> : null
      ) : null}
      {z.st === 'eval' ? (
        <>
          <KarneSatiri etiket={t('sk.train.p04.degdi')} deger={z.touchP === null ? '—' : fiyat(z.touchP)} rol="metin" />
          {away !== null ? (
            <>
              <KarneSatiri etiket={t('sk.train.p04.uzaklasma')} deger={`${z.bestAtr === null ? '—' : iki(z.bestAtr)} / ${iki(away)} ATR`} rol="amber" />
              <SkOlcekCubugu testID="p04-uzaklasma" oran={B.uzaklasma(z.bestAtr, away)} rol="amber" boyut="orta" />
            </>
          ) : null}
        </>
      ) : null}
      {B.aktifMi(z.st) ? (
        <>
          <KarneSatiri etiket={t('sk.train.p04.tutmaEsigi')} deger={fiyat(z.tutmaEsigi)} rol="metin" />
          <KarneSatiri etiket={t('sk.train.p04.kirilmaKapanisi')} deger={fiyat(z.kirilmaKapanisi)} rol="metin" />
        </>
      ) : null}
      {olayMetni ? <SkYazi testID="p04-olay" rol="satirMetni" renk={renk('metin')}>{olayMetni}</SkYazi> : null}
      {z.st === 'wait' ? <KalanSure bitisMs={z.bitisMs} /> : null}
      {z.st === 'eval' && z.closes !== null && k !== null ? (
        <SkYazi testID="p04-puan" rol="etiket" renk={renk('soluk')} mono tekSatir>{tf('sk.train.p03.puan', tam(z.closes), tam(k))}</SkYazi>
      ) : null}
    </View>
  );
};

/** SINANMADI'ya geri sayım — sunucunun `bitisMs`i (istemci saat toplamaz); yalnız gösterim. */
const KalanSure: React.FC<{ bitisMs: number | null }> = ({ bitisMs }) => {
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    if (bitisMs === null) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [bitisMs]);
  const kalan = bitisMs === null ? null : bitisMs - simdi;
  return (
    <SkYazi testID="p04-kalan" rol="satirMetni" renk={renk(geriSayimRolu(kalan))} mono tekSatir>
      {tf('sk.train.p04.kalanSure', kalan === null ? '—' : kalanSure(kalan))}
    </SkYazi>
  );
};

/** K3 odak kartı (pilot `renderF3` :589-612): puanlanan → son sonuçlanan → en yakın bekleyen. Sayılar sunucunun. */
const OdakKarti: React.FC<{ z: B.Bolge; far: number | null; away: number | null }> = ({ z, far, away }) => {
  const renk = useRenk();
  const bekliyor = z.st === 'wait';
  return (
    <SkYuzeyKarti
      testID="p04-odak"
      baslik={`${B.ad(z)} · ${tarafMetni(z.side)}`}
      rozet={<SkRozet metin={durumMetni(z.st)} rol={B.durumRolu(z.st) as SkRol} nokta={B.aktifMi(z.st)} />}
    >
      <View style={styles.dikey8}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t(bekliyor ? 'sk.train.p04.uzaklik' : 'sk.train.p04.uzaklasma')}</SkYazi>
        {bekliyor ? (
          <>
            <SkYazi testID="p04-odak-deger" rol="buyukDeger" renk={renk('veri')} mono tekSatir>
              {z.uzaklik ? `${iki(z.uzaklik.atr)} ATR · ${B.uzaklikDolari(z, dil())}` : '—'}
            </SkYazi>
            <SkOlcekCubugu oran={B.yakinlik(z.uzaklik?.atr, far)} rol="veri" boyut="buyuk" />
          </>
        ) : (
          <>
            <SkYazi testID="p04-odak-deger" rol="buyukDeger" renk={renk(z.st === 'held' ? 'veri' : 'amber')} mono tekSatir>
              {`${z.bestAtr === null ? '—' : iki(z.bestAtr)} / ${away === null ? '—' : iki(away)} ATR`}
            </SkYazi>
            <SkOlcekCubugu oran={B.uzaklasma(z.bestAtr, away)} rol={z.st === 'held' ? 'veri' : 'amber'} boyut="buyuk" />
            <KarneSatiri etiket={t('sk.train.p04.degdi')} deger={z.touchP === null ? '—' : fiyat(z.touchP)} rol="metin" />
          </>
        )}
        <KarneSatiri etiket={t('sk.train.p04.tutmaEsigi')} deger={fiyat(z.tutmaEsigi)} rol="metin" />
        <KarneSatiri etiket={t('sk.train.p04.kirilmaKapanisi')} deger={fiyat(z.kirilmaKapanisi)} rol="metin" />
      </View>
    </SkYuzeyKarti>
  );
};

/**
 * Kapanan P04 turunun bölgeleri (iOS `SKBolgeKarnesi`) — sunucunun `sonuc.bolgeler`i, pilot K4 tablosu (P04-T013:653-656)
 * BÖLGE · BOY · ARA · DÖN. · SONUÇ; boy/ara kilitteki ATR katı (`wAtr`/`dAtr`). Karnenin tur bölümünde, brüt/ücret/net'in üstünde.
 */
export const BolgeKarnesi: React.FC<{ tur: Pick<Tur, 'sonuc'> }> = ({ tur }) => {
  const renk = useRenk();
  const ham = (tur.sonuc as { bolgeler?: unknown } | null)?.bolgeler;
  const satirlar = (Array.isArray(ham) ? ham : []).map(B.karneSatiri).filter((x): x is B.KarneSatiri => x !== null);
  if (satirlar.length === 0) return null;
  const baslik = (k: string, sag?: boolean) => (
    <View style={[styles.hucre, sag && styles.sag]}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t(k)}</SkYazi></View>
  );
  const hucre = (m: string, sag?: boolean) => (
    <View style={[styles.hucre, sag && styles.sag]}><SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>{m}</SkYazi></View>
  );
  return (
    <View testID="p04-karne" style={styles.dikey6}>
      <View style={styles.tabloSatiri}>
        {baslik('sk.train.p04.tablo.bolge')}
        {baslik('sk.train.p04.tablo.boy')}
        {baslik('sk.train.p04.tablo.ara')}
        {baslik('sk.train.p04.tablo.donus', true)}
        {baslik('sk.train.p04.tablo.sonuc', true)}
      </View>
      {satirlar.map(s => (
        <View key={s.ad} testID="p04-karne-satiri" style={styles.tabloSatiri}>
          <View style={styles.hucre}><SkRozet metin={s.ad} rol={B.tarafRolu(s.side)} bicim="dolgu" /></View>
          {hucre(s.wAtr === null ? '—' : iki(s.wAtr))}
          {hucre(s.dAtr === null ? '—' : sayiMetni(s.dAtr, dil(), { min: 1, max: 1 }))}
          {hucre(tam(s.turns), true)}
          <View style={[styles.hucre, styles.sag]}><SkRozet metin={durumMetni(s.st)} rol={B.durumRolu(s.st) as SkRol} /></View>
        </View>
      ))}
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p04.tablo.not')}</SkYazi>
    </View>
  );
};

const styles = StyleSheet.create({
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  dikey12: { gap: 12 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  tostKap: { position: 'absolute', top: 12, left: 0, right: 0 },
  taslak: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderBottomWidth: 1, borderStyle: 'dashed' },
  tarafEtiketi: { position: 'absolute', left: 4 },
  ortu: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  ortala: { textAlign: 'center' },
  bos: { alignItems: 'center', gap: 8, paddingVertical: 16, paddingHorizontal: 12, borderWidth: 1, borderStyle: 'dashed', borderRadius: 8 },
  zr: { borderWidth: 1, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10 },
  zrKenar: { borderWidth: 1, borderRadius: 8, margin: -1 },
  tabloSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hucre: { flex: 1 },
  sag: { alignItems: 'flex-end' },
});
