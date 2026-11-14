/**
 * Fiyat grafiği (A-9; iOS `SKFiyatGrafigi`) — 240 yükseklik, yerleşim B.
 *
 *  · Geçmiş (X231 · KARAR 159): gerçek 1 dk OHLC — `GET /market/klines?symbol&
 *    interval=1m&limit=300` (`terminalMumlariGetir`; web Terminal + prototip
 *    emsali). Uç yoksa Server'ın fiyat kaydı (`/market/chart` 1m; her dakika
 *    öncekinin kapanışından açılır). ⓘ terminal.chart "One-minute candles".
 *  · Canlı: WS `market:price_update` (A-2 deposu) her tikte son mumu işler;
 *    WebView'e iniş ≤ 4 Hz (250 ms, M1-D §6). Tik React durumuna YAZILMAZ —
 *    mumlar ref'te, yeniden çizim yok (kök/yaprak kuralı). Tik yeni dakikayı
 *    açınca geçmiş bir kez yeniden istenir (kapanan mum sunucunun kesin
 *    değerine oturur); bayat yanıt yerel yeni mumu silmez (`mumBirlestir`,
 *    Train X148). Akış LIVE'a dönünce de geçmiş yeniden istenir (web emsali).
 *  · Ekran odak dışındayken WebView beslenmez; odak dönünce tam set yeniden.
 *  · Çizgiler (`cizgiler.ts`) değişince yeniden kurulur.
 *  · Geçmiş gelmezse grafik boş kalır ve tek satır söyler; canlı tik yoksa
 *    son mum durur (FK6JTC1W).
 *  · OFFLINE (Blok 259 · KARAR 97): eski veri soluklaşır ve üstünde tek satır
 *    son GERÇEK fiyatı + yaşını söyler (`cevrimdisi.ts`; tik yoksa son
 *    KAPANMIŞ mum, Train X150 — oluşan mumun yaşı bilinmez). Saniyede bir
 *    yenilenir; iz kodu tek başına durmaz.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useOdak } from '../odak';
import { useQuery } from '@tanstack/react-query';
import { terminalMumlariGetir, TERMINAL_MUM_SAYISI, type TerminalMumu } from '../../../providers/Price/pazarIstemcisi';
import { fiyatDeposu } from '../../../providers/Price/fiyatDeposu';
import { skDil } from '../../kabuk/dil';
import { rdl, YERLESIM, yaziRolu } from '../tema';
import { tT } from '../dil';
import { HATA_METNI } from '../hata';
import { YuzeyDurumu, withAlpha } from '../bilesen/temel';
import { GRAFIK_SAYFASI, GRAFIK_TABANI } from './grafikSayfasi';
import { mumBirlestir, tikIsle, type FiyatCizgisi, type Mum } from './cizgiler';
import { cevrimdisiSatiri, sonGorulenMum, sonIslemSatiri, SOLUK_OPAKLIK } from './cevrimdisi';
import { SATIR_ZEMINI } from '../../ekranlar/train/grafik/sunum';
import { useTerminalBesleme } from '../SkPazarListesi';

/** Canlı tikin grafiğe iniş kadansı (M1-D §6: ≤ 4 Hz). */
export const TIK_ARALIGI_MS = 250;
/** Server klines önbelleği 1m'de aralık/2 = 30 sn (`klines.route`); daha sık istemek yeni veri getirmez. */
export const GECMIS_TAZE_MS = 30_000;
const BOS: TerminalMumu[] = [];

type Props = { sembol: string; cizgiler: FiyatCizgisi[] };

export const SkTerminalGrafigi: React.FC<Props> = ({ sembol, cizgiler }) => {
  const r = rdl();
  const odakta = useOdak();
  const web = useRef<WebView>(null);
  /**
   * Sayfanın kaçıncı `hazir` mesajı (0 = yok; X149, Train R-B 573 onarımının aynısı). Android'de `onLoadStart` ile
   * sayfanın `postMessage`ı ayrı yollardan gelir, yük altında sıra bozulur: geç gelen `onLoadStart` hazırı silerse
   * sayfa kurulu ama verisiz ve görünmez kalıyordu. Hazır yalnız sayfanın kendi mesajı; yeniden yüklenen sayfa yeni
   * `hazir` ile baştan kurulur (efektler sayıya bağlı).
   */
  const [sayfa, setSayfa] = useState(0);
  const hazir = sayfa > 0;
  const mumlar = useRef<Mum[]>([]);
  const bekleyen = useRef<Mum | null>(null);
  const zamanlayici = useRef<ReturnType<typeof setTimeout> | null>(null);

  const gecmis = useQuery({
    queryKey: ['pazar', 'terminalMum', sembol, '1m'],
    queryFn: () => terminalMumlariGetir(sembol),
    staleTime: GECMIS_TAZE_MS,
    retry: 2,
  });
  const yanit = gecmis.data?.mumlar ?? BOS;
  /** Tikin içinden yeniden istek (abonelik kapanışı eski `refetch`i tutmasın). */
  const yenidenIste = useRef(gecmis.refetch);
  yenidenIste.current = gecmis.refetch;
  /** Yerel mumların sembolü: başka sembolün mumu birleştirilmez. */
  const mumSembolu = useRef(sembol);

  const calistir = useCallback((js: string) => web.current?.injectJavaScript(`${js}; true;`), []);

  const ayar = useMemo(
    () => ({
      arkaPlan: r.zemin,
      yazi: r.soluk,
      izgara: withAlpha(r.vurgu, 0.06),
      arti: withAlpha(r.soluk, 0.6),
      // X243 · KARAR 142: yükselen veri, düşen ZARAR — Train grafiği ve iOS Terminal (`SKTrainGrafikSunum.renkler`)
      // aynı rolü okur (plan §0.3: grafikler rol okur). Yeşil yok.
      artis: r.veri,
      dusus: r.zarar,
      yaziTipi: yaziRolu('etiket').fontFamily,
      yaziBoyu: 10,
      yerel: skDil() === 'tr' ? 'tr-TR' : 'en-US',
    }),
    [r.zemin, r.soluk, r.vurgu, r.veri, r.zarar],
  );

  // Kuruluş: sayfa hazır, sembol/ayar değişti ya da odak döndü. Dakikalık yeniden istek grafiği YENİDEN KURMAZ.
  useEffect(() => {
    if (!hazir || !odakta) return;
    calistir(`window.skGrafik.kur(${JSON.stringify(ayar)})`);
  }, [hazir, sayfa, odakta, ayar, sembol, calistir]);

  // Tam set: kuruluştan sonra ve her yeni geçmişte; bayat yanıt yerel yeni mumu silmez (X148).
  useEffect(() => {
    if (!hazir || !odakta) return;
    const yeni = yanit.map(m => ({ ...m }));
    mumlar.current =
      mumSembolu.current === sembol ? mumBirlestir(mumlar.current, yeni, TERMINAL_MUM_SAYISI) : yeni;
    mumSembolu.current = sembol;
    calistir(`window.skGrafik.veri(${JSON.stringify(mumlar.current)})`);
  }, [hazir, sayfa, odakta, yanit, ayar, sembol, calistir]);

  // Çizgiler (kuruluştan sonra; kuruluş çizgileri siler).
  const cizgiJson = JSON.stringify(cizgiler);
  useEffect(() => {
    if (!hazir || !odakta) return;
    calistir(`window.skGrafik.cizgiler(${cizgiJson})`);
  }, [hazir, sayfa, odakta, cizgiJson, ayar, sembol, calistir]);

  // Canlı tik → son mum (ref), ≤ 4 Hz WebView'e.
  useEffect(() => {
    if (!hazir || !odakta) return;
    const birak = fiyatDeposu.abone(sembol, ani => {
      if (ani.durum !== 'LIVE' || ani.fiyat === null || ani.zaman === null) return;
      const onceki = mumlar.current[mumlar.current.length - 1]?.time ?? null;
      const m = tikIsle(mumlar.current, ani.zaman, ani.fiyat, TERMINAL_MUM_SAYISI);
      if (!m) return;
      // Yeni dakika (dakikanın İLK tiki): kapanan mum sunucunun kesin OHLC'sine otursun diye geçmiş bir kez istenir.
      if (onceki !== null && m.time > onceki) yenidenIste.current();
      bekleyen.current = { ...m };
      if (zamanlayici.current) return;
      zamanlayici.current = setTimeout(() => {
        zamanlayici.current = null;
        if (bekleyen.current) calistir(`window.skGrafik.guncelle(${JSON.stringify(bekleyen.current)})`);
        bekleyen.current = null;
      }, TIK_ARALIGI_MS);
    });
    return () => {
      birak();
      if (zamanlayici.current) clearTimeout(zamanlayici.current);
      zamanlayici.current = null;
    };
  }, [hazir, sayfa, odakta, sembol, calistir]);

  const mesaj = useCallback((e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m?.type === 'hazir') setSayfa(n => n + 1);
    } catch {
      // bozuk mesaj yok sayılır
    }
  }, []);

  const besleme = useTerminalBesleme(sembol);
  const cevrimdisi = besleme.hal === 'cevrimdisi';
  // X135: LAST TRADE (bağlı, sembol sessiz) grafiği soldurmaz; katman OFFLINE demeden son işlemi + yaşını yazar.
  const sonIslem = besleme.hal === 'sonIslem';
  const yasSaati = cevrimdisi || sonIslem;
  const [simdi, setSimdi] = useState(() => Date.now());
  useEffect(() => {
    if (!yasSaati) return;
    setSimdi(Date.now());
    const saat = setInterval(() => setSimdi(Date.now()), 1_000);
    return () => clearInterval(saat);
  }, [yasSaati]);
  // Akış LIVE'a dönünce geçmiş yeniden istenir (web `followCandles` emsali): arada kapanan mumlar gerçeğe oturur.
  const oncekiHal = useRef(besleme.hal);
  useEffect(() => {
    const once = oncekiHal.current;
    oncekiHal.current = besleme.hal;
    if (besleme.hal === 'canli' && once === 'cevrimdisi') yenidenIste.current();
  }, [besleme.hal]);

  const tik = besleme.fiyat !== null && besleme.yasMs !== null ? { fiyat: besleme.fiyat, zaman: Date.now() - besleme.yasMs } : null;
  const katman = cevrimdisi
    ? cevrimdisiSatiri(sonGorulenMum(tik, yanit, simdi), simdi)
    : sonIslem
      ? sonIslemSatiri(sonGorulenMum(tik, yanit, simdi), simdi)
      : null;

  const bos = yanit.length === 0 && !gecmis.isLoading;
  return (
    <View style={styles.kap} testID="sk-terminal-grafik">
      <WebView
        ref={web}
        source={{ html: GRAFIK_SAYFASI, baseUrl: GRAFIK_TABANI }}
        originWhitelist={['file://*', 'about:blank']}
        allowFileAccess
        allowFileAccessFromFileURLs
        onShouldStartLoadWithRequest={q => q.url.startsWith(GRAFIK_TABANI) || q.url.startsWith('about:')}
        style={[styles.web, cevrimdisi && styles.soluk, !hazir && styles.gizli]}
        scrollEnabled={false}
        javaScriptEnabled
        onMessage={mesaj}
        androidLayerType="hardware"
        nestedScrollEnabled
      />
      {katman !== null ? (
        // X240 · iOS `SKGrafikCanlilikKatmani`: sol üst, zemin kapsülü — ortada TP/giriş etiketlerinin üstüne biniyordu
        // (fiyat ölçeği ve çizgi etiketleri sağda, sol üst boş). Train grafiğinin satırıyla aynı yapı.
        <View style={styles.katman} pointerEvents="none" testID="sk-terminal-grafik-cevrimdisi">
          <View style={[styles.kapsul, { backgroundColor: withAlpha(r.zemin, SATIR_ZEMINI) }]}>
            <YuzeyDurumu metin={katman} />
          </View>
        </View>
      ) : bos ? (
        <View style={styles.not} pointerEvents="none">
          <YuzeyDurumu metin={tT(gecmis.error ? HATA_METNI.ulasilamadi : HATA_METNI.kaynakYok)} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  kap: { height: YERLESIM.grafik, overflow: 'hidden' },
  web: { flex: 1, backgroundColor: 'transparent' },
  gizli: { opacity: 0 },
  soluk: { opacity: SOLUK_OPAKLIK },
  katman: { position: 'absolute', left: 0, top: 0, padding: 8, alignItems: 'flex-start' },
  // iOS `rdlTusIcBoslugu(.satirMetni, 8)` + dikey 4 · `Capsule()` (Train `TrainGrafigi.kapsul` ile aynı).
  kapsul: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  not: { position: 'absolute', left: 8, bottom: 8 },
});
