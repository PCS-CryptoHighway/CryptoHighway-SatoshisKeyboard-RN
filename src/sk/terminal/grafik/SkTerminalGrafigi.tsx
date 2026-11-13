/**
 * Fiyat grafiği (A-9; iOS `SKFiyatGrafigi`) — 240 yükseklik, yerleşim B.
 *
 *  · Geçmiş: `GET /market/chart?symbol=…&interval=1m` (A-2 `grafikGetir`,
 *    sorgu anahtarı A-2'ninkiyle AYNI → tek istek, ortak önbellek). Gerçek
 *    noktalar 1 dakikalık mumlara toplanır (ⓘ terminal.chart "One-minute
 *    candles"); uydurma nokta yok.
 *  · Canlı: WS `market:price_update` (A-2 deposu) her tikte son mumu işler;
 *    WebView'e iniş ≤ 4 Hz (250 ms, M1-D §6). Tik React durumuna YAZILMAZ —
 *    mumlar ref'te, yeniden çizim yok (kök/yaprak kuralı).
 *  · Ekran odak dışındayken WebView beslenmez; odak dönünce tam set yeniden.
 *  · Çizgiler (`cizgiler.ts`) değişince yeniden kurulur.
 *  · Geçmiş gelmezse grafik boş kalır ve tek satır söyler; canlı tik yoksa
 *    son mum durur (FK6JTC1W).
 *  · OFFLINE (Blok 259 · KARAR 97): eski veri soluklaşır ve üstünde tek satır
 *    son GERÇEK fiyatı + yaşını söyler (`cevrimdisi.ts`; tik yoksa geçmişin
 *    son noktası). Saniyede bir yenilenir; iz kodu tek başına durmaz.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useOdak } from '../odak';
import { useQuery } from '@tanstack/react-query';
import { grafikGetir } from '../../../providers/Price/pazarIstemcisi';
import { fiyatDeposu } from '../../../providers/Price/fiyatDeposu';
import { skDil } from '../../kabuk/dil';
import { rdl, YERLESIM, yaziRolu } from '../tema';
import { tT } from '../dil';
import { HATA_METNI } from '../hata';
import { YuzeyDurumu, withAlpha } from '../bilesen/temel';
import { GRAFIK_SAYFASI, GRAFIK_TABANI } from './grafikSayfasi';
import { dakikaMumlari, tikIsle, type FiyatCizgisi, type Mum } from './cizgiler';
import { cevrimdisiSatiri, sonGercekNokta, sonIslemSatiri, SOLUK_OPAKLIK } from './cevrimdisi';
import { useTerminalBesleme } from '../SkPazarListesi';

/** Canlı tikin grafiğe iniş kadansı (M1-D §6: ≤ 4 Hz). */
export const TIK_ARALIGI_MS = 250;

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
    queryKey: ['pazar', 'chart', sembol, '1m'],
    queryFn: () => grafikGetir(sembol, '1m'),
    staleTime: 60_000,
    retry: 2,
  });

  const calistir = useCallback((js: string) => web.current?.injectJavaScript(`${js}; true;`), []);

  const ayar = useMemo(
    () => ({
      arkaPlan: r.zemin,
      yazi: r.soluk,
      izgara: withAlpha(r.vurgu, 0.06),
      arti: withAlpha(r.soluk, 0.6),
      // X229 · iOS `TradingChart` `.alan`: çizgi veri rengi, dolgu α 0.3 → 0 (yeşil yok). `artis` artı etiketi zemini.
      cizgi: r.veri,
      alanUst: withAlpha(r.veri, 0.3),
      alanAlt: withAlpha(r.veri, 0),
      artis: r.veri,
      yaziTipi: yaziRolu('etiket').fontFamily,
      yaziBoyu: 10,
      yerel: skDil() === 'tr' ? 'tr-TR' : 'en-US',
    }),
    [r.zemin, r.soluk, r.vurgu, r.veri],
  );

  // Kuruluş + tam set: sayfa hazır, sembol/geçmiş değişti ya da odak döndü.
  useEffect(() => {
    if (!hazir || !odakta) return;
    mumlar.current = dakikaMumlari(gecmis.data ?? []);
    calistir(`window.skGrafik.kur(${JSON.stringify(ayar)})`);
    calistir(`window.skGrafik.veri(${JSON.stringify(mumlar.current)})`);
  }, [hazir, sayfa, odakta, gecmis.data, ayar, sembol, calistir]);

  // Çizgiler (kuruluştan sonra; kuruluş çizgileri siler).
  const cizgiJson = JSON.stringify(cizgiler);
  useEffect(() => {
    if (!hazir || !odakta) return;
    calistir(`window.skGrafik.cizgiler(${cizgiJson})`);
  }, [hazir, sayfa, odakta, cizgiJson, gecmis.data, ayar, sembol, calistir]);

  // Canlı tik → son mum (ref), ≤ 4 Hz WebView'e.
  useEffect(() => {
    if (!hazir || !odakta) return;
    const birak = fiyatDeposu.abone(sembol, ani => {
      if (ani.durum !== 'LIVE' || ani.fiyat === null || ani.zaman === null) return;
      const m = tikIsle(mumlar.current, ani.zaman, ani.fiyat);
      if (!m) return;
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
  const tik = besleme.fiyat !== null && besleme.yasMs !== null ? { fiyat: besleme.fiyat, zaman: Date.now() - besleme.yasMs } : null;
  const katman = cevrimdisi
    ? cevrimdisiSatiri(sonGercekNokta(tik, gecmis.data ?? []), simdi)
    : sonIslem
      ? sonIslemSatiri(sonGercekNokta(tik, gecmis.data ?? []), simdi)
      : null;

  const bos = (gecmis.data?.length ?? 0) === 0 && !gecmis.isLoading;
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
        <View style={styles.katman} pointerEvents="none" testID="sk-terminal-grafik-cevrimdisi">
          <YuzeyDurumu metin={katman} />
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
  katman: { position: 'absolute', left: 8, right: 8, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  not: { position: 'absolute', left: 8, bottom: 8 },
});
