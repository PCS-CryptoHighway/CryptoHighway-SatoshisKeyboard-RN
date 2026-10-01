/**
 * FİYAT GRAFİĞİ — Android'in iki grafiğinin (Terminal · Market) TEK
 * uygulaması (A-2). 1.3'te iki ayrı WebView iki ayrı HTML'i unpkg'den
 * lightweight-charts 4.1.0 çekerek kuruyordu ve veri Binance'ten geliyordu.
 *
 *  · Sayfa ve kütüphane yerel: `android/app/src/main/assets/charts/`
 *    (sürüm iOS LightweightChartsIOS ile aynı, tek yer `SURUM.json`).
 *  · Veri sunucudan: geçmiş `/market/chart`, canlı uç WS `market:price_update`.
 *  · Canlı akış kopunca grafiğin üstünde OFFLINE yazar; geçmiş (gerçek veri)
 *    yerinde kalır, canlı uç ilerlemez.
 *  · Sayfa yalnız kendi klasörünü açabilir; başka her gezinme reddedilir.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { useTranslation } from 'react-i18next';
import { useFiyatGrafigi } from '../../../../../../providers/Price/useFiyatGrafigi';
import { PazarAraligi } from '../../../../../../providers/Price/araliklar';
import { mumKovaBoyu, mumlaraCevir } from '../../../../../../providers/Price/grafikVerisi';
import { OFFLINE_ETIKETI } from '../../../../../../hook/useLiveTicker';
import { ekranStili, useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { moderateScale } from '../../../../../../utils/metrics';

export const GRAFIK_KLASORU = 'file:///android_asset/charts/';
export const GRAFIK_SAYFASI = `${GRAFIK_KLASORU}grafik.html`;

export type GrafikTipi = 'cizgi' | 'mum';

/** Sayfaya giden görünüm (renkler ekranın temasından). */
export type GrafikGorunumu = {
  arkaPlan: string;
  yazi: string;
  izgara: string | null;
  cizgi: string;
  alanUst: string;
  alanAlt: string;
  artis: string;
  dusus: string;
  artiIsaret: string;
  egri: boolean;
  yaziTipi: string;
  yaziBoyu: number;
  sagBosluk: number;
  /** Açılışta görünen çubuk sayısı; yoksa hepsi sığdırılır. */
  gorunenCubuk: number | null;
};

type Props = {
  sembol: string | null | undefined;
  aralik: PazarAraligi;
  tip?: GrafikTipi;
  gorunum: GrafikGorunumu;
  style?: StyleProp<ViewStyle>;
};

const yerelAdi = (dil: string | undefined) => (dil?.startsWith('tr') ? 'tr-TR' : 'en-US');

const FiyatGrafigi = ({ sembol, aralik, tip = 'cizgi', gorunum, style }: Props) => {
  const { i18n } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const webRef = useRef<WebView>(null);
  const [hazir, setHazir] = useState(false);
  const [sayfaHatasi, setSayfaHatasi] = useState<string | null>(null);
  const { noktalar, kusak, yukleniyor, hata, durum } = useFiyatGrafigi(sembol, aralik);

  const ayar = useMemo(
    () => ({ ...gorunum, aralik, yerel: yerelAdi(i18n.language) }),
    [gorunum, aralik, i18n.language],
  );

  const calistir = useCallback((js: string) => {
    webRef.current?.injectJavaScript(`${js}; true;`);
  }, []);

  // Kuruluş: sayfa hazır ya da görünüm/aralık değişti → grafik baştan.
  const kurulumRef = useRef(0);
  const [kurulum, setKurulum] = useState(0);
  useEffect(() => {
    if (!hazir) return;
    calistir(`window.grafik.kur(${JSON.stringify(ayar)})`);
    calistir(`window.grafik.tip(${JSON.stringify(tip)})`);
    kurulumRef.current += 1;
    setKurulum(kurulumRef.current);
    // tip değişimi aşağıdaki efektte; burada yalnız kuruluş anının tipi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hazir, ayar, calistir]);

  // Veri: kuşak/tip/kuruluş değişince tam set, yoksa yalnız son öğe.
  const son = useRef({ kusak: -1, tip: '' as string, kurulum: -1, kovaBoyu: 1 });
  useEffect(() => {
    if (!hazir || kurulum === 0) return;
    const s = son.current;
    const tam = s.kusak !== kusak || s.tip !== tip || s.kurulum !== kurulum;
    if (tam) {
      if (s.tip !== tip) calistir(`window.grafik.tip(${JSON.stringify(tip)})`);
      const kovaBoyu = s.kusak !== kusak ? mumKovaBoyu(noktalar.length) : s.kovaBoyu;
      const dizi = tip === 'mum' ? mumlaraCevir(noktalar, kovaBoyu) : noktalar;
      calistir(`window.grafik.veri(${JSON.stringify(dizi)})`);
      son.current = { kusak, tip, kurulum, kovaBoyu };
      return;
    }
    if (noktalar.length === 0) return;
    const oge =
      tip === 'mum'
        ? mumlaraCevir(noktalar, s.kovaBoyu).slice(-1)[0]
        : noktalar[noktalar.length - 1];
    calistir(`window.grafik.guncelle(${JSON.stringify(oge)})`);
  }, [hazir, kurulum, kusak, tip, noktalar, calistir]);

  const mesaj = useCallback((e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m?.type === 'hazir') setHazir(true);
      else if (m?.type === 'hata') setSayfaHatasi(String(m.mesaj));
    } catch {
      // sayfadan bozuk mesaj: yok sayılır
    }
  }, []);

  const bosVeHata = noktalar.length === 0 && (hata !== null || sayfaHatasi !== null);
  const offline = durum === 'OFFLINE' || bosVeHata;
  const yukleniyorGoster = !offline && (!hazir || (yukleniyor && noktalar.length === 0));

  return (
    <View style={[styles.kap, style]}>
      <WebView
        ref={webRef}
        source={{ uri: GRAFIK_SAYFASI }}
        originWhitelist={['file://*']}
        allowFileAccess
        onShouldStartLoadWithRequest={istek => istek.url.startsWith(GRAFIK_KLASORU)}
        style={[styles.web, !hazir && styles.gizli]}
        scrollEnabled={false}
        bounces={false}
        javaScriptEnabled
        onMessage={mesaj}
        onLoadStart={() => setHazir(false)}
        androidLayerType="hardware"
        renderToHardwareTextureAndroid
        nestedScrollEnabled
      />
      {yukleniyorGoster && (
        <View style={styles.ortala} pointerEvents="none">
          <ActivityIndicator size="large" color={r('vurgu', K.cyan)} />
        </View>
      )}
      {offline && (
        <View style={noktalar.length === 0 ? styles.ortala : styles.rozetYeri} pointerEvents="none">
          <Text style={styles.rozet}>{OFFLINE_ETIKETI}</Text>
        </View>
      )}
    </View>
  );
};

export default React.memo(FiyatGrafigi);

const useStyles = ekranStili(r => ({
  kap: { flex: 1, overflow: 'hidden', position: 'relative' },
  web: { flex: 1, backgroundColor: 'transparent' },
  gizli: { opacity: 0 },
  ortala: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rozetYeri: { position: 'absolute', top: 6, left: 6 },
  rozet: {
    color: r('soluk', K.white60),
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    letterSpacing: moderateScale(10) * 0.15,
  },
}));
