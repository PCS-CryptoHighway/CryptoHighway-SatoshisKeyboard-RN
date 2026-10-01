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

/** Canlı tikin grafiğe iniş kadansı (M1-D §6: ≤ 4 Hz). */
export const TIK_ARALIGI_MS = 250;

type Props = { sembol: string; cizgiler: FiyatCizgisi[] };

export const SkTerminalGrafigi: React.FC<Props> = ({ sembol, cizgiler }) => {
  const r = rdl();
  const odakta = useOdak();
  const web = useRef<WebView>(null);
  const [hazir, setHazir] = useState(false);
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
      // ⓘ terminal.chart: yükselen mum soğuk mavi (veri), düşen kor; yeşil yok.
      artis: r.veri,
      dusus: r.kor,
      yaziTipi: yaziRolu('etiket').fontFamily,
      yaziBoyu: 10,
      yerel: skDil() === 'tr' ? 'tr-TR' : 'en-US',
    }),
    [r.zemin, r.soluk, r.vurgu, r.veri, r.kor],
  );

  // Kuruluş + tam set: sayfa hazır, sembol/geçmiş değişti ya da odak döndü.
  useEffect(() => {
    if (!hazir || !odakta) return;
    mumlar.current = dakikaMumlari(gecmis.data ?? []);
    calistir(`window.skGrafik.kur(${JSON.stringify(ayar)})`);
    calistir(`window.skGrafik.veri(${JSON.stringify(mumlar.current)})`);
  }, [hazir, odakta, gecmis.data, ayar, sembol, calistir]);

  // Çizgiler (kuruluştan sonra; kuruluş çizgileri siler).
  const cizgiJson = JSON.stringify(cizgiler);
  useEffect(() => {
    if (!hazir || !odakta) return;
    calistir(`window.skGrafik.cizgiler(${cizgiJson})`);
  }, [hazir, odakta, cizgiJson, gecmis.data, ayar, sembol, calistir]);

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
  }, [hazir, odakta, sembol, calistir]);

  const mesaj = useCallback((e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m?.type === 'hazir') setHazir(true);
    } catch {
      // bozuk mesaj yok sayılır
    }
  }, []);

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
        style={[styles.web, !hazir && styles.gizli]}
        scrollEnabled={false}
        javaScriptEnabled
        onMessage={mesaj}
        onLoadStart={() => setHazir(false)}
        androidLayerType="hardware"
        nestedScrollEnabled
      />
      {bos ? (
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
  not: { position: 'absolute', left: 8, bottom: 8 },
});
