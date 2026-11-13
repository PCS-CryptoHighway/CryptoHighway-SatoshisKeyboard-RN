/**
 * TRAIN KALIP GRAFİĞİ (R-B · Blok 573) — iOS `SKTrainGrafigi` (+`Dikey` · `+Isaret`) eşi; kalıplar TEK bu bileşeni
 * çağırır, yalnız katman verir (iOS 544 «tek `SKTrainGrafigi` örneği»).
 *
 *  · VERİ: dersin aralığında mum — `GET /market/klines?symbol&interval=IV&limit=40[&startTime]` (P08: `mark-klines`).
 *    Aralık dersin `IV` sabitinden (çağıran `sunum.aralik(...)` verir); yoksa istek KURULMAZ («kaynak yok»).
 *    Yükleme iOS `IstekGeriCekilme` döngüsüyle: boş/hata/429 geri çekilip yeniden sorar, hesap ve 4xx kalıcı.
 *  · CANLI: spot tik (`fiyatDeposu`, terminalin aynı ≤ 4 Hz kadansı) son mumun kapanışını/fitilini günceller; yeni
 *    aralığa düşünce oluşan mum açılır VE geçmiş yeniden istenir (kapanan mum sunucunun kesin değerine oturur).
 *    Perp kaynağında tik çağıranın verdiği sunucu mark'ıdır; spot tik hiç uygulanmaz. Oluşan mumun hacmi uydurulmaz.
 *  · DÜRÜSTLÜK (KARAR 97): OFFLINE son görülen mumlar SOLUK (mum rengi soluk + zemin örtüsü), sol üstte fiyat + yaş
 *    satırı; geçmiş yoksa tek satır. Grafik motoru kurulamazsa «CHART OFFLINE».
 *  · KATMANLAR WebView'in içinde (`sayfa.ts`): RN yalnız veri yollar; konum motorun ölçeğinden, aynı karede.
 *  · Fiyat ekseni sürüklemesi Train'de kapalı (sayfa `axisPressedMouseMove.price: false`); çağırana açılmaz.
 *  · Ekran odak dışındayken ya da uygulama arkadayken beslenmez; dönünce tam set yeniden.
 */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useOdak } from '../../../terminal/odak';
import { useTerminalBesleme } from '../../../terminal/SkPazarListesi';
import { cevrimdisiSatiri } from '../../../terminal/grafik/cevrimdisi';
import { beslemeSaati } from '../../../terminal/besleme';
import { fiyatDeposu } from '../../../../providers/Price/fiyatDeposu';
import { useWebSocket } from '../../../../providers/WebSocketProvider/WebSocketProvider';
import { piyasaServisi } from '../../../piyasa/servis';
import type { KlineMum } from '../../../piyasa/tipler';
import { karisim, useTema } from '../../../tema';
import { skDil } from '../../../kabuk/dil';
import { withAlpha, YuzeyDurumu } from '../../../terminal/bilesen/temel';
import { t } from '../dil';
import { GRAFIK_TABANI, TRAIN_SAYFASI } from './sayfa';
import {
  komut,
  mesajCoz,
  TrainGrafikCevirici,
  type Katmanlar,
  type SayfaAyari,
  type SayfaMumu,
  type SayfaRengi,
  type TrainBandi,
  type TrainCizgisi,
  type TrainDikeyi,
  type TrainIsareti,
  type TrainNoktasi,
} from './kopru';
import {
  ANA_OLCEK_HACIMLI,
  aralikSaniye,
  gecmisBirlestir,
  sonGorulen,
  CIZGI_ETIKETI,
  DIKEY_KALINLIK,
  DIKEY_KESIK,
  gecikme,
  GRAFIK_YUKSEKLIGI,
  HACIM_DUSUK_ALFA,
  HACIM_OLCEGI,
  HACIM_YUKSEK_ALFA,
  ISARET_PAYI,
  mum as mumCoz,
  MUM_SAYISI,
  NOKTA_CAPI,
  NOT_ANAHTARI,
  notSinifla,
  notSonucu,
  renkler,
  SATIR_ZEMINI,
  SOLUK_GORUNURLUK,
  tik as tikHesapla,
  TIK_ARALIGI_MS,
  yenidenSorulur,
  ZAMAN_EKSENI_PAYI,
  type GrafikNotu,
  type IstekSonucu,
  type Mum,
} from './sunum';

export type TrainGrafikKaynagi =
  | { tur: 'spot' }
  | { tur: 'perpMark'; canli: number | null };

/** Spike/perf ölçümü (yalnız ölçüm iskelesi bağlar; üründe `undefined`). */
export type KopruOlcumu =
  | { tur: 'tur'; ms: number }
  | { tur: 'yerlesim'; ms: number; katman: number };

type Props = {
  sembol: string;
  /** Dersin `IV` sabiti (`sunum.aralik`); `null` = kaynak yok. */
  aralik: string | null;
  cizgiler?: TrainCizgisi[];
  bantlar?: TrainBandi[];
  dikeyler?: TrainDikeyi[];
  noktalar?: TrainNoktasi[];
  isaretler?: TrainIsareti[];
  /** Hacim şeridi (P03); ortalama YALNIZ sunucunun sayısı. */
  hacim?: boolean;
  ortalamaHacim?: number | null;
  /** P04 sürükle-çiz: kalıp kendi çeviricisini verir. */
  cevirici?: TrainGrafikCevirici;
  /** `mum` (beş ders) · `cizgi` (zamana-yayma koşusu, KARAR 142 yazılı istisnası). */
  seri?: 'mum' | 'cizgi';
  mumSayisi?: number;
  /** Koşu grafiği sunucunun başlangıç anından (`klines(startTime)`); yoksa son `mumSayisi` mum. */
  baslangicMs?: number | null;
  kaynak?: TrainGrafikKaynagi;
  olcum?: (o: KopruOlcumu) => void;
};

const BOS: never[] = [];
const SPOT: TrainGrafikKaynagi = { tur: 'spot' };

const sayfaMumu = (m: Mum): SayfaMumu => ({
  acilis: m.acilis,
  open: m.open,
  high: m.high,
  low: m.low,
  close: m.close,
  hacim: m.hacim,
});

export const TrainGrafigi: React.FC<Props> = ({
  sembol,
  aralik,
  cizgiler = BOS,
  bantlar = BOS,
  dikeyler = BOS,
  noktalar = BOS,
  isaretler = BOS,
  hacim = false,
  ortalamaHacim = null,
  cevirici,
  seri = 'mum',
  mumSayisi = MUM_SAYISI,
  baslangicMs = null,
  kaynak = SPOT,
  olcum,
}) => {
  const tema = useTema();
  const r = tema.renk;
  const odakta = useOdak();
  // Train kalıplarının aynı kapısı (`KalipSinyal`): arkada ya da geçişteyken beslenmez.
  const [onde, setOnde] = useState(
    () =>
      AppState.currentState !== 'background' &&
      AppState.currentState !== 'inactive',
  );
  useEffect(() => {
    const a = AppState.addEventListener('change', s => setOnde(s === 'active'));
    return () => a.remove();
  }, []);
  const etkin = odakta && onde;
  const perp = kaynak.tur === 'perpMark';
  const canliMark = kaynak.tur === 'perpMark' ? kaynak.canli : null;
  const anahtar = `${sembol}|${aralik ?? ''}|${baslangicMs ?? ''}${
    perp ? '|perp' : ''
  }`;

  const web = useRef<WebView>(null);
  /**
   * Sayfanın kaçıncı `hazir` mesajı (0 = henüz yok). Tek doğruluk kaynağı sayfanın KENDİ mesajı: Android'de
   * `onLoadStart` olayı ile sayfanın `postMessage`ı ayrı yollardan gelir ve yük altında sıra bozulur — geç gelen
   * `onLoadStart` hazırı silerse sayfa kurulmuş ama veri hiç yazılmamış ve görünmez kalıyordu (573 emülatörü, yük 22).
   * Sayfa yeniden yüklenirse yeni `hazir` sayıyı artırır; kur/veri/katman efektleri sayıya bağlı olduğu için yeniden
   * yazılır. Aradaki komutlar `window.skTrain&&` kapısıyla boşa düşer.
   */
  const [sayfa, setSayfa] = useState(0);
  const hazir = sayfa > 0;
  /** iOS Ö1 (sk-acilis-perf): grafik görünür olduğu turdan SONRAKİ turda kurulur. */
  const [grafikHazir, setGrafikHazir] = useState(false);
  useEffect(() => {
    const z = setTimeout(() => setGrafikHazir(true), 0);
    return () => clearTimeout(z);
  }, []);
  const [cizimYok, setCizimYok] = useState(false);
  const [not, setNot] = useState<GrafikNotu | null>(null);
  const [mumVar, setMumVar] = useState(false);
  const [uyandirma, setUyandirma] = useState(0);

  const mumlar = useRef<Mum[]>([]);
  /** Sunucunun son (boş olmayan) yanıtı, birleştirilmemiş — «son görülen»in tek mum kaynağı (X150 · iOS 578). */
  const yanitMumlari = useRef<Mum[]>([]);
  const yukluAnahtar = useRef('');
  /** Sayfaya EN SON yazılan (iOS `lastCount` · `lastFirstOpen` · `lastCandle`). */
  const yazili = useRef<{ n: number; ilk: number | null; son: Mum | null }>({
    n: 0,
    ilk: null,
    son: null,
  });
  const bekleyenTik = useRef(false);
  const tikZamani = useRef<ReturnType<typeof setTimeout> | null>(null);

  const kendiCevirici = useMemo(() => new TrainGrafikCevirici(), []);
  const aktifCevirici = cevirici ?? kendiCevirici;

  const calistir = useCallback(
    (js: string) => web.current?.injectJavaScript(js),
    [],
  );

  // ── Renk + ayar ───────────────────────────────────────────────────────────
  const besleme = useTerminalBesleme(sembol);
  const cevrimdisi = besleme.hal === 'cevrimdisi';
  // iOS `SKGrafikCanlilikKatmani.solukRenk`: paletin zemini ↔ veri ROLÜ (`SKTemaHex.veri`), %60.
  const solukRenk = `#${karisim(
    tema.palet.zemin,
    r.veri.replace('#', ''),
    SOLUK_GORUNURLUK,
  )}`;
  const mumRengi = renkler(cevrimdisi, r.veri, r.zarar, solukRenk);
  const renk: SayfaRengi = useMemo(
    () => ({
      yukselen: mumRengi.yukselen,
      dusen: mumRengi.dusen,
      hacimYuksek: withAlpha(mumRengi.yukselen, HACIM_YUKSEK_ALFA),
      hacimDusuk: withAlpha(r.soluk, HACIM_DUSUK_ALFA),
      ortalama: cevrimdisi ? mumRengi.yukselen : r.amber,
    }),
    [mumRengi.yukselen, mumRengi.dusen, r.soluk, r.amber, cevrimdisi],
  );
  const olcumAcik = olcum !== undefined;
  const rozet = tema.yazi.rozet;
  const etiket = tema.yazi.etiket;
  const ayar: SayfaAyari = useMemo(
    () => ({
      // Terminal grafiğinin rolleri (aynı iOS `TradingChart` · `grafikSayfasi.ts`): yazı soluk, ızgara vurgu %6.
      yazi: r.soluk,
      izgara: withAlpha(r.vurgu, 0.06),
      yaziTipi: etiket.fontFamily,
      yaziBoyu: 10,
      yerel: skDil() === 'tr' ? 'tr-TR' : 'en-US',
      seri,
      hacim: hacim
        ? { ortalama: ortalamaHacim, baslik: t('sk.train.etiket.ortalama') }
        : null,
      hacimOlcegi: HACIM_OLCEGI,
      anaOlcek: ANA_OLCEK_HACIMLI,
      renk,
      rozet: {
        aile: rozet.fontFamily,
        boyu: rozet.fontSize,
        agirlik:
          rozet.fontWeight === undefined ? undefined : String(rozet.fontWeight),
      },
      zamanPayi: ZAMAN_EKSENI_PAYI,
      etiketSol: 4,
      etiketUst: tema.olcu.yogunKartIcBosluk,
      isaretPayi: ISARET_PAYI,
      cizgiEtiketi: CIZGI_ETIKETI,
      noktaCapi: NOKTA_CAPI,
      dikeyKalinlik: DIKEY_KALINLIK,
      dikeyKesik: DIKEY_KESIK.join(' '),
      olcum: olcumAcik,
    }),
    // Renk ayrı komutla yazılır (`renk`); kuruluşu yeniden tetiklemez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      r.soluk,
      r.vurgu,
      etiket.fontFamily,
      rozet.fontFamily,
      rozet.fontSize,
      rozet.fontWeight,
      seri,
      hacim,
      ortalamaHacim,
      tema.olcu.yogunKartIcBosluk,
      olcumAcik,
    ],
  );

  // ── Sayfaya yazım (iOS `updateUIView` kuralı) ─────────────────────────────
  /**
   * X212 (iOS 19269ea1): yeni anahtarın mumu yokken sayfadaki ESKİ seri BİR KEZ boşaltılır — «Grafik yükleniyor…»
   * altında başka coinin mumu, son değer etiketi ve eksen sayısı olmaz. Sayfada veri yoksa yazılmaz (her turda değil).
   */
  const seriyiBosalt = useCallback(() => {
    if (yazili.current.n === 0) return;
    calistir(komut('veri', []));
    yazili.current = { n: 0, ilk: null, son: null };
  }, [calistir]);

  /** Pencere kaydı ya da sayı değişimi → tam set; yalnız son mum değiştiyse `update`. */
  const veriYaz = useCallback(
    (tam: boolean) => {
      if (!hazir) return;
      // X212: anahtar değişti, yeni mumlar henüz yok → eski seri boşaltılır (05-07: yeni ölçek yeni veriyle kurulur).
      if (yukluAnahtar.current !== anahtar) {
        seriyiBosalt();
        return;
      }
      const m = mumlar.current;
      if (!m.length) {
        seriyiBosalt();
        return;
      }
      const y = yazili.current;
      const son = m[m.length - 1];
      if (tam || m.length !== y.n || m[0].acilis !== y.ilk) {
        calistir(komut('veri', m.map(sayfaMumu)));
      } else if (
        y.son === null ||
        son.acilis !== y.son.acilis ||
        son.close !== y.son.close ||
        son.high !== y.son.high ||
        son.low !== y.son.low ||
        son.hacim !== y.son.hacim
      ) {
        calistir(komut('guncelle', sayfaMumu(son)));
      }
      yazili.current = { n: m.length, ilk: m[0].acilis, son };
    },
    [hazir, anahtar, calistir, seriyiBosalt],
  );
  /**
   * Yükleme döngüsü uzun yaşar (bağımlılığı anahtar|etkin|uyandırma); yanıt geldiğinde EN SON `veriYaz`ı çağırır.
   * Döngünün kendi kopyası kurulduğu turun `hazir`ını taşırdı: sayfa yanıttan ÖNCE hazır olunca (dil değişiminde
   * yeniden kurulan sıcak WebView, hızlı telefon) yanıt «hazır değil» diye yazılmaz, tik gelmeyen OFFLINE'da grafik
   * boş kalırdı (573 emülatörü).
   */
  const veriYazGuncel = useRef(veriYaz);
  veriYazGuncel.current = veriYaz;

  const katmanlar: Katmanlar = useMemo(
    () => ({ bantlar, noktalar, dikeyler, isaretler }),
    [bantlar, noktalar, dikeyler, isaretler],
  );
  const katmanJson = JSON.stringify(katmanlar);
  const cizgiJson = JSON.stringify(cizgiler);

  // Kuruluş + tam set: sayfa hazır, ayar değişti ya da odak döndü.
  useEffect(() => {
    if (!hazir || !etkin) return;
    calistir(komut('kur', ayar));
    calistir(komut('cizgiler', JSON.parse(cizgiJson)));
    calistir(komut('katman', JSON.parse(katmanJson)));
    veriYaz(true);
    // cizgiJson/katmanJson kendi etkilerinde; burada kuruluşun anlık kopyası.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hazir, sayfa, etkin, ayar, calistir]);

  // Renk kuruluştan SONRA da yazılır (`ayar` bağımlılığı): yeniden kurulan sayfa eski rengi taşımaz.
  useEffect(() => {
    if (hazir && etkin) calistir(komut('renk', renk));
  }, [hazir, sayfa, etkin, renk, ayar, calistir]);
  useEffect(() => {
    if (hazir && etkin) calistir(komut('cizgiler', JSON.parse(cizgiJson)));
  }, [hazir, sayfa, etkin, cizgiJson, calistir]);
  useEffect(() => {
    if (hazir && etkin) calistir(komut('katman', JSON.parse(katmanJson)));
  }, [hazir, sayfa, etkin, katmanJson, calistir]);

  // Çevirici: sayfa hazırken bağlı.
  useEffect(() => {
    aktifCevirici.bagla(hazir ? calistir : null);
    return () => aktifCevirici.bagla(null);
  }, [hazir, sayfa, aktifCevirici, calistir]);

  // ── Yükleme (iOS `.task(id: anahtar|etkin|uyandirma)` + `IstekGeriCekilme.kos`) ──
  const { durum: soket } = useWebSocket();
  useEffect(() => {
    if (!etkin) return;
    let iptal = false;
    let uyku: ReturnType<typeof setTimeout> | null = null;
    const istenen = anahtar;
    const getir = async (): Promise<IstekSonucu> => {
      if (aralik === null) {
        setNot('kaynakYok');
        return 'kalici';
      }
      try {
        const ham: KlineMum[] = perp
          ? await piyasaServisi.markKlines(sembol, aralik, mumSayisi)
          : await piyasaServisi.klines(
              sembol,
              aralik,
              mumSayisi,
              baslangicMs ?? undefined,
            );
        if (iptal) return 'kalici';
        const yeni = ham.map(mumCoz).filter((m): m is Mum => m !== null);
        // Boş yanıt aynı piyasanın son görülen mumlarını silmez (soluk durur).
        // «Son görülen» yalnız sunucunun kendi yanıtından okunur (`sonGorulen`); boş yanıt onu da silmez.
        if (yukluAnahtar.current !== istenen || yeni.length)
          yanitMumlari.current = yeni;
        if (yukluAnahtar.current !== istenen) mumlar.current = yeni;
        // Bayat önbellek yanıtı canlı tikin açtığı mumu silmez (`gecmisBirlestir`).
        else if (yeni.length)
          mumlar.current = gecmisBirlestir(mumlar.current, yeni, mumSayisi);
        yukluAnahtar.current = istenen;
        setMumVar(mumlar.current.length > 0);
        setNot(yeni.length ? null : 'kaynakYok');
        veriYazGuncel.current(false);
        return yeni.length ? 'dolu' : 'bos';
      } catch (e) {
        // iOS 571: iptal «ulaşılamadı» değildir; nota ve son mumlara dokunulmaz.
        if (iptal) return 'kalici';
        if (yukluAnahtar.current !== istenen) {
          mumlar.current = [];
          yanitMumlari.current = [];
          setMumVar(false);
        }
        const n = notSinifla(e);
        setNot(n);
        return notSonucu(n);
      }
    };
    (async () => {
      let deneme = 0;
      while (!iptal) {
        const s = await getir();
        if (iptal || !yenidenSorulur(s)) return;
        deneme += 1;
        const sn = gecikme(deneme, s === 'sinirli', Math.random());
        await new Promise<void>(coz => {
          uyku = setTimeout(coz, sn * 1000);
        });
      }
    })();
    return () => {
      iptal = true;
      if (uyku) clearTimeout(uyku);
    };
    // Yazım `veriYazGuncel` ile (hazır sonradan gelse de); anahtar değişimi döngüyü yeniden kurar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anahtar, etkin, uyandirma]);

  // Hazır olunca (yükleme önce bittiyse) son seti yaz. X212: `veriYaz` anahtara bağlı → anahtar değişir değişmez (yanıt
  // beklenmeden) burada da koşar ve eski seriyi boşaltır.
  useEffect(() => {
    if (hazir && etkin) veriYaz(true);
  }, [hazir, sayfa, etkin, veriYaz]);

  // Soket bağlandı + mum yok + hesap engeli yok → yeniden sor (iOS `statePublisher`).
  const sonSoket = useRef(soket);
  useEffect(() => {
    if (soket === sonSoket.current) return;
    sonSoket.current = soket;
    if (
      soket === 'acik' &&
      etkin &&
      mumlar.current.length === 0 &&
      not !== 'hesapGerekli'
    )
      setUyandirma(u => u + 1);
  }, [soket, etkin, not]);

  // ── Canlı tik (≤ 4 Hz) ───────────────────────────────────────────────────
  const tikUygula = useCallback(
    (fiyat: number) => {
      const sn = aralik === null ? null : aralikSaniye(aralik);
      if (sn === null || yukluAnahtar.current !== anahtar) return;
      const simdi = Date.now() / 1000;
      const m = mumlar.current;
      const s = tikHesapla(m.length ? m[m.length - 1] : null, fiyat, simdi, sn);
      if (s.tur === 'guncelle') {
        m[m.length - 1] = s.mum;
        veriYaz(false);
      } else if (s.tur === 'yeniMum') {
        m.push(s.mum);
        if (m.length > mumSayisi) m.splice(0, m.length - mumSayisi);
        veriYaz(false);
        // Kapanan mum sunucunun kesin değerine otursun (hacim dahil). Yanıt bayatsa bu mum `gecmisBirlestir` ile kalır;
        // sonraki tik aynı aralığı günceller, yeniden istemez.
        setUyandirma(u => u + 1);
      }
    },
    [aralik, anahtar, mumSayisi, veriYaz],
  );

  useEffect(() => {
    if (perp || !etkin || !hazir) return;
    let son: number | null = null;
    const birak = fiyatDeposu.abone(sembol, ani => {
      if (ani.durum !== 'LIVE' || ani.fiyat === null || !(ani.fiyat > 0))
        return;
      son = ani.fiyat;
      // iOS `throttle(0.25, latest: true)`: pencere başına tek uygulama, son değerle.
      if (bekleyenTik.current) return;
      bekleyenTik.current = true;
      tikZamani.current = setTimeout(() => {
        bekleyenTik.current = false;
        tikZamani.current = null;
        if (son !== null) tikUygula(son);
      }, TIK_ARALIGI_MS);
    });
    return () => {
      birak();
      if (tikZamani.current) clearTimeout(tikZamani.current);
      tikZamani.current = null;
      bekleyenTik.current = false;
    };
  }, [perp, etkin, hazir, sayfa, sembol, tikUygula]);

  useEffect(() => {
    if (!perp || !etkin || canliMark === null || !(canliMark > 0)) return;
    tikUygula(canliMark);
  }, [perp, etkin, canliMark, tikUygula]);

  // ── Sayfa mesajları ──────────────────────────────────────────────────────
  const pingAni = useRef(new Map<number, number>());
  const mesaj = useCallback(
    (e: WebViewMessageEvent) => {
      const m = mesajCoz(e.nativeEvent.data);
      if (!m) return;
      switch (m.type) {
        case 'hazir':
          yazili.current = { n: 0, ilk: null, son: null };
          setSayfa(n => n + 1);
          break;
        case 'olcek':
          aktifCevirici.olcekYaz(
            m.pUst !== null && m.pAlt !== null
              ? { pUst: m.pUst, pAlt: m.pAlt, alan: m.alan }
              : null,
          );
          break;
        case 'fiyat':
          aktifCevirici.cevap(m.id, m.fiyat);
          break;
        case 'pong': {
          const t0 = pingAni.current.get(m.n);
          pingAni.current.delete(m.n);
          if (t0 !== undefined)
            olcum?.({ tur: 'tur', ms: performance.now() - t0 });
          break;
        }
        case 'olcum':
          olcum?.({ tur: 'yerlesim', ms: m.ms, katman: m.katman });
          break;
        case 'hata':
          setCizimYok(true);
          break;
      }
    },
    [aktifCevirici, olcum],
  );

  // Spike: köprü turu (RN → sayfa → RN) saniyede 4 kez, yalnız ölçüm bağlıyken.
  useEffect(() => {
    if (!olcum || !hazir) return;
    let n = 0;
    const z = setInterval(() => {
      n += 1;
      pingAni.current.set(n, performance.now());
      calistir(komut('ping', n));
    }, TIK_ARALIGI_MS);
    return () => clearInterval(z);
  }, [olcum, hazir, sayfa, calistir]);

  // ── Canlılık satırı (iOS `SKGrafikCanlilikKatmani`) ───────────────────────
  const [simdi, setSimdi] = useState(() => Date.now());
  useEffect(() => {
    if (!cevrimdisi) return;
    setSimdi(Date.now());
    const s = setInterval(() => setSimdi(Date.now()), 1_000);
    return () => clearInterval(s);
  }, [cevrimdisi]);

  const satir = ((): string | null => {
    if (not === 'hesapGerekli') return t(NOT_ANAHTARI.hesapGerekli);
    if (cevrimdisi) {
      // KARAR 97: eski mum yaşı söylenmeden durmaz — fiyat + yaş.
      // X150: gerçek son tik (ortak kayıt) ya da son KAPANMIŞ mum — hangisinin anı yeniyse. Perp mark fiyatı spot
      // «son görülen»e karışmaz (iOS I-P08a).
      const nokta = perp
        ? null
        : sonGorulen(beslemeSaati.son(sembol), yanitMumlari.current, simdi);
      if (mumVar && nokta) return cevrimdisiSatiri(nokta, simdi);
      return t('sk.terminal.grafik.canliYok');
    }
    if (cizimYok) return t('sk.terminal.grafik.cizimYok');
    if (!mumVar)
      return not ? t(NOT_ANAHTARI[not]) : t('sk.terminal.grafik.bekliyor');
    return null;
  })();
  const ortu = cevrimdisi && mumVar && not !== 'hesapGerekli';

  return (
    <View style={styles.kap} testID="sk-train-grafik">
      {grafikHazir && aralik !== null ? (
        <WebView
          ref={web}
          source={{ html: TRAIN_SAYFASI, baseUrl: GRAFIK_TABANI }}
          originWhitelist={['file://*', 'about:blank']}
          allowFileAccess
          allowFileAccessFromFileURLs
          onShouldStartLoadWithRequest={q =>
            q.url.startsWith(GRAFIK_TABANI) || q.url.startsWith('about:')
          }
          style={[styles.web, !hazir && styles.gizli]}
          scrollEnabled={false}
          javaScriptEnabled
          onMessage={mesaj}
          androidLayerType="hardware"
          nestedScrollEnabled
          testID="sk-train-grafik-web"
        />
      ) : null}
      {ortu ? (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: withAlpha(r.zemin, 1 - SOLUK_GORUNURLUK) },
          ]}
          pointerEvents="none"
          testID="sk-train-grafik-soluk"
        />
      ) : null}
      {satir !== null ? (
        <View style={styles.satirKap} pointerEvents="none">
          <View
            style={[
              styles.kapsul,
              { backgroundColor: withAlpha(r.zemin, SATIR_ZEMINI) },
            ]}
          >
            <YuzeyDurumu metin={satir} testID="sk-train-grafik-satir" />
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  kap: { height: GRAFIK_YUKSEKLIGI, overflow: 'hidden' },
  web: { flex: 1, backgroundColor: 'transparent' },
  gizli: { opacity: 0 },
  satirKap: {
    position: 'absolute',
    left: 0,
    top: 0,
    padding: 8,
    alignItems: 'flex-start',
  },
  // iOS `rdlTusIcBoslugu(.satirMetni, 8)` + dikey 4 · `Capsule()`.
  kapsul: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
});
